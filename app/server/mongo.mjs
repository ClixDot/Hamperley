/*
 * MongoDB storage for the dashboard's documents (content, draft, history, users, sessions, media list).
 * Turned on by MONGODB_URI (in .env on this computer, or in the server's environment settings).
 * Each document is one record { _id: key, json, at } in the "documents" collection; it is kept as
 * JSON text so the content comes back exactly as it was saved.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { MongoClient } from 'mongodb';

const KEYS = ['published', 'draft', 'history', 'media', 'users', 'sessions'];
const FRESH_MS = 2000; // another server on the same database is seen within 2 seconds

export async function mongoDb(uri, dbName = process.env.MONGODB_DB || 'hamperley') {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 20000, appName: 'hamperley' });
  try {
    await client.connect();
  } catch (e) {
    const hint = /SSL|tls|alert/i.test(e.message) ? ' Check Network Access in MongoDB Atlas: this server’s IP address must be allowed.'
      : /auth/i.test(e.message) ? ' The user name or password in MONGODB_URI is not correct.' : '';
    throw new Error(`MongoDB can’t be reached: ${e.message.split('\n')[0]}.${hint}`);
  }
  const docs = client.db(dbName).collection('documents');
  const cache = new Map(); // key -> { text, at }
  const queues = new Map();

  const db = {
    name: dbName,
    async get(key, fallback = null) {
      const c = cache.get(key);
      if (!c || Date.now() - c.at > FRESH_MS) {
        const d = await docs.findOne({ _id: key });
        cache.set(key, { text: d ? d.json : null, at: Date.now() });
      }
      const text = cache.get(key).text;
      return text == null ? fallback : JSON.parse(text);
    },
    /** Saves a document. Writes to the same key run one after another. */
    set(key, value) {
      const text = JSON.stringify(value);
      const run = (queues.get(key) || Promise.resolve()).catch(() => {}).then(async () => {
        await docs.updateOne({ _id: key }, { $set: { json: text, at: new Date() } }, { upsert: true });
        cache.set(key, { text, at: Date.now() });
      });
      queues.set(key, run);
      return run;
    },
    close: () => client.close()
  };
  return db;
}

/**
 * First start on MongoDB: if the database is empty, copy the JSON files the server used before,
 * so nothing is lost. If MongoDB already has data, the files are left alone.
 */
export async function importFiles(db, dbDir) {
  for (const k of KEYS) if ((await db.get(k)) != null) return 0;
  let n = 0;
  for (const k of KEYS) {
    let text;
    try { text = await fs.readFile(path.join(dbDir, `${k}.json`), 'utf8'); } catch { continue; }
    await db.set(k, JSON.parse(text));
    n++;
  }
  if (n) console.log(`[db] Copied ${n} documents from ${dbDir} into MongoDB (${db.name}). The files stay there as a backup.`);
  return n;
}
