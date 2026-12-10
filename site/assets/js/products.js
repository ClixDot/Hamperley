/* ==========================================================================
   HAMPERLEY — CATALOGUE
   Occasions and products. The Shop page, the Home occasion index and the
   product detail view are all generated from this file.

   TODO(client): this catalogue is built only from what the reference photos
   show. Before launch, please confirm or replace each product's name,
   description and "includes" list with your real hamper contents, and swap
   the images for full-resolution product photos (WebP, ~1600px wide).

   Product fields
     slug        unique id used in the URL  (shop.html?product=<slug>)
     name        product name
     occasion    one of the occasion ids below
     for         ['her'], ['him'] or ['her','him']
     sizes       which sizes from config.js are offered (price comes from there)
     images      one or more image paths; the first is the cover
     short       one-line description for the card
     description longer description for the detail view
     includes    list of items in the hamper
   ========================================================================== */

window.HAMPERLEY_OCCASIONS = [
  { id: 'birthday',    name: 'Birthday',    title: 'Birthday Hampers',    image: 'assets/img/birthday-her.webp',    line: 'Make their day bloom' },
  { id: 'anniversary', name: 'Anniversary', title: 'Anniversary Hampers', image: 'assets/img/anniversary.webp',     line: 'For every year together' },
  { id: 'engagement',  name: 'Engagement',  title: 'Engagement Hampers',  image: 'assets/img/engagement-her.webp',  line: 'For the yes that changes everything' },
  { id: 'wedding',     name: 'Wedding',     title: 'Wedding Hampers',     image: 'assets/img/wedding.webp',         line: 'For the newly married' },
  { id: 'pregnancy',   name: 'Pregnancy',   title: 'Pregnancy Hampers',   image: '',                                line: 'For the little one on the way' },
  { id: 'chocolate',   name: 'Chocolate',   title: 'Chocolate Hampers',   image: 'assets/img/chocolate.webp',       line: 'Sweet, simple, unforgettable' }
];

window.HAMPERLEY_PRODUCTS = [
  {
    slug: 'blush-birthday-hamper',
    name: 'Blush Birthday Hamper',
    occasion: 'birthday',
    for: ['her'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['assets/img/birthday-her.webp'],
    short: 'Pink roses, a plush teddy and chocolates in a ribbon-tied box.',
    description: 'A soft blush gift box with a hand-tied bouquet of pink roses and baby’s breath, a cuddly teddy bear, chocolates and a “Happy Birthday” card, finished with a satin bow.',
    includes: ['Pink roses with baby’s breath', 'Plush teddy bear', 'Assorted chocolates', '“Happy Birthday” greeting card', 'Blush gift box with satin ribbon']
  },
  {
    slug: 'good-vibes-birthday-box',
    name: 'Good Vibes Birthday Box',
    occasion: 'birthday',
    for: ['him'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['assets/img/birthday-him.webp'],
    short: 'A matte black box with a “Good Vibes” mug and fresh greens.',
    description: 'A clean, understated birthday box in matte black with navy satin ribbon, holding a “Good Vibes” mug, a small potted plant and keepsake essentials.',
    includes: ['“Good Vibes” mug', 'Small potted plant', 'Keepsake accessory box', 'Matte black gift box with navy ribbon']
  },
  {
    slug: 'rose-and-noir-anniversary',
    name: 'Rose & Noir Anniversary Hamper',
    occasion: 'anniversary',
    for: ['her', 'him'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['assets/img/anniversary.webp'],
    short: 'Deep red roses and a black keepsake box, made for two.',
    description: 'Lush red roses paired with an elegant black keepsake box, tied in pink satin, with a “Happy Anniversary” card for your message.',
    includes: ['Red rose arrangement', 'Black keepsake gift box', '“Happy Anniversary” card', 'Pink satin ribbon finish']
  },
  {
    slug: 'sweetheart-anniversary-hamper',
    name: 'Sweetheart Anniversary Hamper',
    occasion: 'anniversary',
    for: ['her'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['assets/img/anniversary-her.webp'],
    short: 'A teddy with a bow tie, pink roses and two anniversary cards.',
    description: 'A soft pink hamper with a teddy bear in a bow tie, pink roses with baby’s breath and two “Happy Anniversary” cards, all in a blush ribbon box.',
    includes: ['Teddy bear with bow tie', 'Pink roses with baby’s breath', 'Two “Happy Anniversary” cards', 'Blush gift box with ribbon']
  },
  {
    slug: 'forever-yes-engagement-hamper',
    name: 'Forever Yes Engagement Hamper',
    occasion: 'engagement',
    for: ['her'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['assets/img/engagement-her.webp'],
    short: 'White blooms, a ring-box keepsake and an “Engaged” card.',
    description: 'A celebration of the yes: white blooms with baby’s breath, a velvet ring-box keepsake, pink ribbon and an “Engaged” card.',
    includes: ['White flower bouquet with baby’s breath', 'Ring-box keepsake', '“Engaged” card', 'Pink ribbon gift box']
  },
  {
    slug: 'gentlemans-engagement-box',
    name: 'Gentleman’s Engagement Box',
    occasion: 'engagement',
    for: ['him'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['assets/img/engagement-him.webp'],
    short: 'A wristwatch, grooming essentials and an “Engaged” card in navy.',
    description: 'A refined navy box for him with a wristwatch, a grooming essential, a wallet, a small potted plant and an “Engaged” card.',
    includes: ['Wristwatch', 'Grooming essential', 'Wallet', 'Small potted plant', '“Engaged” card', 'Navy gift box']
  },
  {
    slug: 'just-married-hamper',
    name: 'Just Married Hamper',
    occasion: 'wedding',
    for: ['her', 'him'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['assets/img/wedding.webp'],
    short: 'Pink roses, ivory gift boxes and a “Just Married” card.',
    description: 'For the newly married: pink roses and baby’s breath with ivory gift boxes tied in blush satin and a “Just Married” card.',
    includes: ['Pink roses with baby’s breath', 'Ivory gift boxes', '“Just Married” card', 'Blush satin ribbon finish']
  },
  {
    slug: 'golden-chocolate-hamper',
    name: 'Golden Chocolate Hamper',
    occasion: 'chocolate',
    for: ['her', 'him'],
    sizes: ['classic', 'signature', 'luxe'],
    images: ['assets/img/chocolate.webp'],
    short: 'A box of Ferrero Rocher with chocolates and soft pink blooms.',
    description: 'A sweet hamper with a Ferrero Rocher gift box, assorted chocolates and soft pink blooms, set in a ribbon-trimmed box.',
    includes: ['Ferrero Rocher gift box', 'Assorted chocolates', 'Pink flower stems', 'Ribbon-trimmed gift box']
  }
  /* Pregnancy hampers: add products here with occasion: 'pregnancy'.
     Until then the Shop shows a graceful "being curated" state for that occasion. */
];
