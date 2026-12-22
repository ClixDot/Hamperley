/*
 * One-time move of the website's pictures and videos to Cloudinary.
 * Runs when the server starts with Cloudinary turned on. It finds every local file the
 * content uses (/assets/img/... that ship with the site, /uploads/... from before),
 * uploads each once, and swaps the addresses in the draft, the live site, the older
 * versions and the media library. A backup of the old documents is kept first.
 * When nothing local is left it does nothing, so it is safe on every start.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';

const LOCAL = /^\/(assets|uploads)\/[^?#]+\.(webp|jpe?g|png|avif|gif|mp4|webm)$/i;
const VIDEO = /\.(mp4|webm)$/i;
const nice = (u) => decodeURIComponent(u.split('/').pop()).replace(/\.\w+$/, '').replace(/^(occ|prod)-/, '').replace(/-m$/, ' (mobile)').replace(/-portrait$/, ' (portrait)')
  .replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

function find(value, out = new Set()) {
  if (typeof value === 'string') { if (LOCAL.test(value)) out.add(value); }
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => find(v, out));
  return out;
}
function swap(value, map) {
  if (typeof value === 'string') return map.has(value) ? map.get(value).url : value;
  if (Array.isArray(value)) return value.map((v) => swap(v, map));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, swap(v, map)]));
  return value;
}
async function exists(p) { try { await fs.access(p); return true; } catch { return false; } }

export async function moveToCloud({ db, files, assetDirs, dbDir }) {
  if (!files.cloud) return 0;
  const draft = await db.get('draft');
  const live = await db.get('published');
  const history = await db.get('history', []);
  const media = await db.get('media', []);
  const urls = find([draft?.content, live?.content, history, media.map((m) => m.url)]);
  if (!urls.size) return 0;

  // where each file is on disk
  const jobs = [];
  for (const url of urls) {
    const rel = url.split('/').slice(2).join('/');
    const dirs = url.startsWith('/uploads/') ? [files.dir] : assetDirs.map((d) => path.join(d, 'assets'));
    let at = '';
    for (const d of dirs) { const p = path.join(d, rel); if (await exists(p)) { at = p; break; } }
    if (!at) { console.warn(`[media] ${url} is used on the website but the file is missing, so it stays as it is.`); continue; }
    const base = rel.replace(/\.\w+$/, '').replace(/[^\w/-]+/g, '-');
    jobs.push({ url, at, kind: VIDEO.test(url) ? 'video' : 'image', publicId: url.startsWith('/uploads/') ? `uploads/${path.basename(base)}` : `site/${base.replace(/^img\//, '')}` });
  }
  if (!jobs.length) return 0;
  console.log(`[media] Moving ${jobs.length} pictures and videos to Cloudinary…`);

  const map = new Map();
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const j = jobs[next++];
      map.set(j.url, { ...(await files.cloud.upload(j.at, { kind: j.kind, name: path.basename(j.at), publicId: j.publicId })), kind: j.kind });
    }
  };
  // all or nothing: if one upload fails, nothing is changed and it tries again on the next start
  await Promise.all(Array.from({ length: 4 }, worker));

  await fs.writeFile(path.join(dbDir, `backup-before-cloudinary-${Date.now()}.json`), JSON.stringify({ draft, published: live, history, media }));

  const known = new Set(media.map((m) => m.url));
  const moved = media.map((m) => (map.has(m.url) ? { ...m, url: map.get(m.url).url, publicId: map.get(m.url).publicId } : m));
  const added = [...map].filter(([url]) => !known.has(url)).map(([url, r]) => ({
    id: randomBytes(8).toString('hex'), url: r.url, publicId: r.publicId, type: r.kind, name: nice(url), size: r.bytes, width: r.width, height: r.height, at: new Date().toISOString(), from: 'website'
  }));
  await db.set('media', [...moved, ...added]);
  await db.set('history', swap(history, map));
  if (live) await db.set('published', { ...live, content: swap(live.content, map) });
  if (draft) await db.set('draft', { ...draft, rev: draft.rev + 1, content: swap(draft.content, map) });
  console.log(`[media] Done: ${map.size} files are now served by Cloudinary.`);
  return map.size;
}
