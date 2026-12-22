/*
 * Storage layer. Everything the dashboard saves goes through the two objects below.
 *   db     documents (content, users, history...)   -> MongoDB when MONGODB_URI is set, else JSON files in DATA_DIR/db
 *   files  uploaded images and videos               -> now: DATA_DIR/uploads
 *                                                   -> or Cloudinary, when CLOUDINARY_URL is set
 * Both pairs have the same methods, so nothing else in the project depends on which one is used.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { cloudinary, readCloudinaryUrl } from './cloudinary.mjs';
import { importFiles, mongoDb } from './mongo.mjs';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function localDb(dir) {
  const cache = new Map();
  const queues = new Map();
  const file = (key) => path.join(dir, `${key}.json`);

  async function writeFile(key, text) {
    const tmp = `${file(key)}.${randomBytes(4).toString('hex')}.tmp`;
    await fs.writeFile(tmp, text);
    // Windows can briefly lock a file (antivirus, editor), so try a few times.
    for (let i = 0; ; i++) {
      try { await fs.rename(tmp, file(key)); return; } catch (e) {
        if (i >= 5) { await fs.rm(tmp, { force: true }); throw e; }
        await wait(40 * (i + 1));
      }
    }
  }

  return {
    async get(key, fallback = null) {
      if (!cache.has(key)) {
        try { cache.set(key, await fs.readFile(file(key), 'utf8')); } catch (e) {
          if (e.code !== 'ENOENT') throw e;
          return fallback;
        }
      }
      return JSON.parse(cache.get(key));
    },
    /** Saves a document. Writes to the same key run one after another. */
    set(key, value) {
      const text = JSON.stringify(value);
      const run = (queues.get(key) || Promise.resolve()).catch(() => {}).then(async () => {
        await writeFile(key, text);
        cache.set(key, text);
      });
      queues.set(key, run);
      return run;
    }
  };
}

const removeLocal = (dir, url) => fs.rm(path.join(dir, path.basename(url)), { force: true });

function localFiles(dir) {
  return {
    dir,
    cloud: null,
    /** Moves a finished upload into place and returns its public address. */
    async save(tmpPath, name) {
      await fs.rename(tmpPath, path.join(dir, name));
      return { url: `/uploads/${name}` };
    },
    /** item is the media library entry ({ url, publicId?, type }). */
    async remove(item) {
      if (item.url.startsWith('/uploads/')) await removeLocal(dir, item.url);
    }
  };
}

/** Uploads go to Cloudinary. Files uploaded before Cloudinary was turned on keep working from DATA_DIR/uploads. */
function cloudFiles(dir, cfg) {
  const cl = cloudinary(cfg);
  return {
    dir,
    cloud: cl,
    async save(tmpPath, name, kind = 'image', original = name) {
      try {
        return await cl.upload(tmpPath, { kind, name: original });
      } finally {
        await fs.rm(tmpPath, { force: true });
      }
    },
    async remove(item) {
      if (item.publicId) await cl.destroy(item.publicId, item.type === 'video' ? 'video' : 'image');
      else if (item.url.startsWith('/uploads/')) await removeLocal(dir, item.url);
    }
  };
}

export async function createStorage(dataDir) {
  const dbDir = path.join(dataDir, 'db');
  const upDir = path.join(dataDir, 'uploads');
  const tmpDir = path.join(dataDir, 'tmp');
  for (const d of [dbDir, upDir, tmpDir]) await fs.mkdir(d, { recursive: true });
  const cfg = readCloudinaryUrl();
  if (process.env.CLOUDINARY_URL && !cfg) console.error('[media] CLOUDINARY_URL is not in the form cloudinary://key:secret@cloud_name, so uploads stay on this server.');
  if (cfg) console.log(`[media] Uploads go to Cloudinary (${cfg.cloud}).`);
  let db;
  if (process.env.MONGODB_URI) {
    // No quiet fallback to files: two places holding the website would drift apart.
    db = await mongoDb(process.env.MONGODB_URI);
    console.log(`[db] Using MongoDB (database "${db.name}").`);
    await importFiles(db, dbDir);
  } else db = localDb(dbDir);
  return { db, files: cfg ? cloudFiles(upDir, cfg) : localFiles(upDir), tmpDir, dbDir };
}
