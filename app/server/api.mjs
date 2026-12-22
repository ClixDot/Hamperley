/* Hamperley API: public content, login, drafts, publishing, history and media. */
import express from 'express';
import multer from 'multer';
import path from 'node:path';
import { promises as fs } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { createStorage } from './storage.mjs';
import { createAuth } from './auth.mjs';
import { moveToCloud } from './move-to-cloud.mjs';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
import { defaultContent } from '../src/content/defaults.js';

const MAX_MB = 100;
const id = () => randomBytes(8).toString('hex');

/** Trust the bytes, not the file name. SVG is refused because it can carry scripts. */
async function sniff(file) {
  const fh = await fs.open(file);
  const b = Buffer.alloc(16);
  await fh.read(b, 0, 16, 0);
  await fh.close();
  const s = b.toString('latin1');
  if (s.startsWith('RIFF') && s.slice(8, 12) === 'WEBP') return ['webp', 'image'];
  if (b[0] === 0xff && b[1] === 0xd8) return ['jpg', 'image'];
  if (s.startsWith('\x89PNG')) return ['png', 'image'];
  if (s.startsWith('GIF8')) return ['gif', 'image'];
  if (s.slice(4, 8) === 'ftyp') return /avi[fs]/.test(s.slice(8, 12)) ? ['avif', 'image'] : /^qt/.test(s.slice(8, 12)) ? null : ['mp4', 'video'];
  if (b.readUInt32BE(0) === 0x1a45dfa3) return ['webm', 'video'];
  return null;
}

const isContent = (c) => c && typeof c === 'object' && c.settings && Array.isArray(c.products) && Array.isArray(c.occasions)
  && Array.isArray(c.reviews) && Array.isArray(c.nav) && Array.isArray(c.customPages)
  && ['home', 'shop', 'about'].every((p) => Array.isArray(c.pages?.[p]?.sections));

/** Settings such as CLOUDINARY_URL can live in a .env file next to the project (never in git). */
function loadEnv() {
  for (const f of [path.join(here, '../../.env'), path.join(here, '../.env')]) { try { process.loadEnvFile(f); } catch { /* no file */ } }
}

