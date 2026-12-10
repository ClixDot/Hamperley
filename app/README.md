# Hamperley — website (React)

Vite + React + React Router + GSAP. Three pages: Home (`/`), Shop (`/shop`, product pages at `/shop/<slug>`), About (`/about`).

## Run
    npm install
    npm run dev        # local development
    npm run build      # production build in dist/

## Edit content (no coding needed)
- `src/data/config.js` — WhatsApp number, phone, Instagram, address, Google Maps link, sizes & prices, ribbon colours, reviews.
- `src/data/products.js` — occasions and products (name, description, what's inside, images, For Her / For Him).
- `public/assets/img/` — product photos (WebP, ~1600px wide recommended).

## Before launch
1. Set `whatsappNumber` in `config.js` (digits with country code, e.g. `919876543210`).
2. Replace the placeholder phone, address and the SAMPLE reviews in `config.js`.
3. Confirm every product's contents in `products.js` and add full-resolution photos.
4. Add Pregnancy hamper products (the Shop shows a "being curated" state until then).

## Hosting
It's a single-page app: the host must send unknown paths to `index.html`.
`public/_redirects` (Netlify) and `vercel.json` (Vercel) already do this.
