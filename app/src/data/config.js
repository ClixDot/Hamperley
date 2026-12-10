/* ==========================================================================
   HAMPERLEY — SITE CONFIGURATION
   Edit this file to update business details. Every value here is used
   across all three pages (header, contact section, footer, WhatsApp orders).
   ========================================================================== */

export const CONFIG = {
  brand: 'Hamperley',
  tagline: 'Gifts · Bouquets · Surprises',

  /* WhatsApp business number, digits only, with country code — e.g. '919876543210'.
     TODO(client): add the real number. While empty, the order button still works:
     WhatsApp opens with the order message ready and the customer picks the chat. */
  whatsappNumber: '',

  /* TODO(client): replace these placeholders with real details before launch. */
  phoneDisplay: '+91 00000 00000',
  phoneHref: '',                       // e.g. 'tel:+919876543210' — link is hidden while empty
  instagramHandle: '@hamperley',
  instagramUrl: 'https://www.instagram.com/hamperley/',
  locationLabel: 'Visit our studio',
  locationAddress: 'Studio address — to be added',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hamperley+gifts',
  email: '',

  currency: 'INR',

  /* Price filter range (₹) used by the slider on the Shop page. */
  priceFilter: { min: 500, max: 5000, step: 100 },

  /* Hamper sizes. Prices are the client's "starting from" tiers (₹999+, ₹1,999+, ₹2,999+). */
  sizes: [
    { id: 'classic',   label: 'Classic',   price: 999,  note: 'A sweet, thoughtful gesture' },
    { id: 'signature', label: 'Signature', price: 1999, note: 'Our most-loved arrangement' },
    { id: 'luxe',      label: 'Luxe',      price: 2999, note: 'Grand and generously filled' }
  ],

  /* Ribbon colours offered as a customisation preference. */
  ribbons: ['Blush Pink', 'Ivory', 'Dusty Rose', 'Espresso'],

  /* Each review: name, occasion, text, optional image (hamper photo) and optional avatar
     (customer photo, ONLY with that customer’s permission). Without an avatar a monogram is shown.
     SAMPLE REVIEWS — TODO(client): replace with genuine customer reviews before launch.
     Do not publish these as real testimonials. */
  reviews: [
    { name: 'Customer name', occasion: 'Birthday hamper', image: '/assets/img/occ-birthday.webp', text: 'Replace this with a genuine customer review. The section is ready: add the review text, the customer’s name and the occasion.' },
    { name: 'Customer name', occasion: 'Anniversary hamper', image: '/assets/img/occ-anniversary.webp', text: 'Every review here comes from this config file, so the slider updates by itself as you add more.' },
    { name: 'Customer name', occasion: 'Engagement hamper', image: '/assets/img/occ-engagement.webp', text: 'Keep reviews short and real: two or three sentences about how the gift felt reads best in this layout.' },
    { name: 'Customer name', occasion: 'Chocolate hamper', image: '/assets/img/occ-chocolate.webp', text: 'Optional: add an image path to show a photo of that customer’s hamper behind their review card.' }
  ],

  /* FAQ shown on the Home page. TODO(client): add your real delivery areas, timings and payment methods. */
  faqs: [
    { q: 'How do I place an order?', a: 'Choose a hamper, pick a size and tap “Order via WhatsApp”. Fill in your details and we open WhatsApp with your order written out. Press Send, and our team replies to confirm everything.' },
    { q: 'Is my order confirmed once I send the WhatsApp message?', a: 'Not yet. Your message is an order request. It is confirmed once we reply with availability, the final price, delivery details and how to pay.' },
    { q: 'What do Classic, Signature and Luxe mean?', a: 'They are the hamper sizes. Classic is a sweet, thoughtful gesture, Signature is our most-loved arrangement, and Luxe is grand and generously filled. Prices shown are starting prices for each size.' },
    { q: 'Can I add a personal message?', a: 'Yes. Write it in the gift message box when you order and we will write it on the card inside the hamper.' },
    { q: 'Can you make a custom hamper?', a: 'Yes. Tell us who it is for, the occasion and your budget on WhatsApp, and we will put together a hamper around them.' },
    { q: 'Do you deliver to my area, and when?', a: 'Share your delivery location and preferred date when you order. We confirm delivery availability, timing and any delivery charge on WhatsApp before your order is accepted.' },
    { q: 'What if a flower or item is out of season?', a: 'Flowers and some items are seasonal. If something is unavailable, we suggest a close match of equal or greater value and check with you before going ahead.' }
  ]
};
