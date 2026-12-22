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
/* Optional `for` on an occasion limits it to the For Her / For Him filters (e.g. pregnancy is For Her only).
   Leave it out and the occasion shows for everyone. */
export const OCCASIONS = [
  { id: 'birthday',    name: 'Birthday',    title: 'Birthday Hampers',    image: '/assets/img/occ-birthday.webp', pos: '12% 60%',    line: 'Make their day bloom' },
  { id: 'anniversary', name: 'Anniversary', title: 'Anniversary Hampers', image: '/assets/img/occ-anniversary.webp', pos: '50% 45%',     line: 'For every year together' },
  { id: 'engagement',  name: 'Engagement',  title: 'Engagement Hampers',  image: '/assets/img/occ-engagement.webp', pos: '45% 55%',  line: 'For the yes that changes everything' },
  { id: 'wedding',     name: 'Wedding',     title: 'Wedding Hampers',     image: '/assets/img/occ-wedding.webp', pos: '55% 50%',         line: 'For the newly married' },
  { id: 'pregnancy',   for: ['her'], name: 'Pregnancy',   title: 'Pregnancy Hampers',   image: '/assets/img/occ-pregnancy.webp', pos: '50% 62%',                                line: 'For the little one on the way' },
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
    includes: ['Pink plush teddy bear', 'Shimmer-wrapped gift box', 'Satin ribbon finish', 'Gift message card'],
    /* Size-specific content (dummy — edit freely). The drawer and product page switch to these when a size is picked. */
    tiers: {
      classic: {
        description: "A sweet blush gift: a soft pink plush teddy with a satin-ribbon finish and your message on the card.",
        includes: ["Pink plush teddy bear","Satin ribbon finish","Gift message card"]
      },
      signature: {
        description: "A soft pink plush teddy paired with a shimmer-wrapped gift box, finished with a satin ribbon and your message on the card.",
        includes: ["Pink plush teddy bear","Shimmer-wrapped gift box","Satin ribbon finish","Gift message card"]
      },
      luxe: {
        description: "Our fullest blush hamper: the plush teddy and shimmer gift box, plus fresh blooms and handmade chocolates in a keepsake box.",
        includes: ["Pink plush teddy bear","Shimmer-wrapped gift box","Fresh pink flower bunch","Handmade chocolates","Keepsake hamper box","Satin ribbon finish","Gift message card"]
      }
    }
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
    includes: ['Kraft-paper wrapped gift', 'Coffee treat', 'Dried flower accent', 'Twine-tied finish', 'Gift message card'],
    /* Size-specific content (dummy — edit freely). The drawer and product page switch to these when a size is picked. */
    tiers: {
      classic: {
        description: "A simple, warm birthday gift: a kraft-paper parcel tied with twine and a coffee treat.",
        includes: ["Kraft-paper wrapped gift","Coffee treat","Gift message card"]
      },
      signature: {
        description: "A warm, understated birthday gift: a kraft-paper parcel tied with twine, a coffee treat and a sprig of dried flowers.",
        includes: ["Kraft-paper wrapped gift","Coffee treat","Dried flower accent","Twine-tied finish","Gift message card"]
      },
      luxe: {
        description: "The full good-vibes box: the kraft parcel and coffee treat, plus a ceramic mug and cookies, all in a keepsake box.",
        includes: ["Kraft-paper wrapped gift","Coffee treat","Ceramic mug","Artisan cookies","Dried flower accent","Keepsake gift box","Gift message card"]
      }
    }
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
    includes: ['Red rose stem', 'Red satin-ribbon gift box', 'Ivory satin-ribbon gift box', 'Gift message card'],
    /* Size-specific content (dummy — edit freely). The drawer and product page switch to these when a size is picked. */
    tiers: {
      classic: {
        description: "A single ribbon-tied gift box with a long-stemmed red rose.",
        includes: ["Red rose stem","Red satin-ribbon gift box","Gift message card"]
      },
      signature: {
        description: "A classic pair of gift boxes in red and ivory, tied with satin bows and finished with a long-stemmed red rose.",
        includes: ["Red rose stem","Red satin-ribbon gift box","Ivory satin-ribbon gift box","Gift message card"]
      },
      luxe: {
        description: "Our grandest anniversary set: both ribbon-tied gift boxes with a bouquet of red roses, chocolates and a scented candle.",
        includes: ["Red rose bouquet","Red satin-ribbon gift box","Ivory satin-ribbon gift box","Chocolate selection","Scented candle","Gift message card"]
      }
    }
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
    includes: ['Plush teddy bear with heart', 'Red rose bouquet', 'Gift message card'],
    /* Size-specific content (dummy — edit freely). The drawer and product page switch to these when a size is picked. */
    tiers: {
      classic: {
        description: "A soft plush teddy holding a little heart, with a single red rose.",
        includes: ["Plush teddy bear with heart","Single red rose","Gift message card"]
      },
      signature: {
        description: "A soft plush teddy holding a little heart, paired with a hand-tied bouquet of red roses.",
        includes: ["Plush teddy bear with heart","Red rose bouquet","Gift message card"]
      },
      luxe: {
        description: "The full sweetheart hamper: the plush teddy and a large red rose bouquet, with chocolates in a keepsake box.",
        includes: ["Plush teddy bear with heart","Large red rose bouquet","Chocolate selection","Keepsake hamper box","Gift message card"]
      }
    }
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
    includes: ['Blush velvet ring-box keepsake', 'Floral styling', 'Gift message card'],
    /* Size-specific content (dummy — edit freely). The drawer and product page switch to these when a size is picked. */
    tiers: {
      classic: {
        description: "A blush velvet ring-box keepsake to celebrate the moment they said yes.",
        includes: ["Blush velvet ring-box keepsake","Gift message card"]
      },
      signature: {
        description: "A blush velvet ring-box keepsake with a soft floral styling, made to celebrate the moment they said yes.",
        includes: ["Blush velvet ring-box keepsake","Floral styling","Gift message card"]
      },
      luxe: {
        description: "The complete \"yes\" hamper: the ring-box keepsake with fresh flowers, sparkling juice and chocolates.",
        includes: ["Blush velvet ring-box keepsake","Fresh flower bunch","Sparkling juice","Chocolate selection","Keepsake hamper box","Gift message card"]
      }
    }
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
    includes: ['Wristwatch', 'Lined presentation box', 'Gift message card'],
    /* Size-specific content (dummy — edit freely). The drawer and product page switch to these when a size is picked. */
    tiers: {
      classic: {
        description: "A classic wristwatch presented in a gift box.",
        includes: ["Wristwatch","Gift box","Gift message card"]
      },
      signature: {
        description: "A refined gift for him: a classic wristwatch presented in a lined keepsake box.",
        includes: ["Wristwatch","Lined presentation box","Gift message card"]
      },
      luxe: {
        description: "The full gentleman's set: the wristwatch in its lined box, with a leather wallet and a fragrance.",
        includes: ["Wristwatch","Leather wallet","Fragrance","Lined presentation box","Gift message card"]
      }
    }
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
    includes: ['Blush gift box with red ribbon', 'Fresh flower bunch', 'Gift message card'],
    /* Size-specific content (dummy — edit freely). The drawer and product page switch to these when a size is picked. */
    tiers: {
      classic: {
        description: "For the newly married: a blush gift box tied with red ribbon.",
        includes: ["Blush gift box with red ribbon","Gift message card"]
      },
      signature: {
        description: "For the newly married: a blush gift box tied with red ribbon, paired with a bunch of fresh flowers.",
        includes: ["Blush gift box with red ribbon","Fresh flower bunch","Gift message card"]
      },
      luxe: {
        description: "Our grand wedding hamper: the ribbon-tied gift box and fresh flowers, with chocolates and a pair of scented candles.",
        includes: ["Blush gift box with red ribbon","Fresh flower bunch","Chocolate selection","Pair of scented candles","Keepsake hamper box","Gift message card"]
      }
    }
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
    includes: ['Artisan chocolate bonbons', 'Black gift box with satin ribbon', 'Gift message card'],
    /* Size-specific content (dummy — edit freely). The drawer and product page switch to these when a size is picked. */
    tiers: {
      classic: {
        description: "A small box of hand-finished chocolate bonbons, ribbon-tied.",
        includes: ["Artisan chocolate bonbons (small box)","Satin ribbon finish","Gift message card"]
      },
      signature: {
        description: "Hand-finished chocolate bonbons alongside a black gift box tied with a copper satin ribbon.",
        includes: ["Artisan chocolate bonbons","Black gift box with satin ribbon","Gift message card"]
      },
      luxe: {
        description: "The full chocolate hamper: a large bonbon selection with truffles and a chocolate bar, in a keepsake box.",
        includes: ["Artisan chocolate bonbons (large box)","Chocolate truffles","Chocolate bar","Black keepsake box with satin ribbon","Gift message card"]
      }
    }
  }
  /* Pregnancy hampers: add products here with occasion: 'pregnancy'.
     Until then the Shop shows a graceful "being curated" state for that occasion. */
];
