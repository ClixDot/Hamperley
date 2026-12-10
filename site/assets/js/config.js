/* ==========================================================================
   HAMPERLEY — SITE CONFIGURATION
   Edit this file to update business details. Every value here is used
   across all three pages (header, contact section, footer, WhatsApp orders).
   ========================================================================== */

window.HAMPERLEY_CONFIG = {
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

  /* SAMPLE REVIEWS — TODO(client): replace with genuine customer reviews before launch.
     Do not publish these as real testimonials. */
  reviews: [
    { name: 'Customer name', occasion: 'Birthday hamper', text: 'Replace this with a genuine customer review. The section is ready: add the review text, the customer’s name and the occasion.' },
    { name: 'Customer name', occasion: 'Anniversary hamper', text: 'Every review here comes from this config file, so the slider updates by itself as you add more.' },
    { name: 'Customer name', occasion: 'Engagement hamper', text: 'Keep reviews short and real: two or three sentences about how the gift felt reads best in this layout.' }
  ]
};
