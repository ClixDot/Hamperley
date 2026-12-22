/*
 * Cloudinary, without the SDK: signed upload and delete over HTTPS.
 * Turned on by CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
 * (in .env on this computer, or in the server's environment settings).
 */
import { createHash } from 'node:crypto';
import { openAsBlob } from 'node:fs';

export const FOLDER = 'hamperley';

export function readCloudinaryUrl(value = process.env.CLOUDINARY_URL) {
  const m = /^cloudinary:\/\/([^:]+):([^@]+)@([\w-]+)\s*$/.exec(String(value || '').trim());
  return m ? { key: m[1], secret: m[2], cloud: m[3] } : null;
}

const sign = (params, secret) => createHash('sha1')
  .update(Object.keys(params).sort().filter((k) => params[k] !== '' && params[k] != null).map((k) => `${k}=${params[k]}`).join('&') + secret)
  .digest('hex');

export function cloudinary({ key, secret, cloud }) {
  const endpoint = (type, action) => `https://api.cloudinary.com/v1_1/${cloud}/${type}/${action}`;

  async function call(type, action, params, file) {
    const signed = { ...params, timestamp: Math.floor(Date.now() / 1000) };
    const form = new FormData();
    for (const [k, v] of Object.entries(signed)) form.append(k, String(v));
    form.append('api_key', key);
    form.append('signature', sign(signed, secret));
    if (file) form.append('file', file.blob, file.name);
    let r;
    try {
      r = await fetch(endpoint(type, action), { method: 'POST', body: form, signal: AbortSignal.timeout(10 * 60e3) });
    } catch {
      throw Object.assign(new Error('Cloudinary can’t be reached right now. Try again in a minute.'), { status: 502, public: true });
    }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = data.error?.message || `Cloudinary refused the file (${r.status}).`;
      const tooBig = /too large|file size/i.test(msg);
      throw Object.assign(new Error(tooBig ? `That file is too large for Cloudinary: ${msg}` : msg), { status: tooBig ? 413 : 502, public: true });
    }
    return data;
  }

  return {
    cloud,
    /** Uploads a file from disk. kind is 'image' or 'video'. publicId is optional (a fixed name makes re-uploads replace the old file). */
    async upload(filePath, { kind = 'image', name = 'file', publicId, folder = FOLDER } = {}) {
      // a fixed name lives at hamperley/<name>; works with both fixed and dynamic folder accounts
      const params = publicId
        ? { public_id: `${folder}/${publicId}`, asset_folder: `${folder}/${publicId}`.split('/').slice(0, -1).join('/'), overwrite: 'true', invalidate: 'true' }
        : { folder, asset_folder: folder, use_filename: 'true', unique_filename: 'true', overwrite: 'false' };
      const d = await call(kind, 'upload', params, { blob: await openAsBlob(filePath), name });
      return { url: d.secure_url, publicId: d.public_id, resourceType: d.resource_type, width: d.width || 0, height: d.height || 0, bytes: d.bytes || 0 };
    },
    /** Deletes a file for good, and clears it from Cloudinary's CDN cache. */
    async destroy(publicId, kind = 'image') {
      const d = await call(kind, 'destroy', { public_id: publicId, invalidate: 'true' });
      if (d.result !== 'ok' && d.result !== 'not found') throw Object.assign(new Error(`Cloudinary could not delete the file (${d.result}).`), { status: 502, public: true });
      return d.result;
    }
  };
}

/** Is this address a file in this Cloudinary account? */
export const isCloudUrl = (url, cloud) => typeof url === 'string' && url.startsWith(`https://res.cloudinary.com/${cloud}/`);
