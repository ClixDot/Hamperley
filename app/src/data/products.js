/* ==========================================================================
   HAMPERLEY — CATALOGUE
   Occasions and products. The Shop page, the Home occasion index and the
   product detail view are all generated from this file.

   TODO(client): this catalogue is built only from what the reference photos
   show. Before launch, please confirm or replace each product's name,
   description and "includes" list with your real hamper contents, and swap
   the images for full-resolution product photos (WebP, ~1600px wide).

   Product fields
     slug        unique id used in the URL  (/shop/<slug>)
     name        product name
     occasion    one of the occasion ids below
     for         ['her'], ['him'] or ['her','him']
     sizes       which sizes from config.js are offered (price comes from there)
     images      one or more image paths; the first is the cover
     short       one-line description for the card
     description longer description for the detail view
     includes    list of items in the hamper
   ========================================================================== */

/* Product and occasion photos: Pexels (free for commercial use, pexels.com/license). Replace with your own hamper photos any time. */
export const OCCASIONS = [
  { id: 'birthday',    name: 'Birthday',    title: 'Birthday Hampers',    image: '/assets/img/occ-birthday.webp', pos: '12% 60%',    line: 'Make their day bloom' },
  { id: 'anniversary', name: 'Anniversary', title: 'Anniversary Hampers', image: '/assets/img/occ-anniversary.webp', pos: '50% 45%',     line: 'For every year together' },
  { id: 'engagement',  name: 'Engagement',  title: 'Engagement Hampers',  image: '/assets/img/occ-engagement.webp', pos: '45% 55%',  line: 'For the yes that changes everything' },
  { id: 'wedding',     name: 'Wedding',     title: 'Wedding Hampers',     image: '/assets/img/occ-wedding.webp', pos: '55% 50%',         line: 'For the newly married' },
  { id: 'pregnancy',   name: 'Pregnancy',   title: 'Pregnancy Hampers',   image: '/assets/img/occ-pregnancy.webp', pos: '50% 62%',                                line: 'For the little one on the way' },
  { id: 'chocolate',   name: 'Chocolate',   title: 'Chocolate Hampers',   image: '/assets/img/occ-chocolate.webp', pos: '50% 60%',       line: 'Sweet, simple, unforgettable' }
];

export const PRODUCTS = [
  {
    slug: 'blush-birthday-hamper',
    name: 'Blush Bloom',
    occasion: 'birthday',
    for: ['her'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['/assets/img/prod-blush-birthday-hamper.webp'],
    short: 'A pink plush teddy with a shimmering, ribbon-tied gift box.',
    description: 'A soft pink plush teddy paired with a shimmer-wrapped gift box, finished with a satin ribbon and your message on the card.',
    includes: ['Pink plush teddy bear', 'Shimmer-wrapped gift box', 'Satin ribbon finish', 'Gift message card']
  },
  {
    slug: 'good-vibes-birthday-box',
    name: 'Good Vibes Box',
    occasion: 'birthday',
    for: ['him'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['/assets/img/prod-good-vibes-birthday-box.webp'],
    short: 'A kraft-wrapped gift with a coffee treat and dried blooms.',
    description: 'A warm, understated birthday gift: a kraft-paper parcel tied with twine, a coffee treat and a sprig of dried flowers.',
    includes: ['Kraft-paper wrapped gift', 'Coffee treat', 'Dried flower accent', 'Twine-tied finish', 'Gift message card']
  },
  {
    slug: 'rose-and-noir-anniversary',
    name: 'Rose & Ribbon',
    occasion: 'anniversary',
    for: ['her', 'him'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['/assets/img/prod-rose-and-noir-anniversary.webp'],
    short: 'Two ribbon-tied gift boxes with a single red rose.',
    description: 'A classic pair of gift boxes in red and ivory, tied with satin bows and finished with a long-stemmed red rose.',
    includes: ['Red rose stem', 'Red satin-ribbon gift box', 'Ivory satin-ribbon gift box', 'Gift message card']
  },
  {
    slug: 'sweetheart-anniversary-hamper',
    name: 'Sweetheart',
    occasion: 'anniversary',
    for: ['her'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['/assets/img/prod-sweetheart-anniversary-hamper.webp'],
    short: 'A cuddly teddy with a bouquet of red roses.',
    description: 'A soft plush teddy holding a little heart, paired with a hand-tied bouquet of red roses.',
    includes: ['Plush teddy bear with heart', 'Red rose bouquet', 'Gift message card']
  },
  {
    slug: 'forever-yes-engagement-hamper',
    name: 'Forever Yes',
    occasion: 'engagement',
    for: ['her'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['/assets/img/prod-forever-yes-engagement-hamper.webp'],
    short: 'A blush ring-box keepsake for the big yes.',
    description: 'A blush velvet ring-box keepsake with a soft floral styling, made to celebrate the moment they said yes.',
    includes: ['Blush velvet ring-box keepsake', 'Floral styling', 'Gift message card']
  },
  {
    slug: 'gentlemans-engagement-box',
    name: 'The Gentleman',
    occasion: 'engagement',
    for: ['him'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['/assets/img/prod-gentlemans-engagement-box.webp'],
    short: 'A classic wristwatch in a presentation box.',
    description: 'A refined gift for him: a classic wristwatch presented in a lined keepsake box.',
    includes: ['Wristwatch', 'Lined presentation box', 'Gift message card']
  },
  {
    slug: 'just-married-hamper',
    name: 'Just Married',
    occasion: 'wedding',
    for: ['her', 'him'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['/assets/img/prod-just-married-hamper.webp'],
    short: 'A pink gift box with red ribbon and fresh flowers.',
    description: 'For the newly married: a blush gift box tied with red ribbon, paired with a bunch of fresh flowers.',
    includes: ['Blush gift box with red ribbon', 'Fresh flower bunch', 'Gift message card']
  },
  {
    slug: 'golden-chocolate-hamper',
    name: 'Golden Treats',
    occasion: 'chocolate',
    for: ['her', 'him'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['/assets/img/prod-golden-chocolate-hamper.webp'],
    short: 'Artisan chocolate bonbons with a satin-ribbon gift box.',
    description: 'Hand-finished chocolate bonbons alongside a black gift box tied with a copper satin ribbon.',
    includes: ['Artisan chocolate bonbons', 'Black gift box with satin ribbon', 'Gift message card']
  }
  /* Pregnancy hampers: add products here with occasion: 'pregnancy'.
     Until then the Shop shows a graceful "being curated" state for that occasion. */
];
