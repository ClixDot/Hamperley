/* Every request the dashboard makes. */
import { cloudPoster, isVideo } from '../content/shared.js';

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

export async function api(path, { method = 'GET', body, form } = {}) {
  let r;
  try {
    r = await fetch(`/api${path}`, {
      method,
      headers: { 'X-Hamperley': '1', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: form || (body ? JSON.stringify(body) : undefined)
    });
  } catch {
    throw new ApiError('The server can’t be reached. Check your connection; your changes are kept here.', 0);
  }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(data.error || 'Something went wrong. Try again.', r.status);
  return data;
}

export const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- uploads ---------- */
const MAX_SIDE = 2400;

function toBlob(canvas, quality = 0.86) {
  return new Promise((res) => canvas.toBlob(res, 'image/webp', quality));
}

/** Big photos are resized to web size in the browser, so uploads are quick and the website stays fast. */
async function prepareImage(file) {
  if (file.type === 'image/gif') return { blob: file, width: 0, height: 0 };
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { return { blob: file, width: 0, height: 0 }; }
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  const webp = await toBlob(c);
  const keep = k === 1 && file.size <= (webp?.size ?? Infinity);
  return { blob: keep || !webp ? file : webp, width: c.width, height: c.height };
}

const loadVideo = (src) => new Promise((res, rej) => {
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  v.onloadeddata = () => res(v);
  v.onerror = () => rej(new Error('video'));
  v.src = src;
});

export async function upload(file) {
  const form = new FormData();
  let blob = file, width = 0, height = 0;
  if (file.type.startsWith('image/')) ({ blob, width, height } = await prepareImage(file));
  else if (file.type.startsWith('video/')) {
    const url = URL.createObjectURL(file);
    try { const v = await loadVideo(url); width = v.videoWidth; height = v.videoHeight; } catch { /* the server checks the file */ }
    URL.revokeObjectURL(url);
  }
  form.append('width', width);
  form.append('height', height);
  form.append('file', blob, file.name);
  return api('/admin/media', { method: 'POST', form });
}

/** Saves the first moment of a video as its cover picture. */
export async function makePoster(url) {
  if (!isVideo(url)) return '';
  if (cloudPoster(url)) return cloudPoster(url); // Cloudinary makes the cover itself, nothing to upload
  try {
    const v = await loadVideo(url);
    await new Promise((res) => { v.onseeked = res; v.currentTime = Math.min(0.2, (v.duration || 1) / 2); });
    const k = Math.min(1, 1600 / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement('canvas');
    c.width = v.videoWidth * k; c.height = v.videoHeight * k;
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    const blob = await toBlob(c, 0.8);
    return (await upload(new File([blob], 'Video cover.webp', { type: 'image/webp' }))).url;
  } catch { return ''; }
}