export async function createApi({ dataDir }) {
  loadEnv();
  const { db, files, tmpDir, dbDir } = await createStorage(dataDir);
  const auth = await createAuth(db);

  if (!(await db.get('published'))) {
    const now = new Date().toISOString();
    await db.set('published', { at: now, content: defaultContent });
    await db.set('draft', { rev: 1, at: now, dirty: false, content: defaultContent });
  }
  try { await moveToCloud({ db, files, dbDir, assetDirs: [path.join(here, '../dist'), path.join(here, '../public')] }); }
  catch (e) { console.error(`[media] Moving files to Cloudinary stopped: ${e.message}. Nothing was changed; it tries again on the next start.`); }
  const published = async () => (await db.get('published')).content;

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use('/uploads', express.static(files.dir, { immutable: true, maxAge: '365d', fallthrough: false, setHeaders: (r) => r.set('X-Content-Type-Options', 'nosniff') }));

  const api = express.Router();
  app.use('/api', api);
  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    // Changes must come from the dashboard itself: other websites cannot send this header.
    if (req.method !== 'GET' && req.get('X-Hamperley') !== '1') return res.status(403).json({ error: 'Request refused.' });
    next();
  });
  api.use(express.json({ limit: '4mb' }));

  api.get('/content', async (req, res) => res.json(await published()));
  api.get('/auth', auth.state);
  api.post('/auth/setup', auth.setup);
  api.post('/auth/login', auth.login);

  const admin = express.Router();
  api.use('/admin', auth.require, admin);
  admin.post('/logout', auth.logout);
  admin.put('/account', auth.account);

  const meta = async (d) => ({ rev: d.rev, savedAt: d.at, dirty: d.dirty, publishedAt: (await db.get('published')).at });
  let chain = Promise.resolve(); // draft changes run one at a time
  const locked = (fn) => (req, res, next) => { chain = chain.then(() => fn(req, res)).catch(next); };

  admin.get('/draft', async (req, res) => { const d = await db.get('draft'); res.json({ content: d.content, ...(await meta(d)) }); });
  admin.put('/draft', locked(async (req, res) => {
    const d = await db.get('draft');
    if (req.body.rev !== d.rev) return res.status(409).json({ error: 'This website was changed in another window. Reload to see the latest version.' });
    if (!isContent(req.body.content)) return res.status(400).json({ error: 'That change could not be saved because some content is missing.' });
    const next = { rev: d.rev + 1, at: new Date().toISOString(), content: req.body.content };
    next.dirty = JSON.stringify(next.content) !== JSON.stringify(await published());
    await db.set('draft', next);
    res.json(await meta(next));
  }));

  admin.post('/publish', locked(async (req, res) => {
    const d = await db.get('draft');
    if (req.body.rev !== d.rev) return res.status(409).json({ error: 'This website was changed in another window. Reload to see the latest version.' });
    const old = await db.get('published');
    const history = await db.get('history', []);
    history.unshift({ id: id(), at: old.at, replacedAt: new Date().toISOString(), by: req.user.name, content: old.content });
    await db.set('history', history.slice(0, 30));
    await db.set('published', { at: new Date().toISOString(), by: req.user.name, content: d.content });
    d.dirty = false;
    await db.set('draft', d);
    res.json(await meta(d));
  }));

  const putDraft = async (content) => {
    const d = await db.get('draft');
    const next = { rev: d.rev + 1, at: new Date().toISOString(), content };
    next.dirty = JSON.stringify(content) !== JSON.stringify(await published());
    await db.set('draft', next);
    return { content, ...(await meta(next)) };
  };
  admin.post('/discard', locked(async (req, res) => res.json(await putDraft(await published()))));
  admin.get('/history', async (req, res) => res.json((await db.get('history', [])).map(({ content, ...h }) => h)));
  admin.post('/history/:id/restore', locked(async (req, res) => {
    const h = (await db.get('history', [])).find((x) => x.id === req.params.id);
    if (!h) return res.status(404).json({ error: 'That version no longer exists.' });
    res.json(await putDraft(h.content));
  }));

  /* ---------- media ---------- */
  const upload = multer({ dest: tmpDir, limits: { fileSize: MAX_MB * 1024 * 1024, files: 1 } }).single('file');
  let mediaChain = Promise.resolve();
  const mediaLocked = (fn) => { const r = mediaChain.then(fn); mediaChain = r.catch(() => {}); return r; };

  admin.get('/media', async (req, res) => res.json(await db.get('media', [])));
  admin.post('/media', upload, async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Choose a file to upload.' });
    const kind = await sniff(req.file.path);
    if (!kind) {
      await fs.rm(req.file.path, { force: true });
      return res.status(415).json({ error: 'Use a JPG, PNG, WebP, AVIF or GIF image, or an MP4 or WebM video.' });
    }
    const original = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
    const saved = await files.save(req.file.path, `${id()}.${kind[0]}`, kind[1], `${path.parse(original).name.slice(0, 60) || 'file'}.${kind[0]}`);
    const item = { id: id(), url: saved.url, type: kind[1], name: path.parse(original).name.slice(0, 80), size: saved.bytes || req.file.size,
      width: saved.width || Number(req.body.width) || 0, height: saved.height || Number(req.body.height) || 0, at: new Date().toISOString() };
    if (saved.publicId) item.publicId = saved.publicId;
    await mediaLocked(async () => db.set('media', [item, ...(await db.get('media', []))]));
    res.status(201).json(item);
  });
  admin.delete('/media/:id', async (req, res) => {
    const item = (await db.get('media', [])).find((m) => m.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'That file was already deleted.' });
    const used = JSON.stringify([(await db.get('draft')).content, await published(), (await db.get('history', [])).slice(0, 5)]).includes(item.url);
    if (used) return res.status(409).json({ error: 'This file is used on the website or in a recent version. Replace it there first.' });
    await files.remove(item); // first the file (Cloudinary or this server), then the library entry
    await mediaLocked(async () => db.set('media', (await db.get('media', [])).filter((m) => m.id !== item.id)));
    res.json({ ok: true });
  });

  api.use((req, res) => res.status(404).json({ error: 'Not found.' }));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: `That file is larger than ${MAX_MB} MB. Compress it and try again.` });
    const status = err.status || err.statusCode || 500;
    if (err.public) { console.error(`[media] ${err.message}`); return res.status(status).json({ error: err.message }); }
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status === 404 ? 'File not found.' : status < 500 ? 'That request could not be read.' : 'Something went wrong on the server. Your last saved work is safe.' });
  });

  return { app, published };
}
