/* Production server: website, dashboard, API and uploads on one port. */
import express from 'express';
import compression from 'compression';
import path from 'node:path';
import { promises as fs } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createApi } from './api.mjs';
import { renderIndex } from './render.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, '../dist');
const dataDir = process.env.DATA_DIR || path.join(here, '../../data');
const port = Number(process.env.PORT) || 3000;

const { app, published } = await createApi({ dataDir });
const index = await fs.readFile(path.join(dist, 'index.html'), 'utf8');

app.use(compression());
app.get('/healthz', (req, res) => res.type('text').send('ok'));
app.get(/^\/admin(\/.*)?$/, (req, res) => {
  res.set({ 'X-Frame-Options': 'DENY', 'Cache-Control': 'no-cache', 'X-Robots-Tag': 'noindex' });
  res.sendFile(path.join(dist, 'admin.html'));
});
app.use('/build', express.static(path.join(dist, 'build'), { immutable: true, maxAge: '365d', fallthrough: false }));
app.use(express.static(dist, { index: false, maxAge: '1d' }));
app.use('/assets', (req, res) => res.status(404).end());
app.get(/.*/, async (req, res) => {
  res.set({ 'X-Frame-Options': 'SAMEORIGIN', 'Cache-Control': 'no-cache' });
  res.type('html').send(renderIndex(index, await published(), req.originalUrl));
});

if (process.env.EXTRA_PORT && Number(process.env.EXTRA_PORT) !== port) app.listen(Number(process.env.EXTRA_PORT), '0.0.0.0', (e) => e && console.error(`Port ${process.env.EXTRA_PORT} is not available: ${e.message}`));
app.listen(port, '0.0.0.0', () => console.log(`Hamperley is running on port ${port}. Data folder: ${path.resolve(dataDir)}`));
