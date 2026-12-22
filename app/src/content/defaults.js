/*
 * The website's starting content. It fills the database the first time the server runs,
 * and is the safety net if the API cannot be reached. After that, edit in /admin, not here.
 */
import { CONFIG } from './seedConfig.js';
import { OCCASIONS, PRODUCTS } from './seedProducts.js';

const I = '/assets/img/';
const img = (src, alt = '', extra = {}) => ({ src: I + src, mobile: '', phone: '', poster: '', alt, pos: '', posM: '', ...extra });
const wa = (text) => `whatsapp:${text}`;
const sec = (id, data) => ({ id, type: id, visible: true, data });
const PARFUM = wa('Hello Hamperley! I’d like to know more about the Hamperley Eau de Parfum gift box.');
const CUSTOM = wa('Hello Hamperley! I’d like a custom hamper. Here’s what I have in mind:');

const heroSlide = (o) => ({ visible: true, theme: 'dark', accent: '', seconds: 7, fullVideo: true, from: '', to: '', ...o });

export const defaultContent = {
  version: 1,

  settings: {
    brand: CONFIG.brand,
    tagline: CONFIG.tagline,
    whatsappNumber: CONFIG.whatsappNumber,
    phone: '',
    email: CONFIG.email,
    instagramHandle: CONFIG.instagramHandle,
    instagramUrl: CONFIG.instagramUrl,
    locationLabel: CONFIG.locationLabel,
    locationAddress: CONFIG.locationAddress,
    mapsUrl: CONFIG.mapsUrl,
    logo: '',
    sizes: CONFIG.sizes,
    priceFilter: { ...CONFIG.priceFilter, presets: [
      { id: 'p1', label: 'Under ₹1,500', min: 500, max: 1500 },
      { id: 'p2', label: '₹1,500 – ₹2,500', min: 1500, max: 2500 },
      { id: 'p3', label: '₹2,500 +', min: 2500, max: 5000 }
    ] },
    messages: {
      hello: 'Hello Hamperley! I’d love some help choosing a gift hamper.',
      orderIntro: 'Hello Hamperley! I’d like to place an order request.',
      orderOutro: 'Please confirm availability, the final price and delivery. Thank you!'
    }
  },

  nav: [
    { id: 'home', to: '/', label: 'Home', sub: 'Welcome to Hamperley', visible: true },
    { id: 'shop', to: '/shop', label: 'Shop', sub: 'All hampers & occasions', visible: true },
    { id: 'about', to: '/about', label: 'About', sub: 'Our story & how we gift', visible: true }
  ],
  menuTagline: 'Little gifts, big happiness',
  menuButton: 'Order on WhatsApp',

  occasions: OCCASIONS.map(({ image, pos, for: f, ...o }) => ({ ...o, visible: true, for: f || ['her', 'him'], media: { ...img('', ''), src: image, pos: pos || '', posM: pos || '' } })),

  products: PRODUCTS.map(({ images, includes, description, sizes, tiers, ...p }) => ({
    ...p,
    id: p.slug,
    visible: true,
    soldOut: false,
    media: images.map((src) => ({ ...img('', p.name), src })),
    sizes: CONFIG.sizes.map((s) => ({
      id: s.id,
      on: sizes.includes(s.id),
      price: s.price,
      offer: null,
      description: tiers[s.id]?.description || description,
      includes: tiers[s.id]?.includes || includes
    }))
  })),

  reviews: CONFIG.reviews.map((r, i) => ({ id: `r${i + 1}`, visible: true, name: r.name, occasion: r.occasion, text: r.text, photo: '' })),

  pages: {
    home: {
      seo: {
        title: 'Hamperley | Luxury Gift Hampers, Bouquets & Surprises',
        description: 'Hamperley curates luxury gift hampers for birthdays, anniversaries, engagements, weddings, pregnancy and chocolate lovers. Hand-wrapped and ordered easily on WhatsApp.'
      },
      sections: [
        sec('hero', { slides: [
          heroSlide({
            id: 'her', bg: '#2a1219',
            media: img('hero-banner.webp', 'A Hamperley gift box with a teddy bear, pink roses, a candle, chocolates, a bottle and a "Just for you" card, tied with a pink satin ribbon', { mobile: `${I}hero-banner-m.webp`, pos: '78% 50%', posM: '82% 50%' }),
            title1: 'Wrapped for Her,', title2: 'Made to Delight.',
            text: 'Little gifts, big happiness. Hand-wrapped hampers for the people you love.',
            button: 'Explore Gift Hampers', link: '/shop'
          }),
          heroSlide({
            id: 'him', theme: 'light', bg: '#f4ece6',
            media: img('hero-him.webp', 'A black Hamperley keepsake box lined in champagne satin, holding a gold wristwatch and two fragrance bottles, with gold ribbon and baby’s breath', { mobile: `${I}hero-him-m.webp`, pos: '70% 50%', posM: '72% 50%' }),
            title1: 'Crafted for Him,', title2: 'Made to Impress.',
            text: 'Refined keepsake boxes for the man who has everything.',
            button: 'Shop Gifts for Him', link: '/shop?for=him'
          }),
          heroSlide({
            id: 'parfum', bg: '#3a0610', accent: '#f0c2b8',
            media: img('hero-parfum.webp', 'A Hamperley Eau de Parfum bottle in a red gift box with a satin bow, a heart tag, a pink rose and baby’s breath', { mobile: `${I}hero-parfum-m.webp`, phone: `${I}hero-parfum-portrait.webp`, pos: '72% 50%', posM: '78% 50%' }),
            title1: 'Scented for Her,', title2: 'Made to Linger.',
            text: 'A signature fragrance, ribbon-tied in our red gift box.',
            button: 'Enquire on WhatsApp', link: PARFUM
          })
        ] }),
        sec('collections', {
          title: 'Our', accent: 'Collections',
          one: { label: 'No. 01 · Available now', title: 'Hampers\n& Gifts', text: 'Roses, chocolates, keepsakes and teddies, hand-tied for her, for him and for two.', button: 'Explore collection', link: '/shop', media: null },
          two: { label: 'No. 02 · Launching soon', title: 'Craft', accent: 'Materials', status: 'Coming soon', button: 'Notify me on WhatsApp', link: wa('Hello Hamperley! Please let me know when the Craft Materials collection launches.'), media: null }
        }),
        sec('occasions', { label: 'Categories', title: 'Shop by', accent: 'occasion', text: 'Hand-picked hampers for every celebration, wrapped with care and ready to make someone’s day.', textMobile: 'Find the perfect gift for every special moment.' }),
        sec('reviews', { title: 'What our clients', accent: 'say about us.' }),
        sec('story', {
          mediaA: img('giveaway.webp', 'Hamperley Early Access Giveaway: a Hamperley Eau de Parfum bottle in a red gift box with a satin bow, a rose and a heart tag', { mobile: `${I}giveaway-m.webp`, pos: '50% 30%', posM: '50% 30%' }),
          mediaB: img('engagement-her.webp', 'An engagement ring in a black velvet box with pink roses, baby’s breath and an "Engaged" card', { pos: '50% 50%', posM: '68% 50%' }),
          label: 'Our Story', title: 'Every box begins with', accent: 'a feeling',
          text: 'Hamperley began with a simple belief: the best gifts feel personal. Each hamper is planned around the person receiving it, then arranged, wrapped and tied by hand.',
          button: 'Discover Our Story', link: '/about',
          word: 'thoughtful', quote: '“Big happiness is often hidden in little things.”',
          phone: { media: img('hero-parfum-m.webp', '', { pos: '86% 50%', posM: '86% 50%' }), tag: 'Gifts · Hampers · Surprises', title1: 'Early Access', title2: 'Giveaway', button: 'Discover our story', link: '/about' }
        }),
        sec('connect', { label: 'Stay Connected', script: 'Let’s talk', title: 'gifting.', text: 'Planning a surprise, a bulk order or something completely custom? Message us and we’ll help you put it together.', button: 'Chat on WhatsApp', link: wa('') })
      ]
    },

    shop: {
      seo: {
        title: 'Shop Gift Hampers by Occasion | Hamperley',
        description: 'Shop Hamperley gift hampers by occasion: birthday, anniversary, engagement, wedding, pregnancy and chocolate. Filter by For Her, For Him and price, then order on WhatsApp.'
      },
      sections: [
        sec('shopHero', {
          title1: 'Gift hampers', title2: 'made to be felt',
          text: 'Curated, hand-wrapped hampers for every celebration. Pick an occasion, choose who it’s for and order in a few taps on WhatsApp.',
          button: 'Browse hampers', button2: 'Order on WhatsApp', link2: wa(''),
          seconds: 5,
          slides: [
            { id: 'signature', visible: true, media: img('hero-banner.webp', 'A Hamperley gift box with a teddy bear, pink roses, a candle and chocolates tied with pink satin ribbon', { pos: '72% 50%', posM: '72% 50%' }), label: 'Shop all signature hampers', link: '/shop' },
            { id: 'him', visible: true, media: img('hero-him.webp', 'A black Hamperley keepsake box with a wristwatch and two fragrance bottles', { pos: '68% 50%', posM: '68% 50%' }), label: 'Shop gifts for him', link: '/shop?for=him' },
            { id: 'parfum', visible: true, media: img('hero-parfum.webp', 'A Hamperley Eau de Parfum bottle in a red gift box with a satin bow and a rose', { pos: '70% 50%', posM: '70% 50%' }), label: 'Ask about the Hamperley Eau de Parfum', link: PARFUM },
            { id: 'custom', visible: true, media: img('prod-sweetheart-anniversary-hamper.webp', 'A plush teddy bear with a bouquet of red roses', { pos: '50% 45%', posM: '50% 45%' }), label: 'Plan a custom hamper', link: CUSTOM }
          ]
        }),
        sec('shopOccasions', { label: 'Categories', title: 'Shop by', accent: 'occasion', text: 'Tap an occasion to filter the collection below.' }),
        sec('shopCatalog', { title: 'All', accent: 'hampers', emptyTitle: 'No hampers match these filters', emptyText: 'Try a wider price range or a different occasion, or tell us what you have in mind and we’ll put it together.' }),
        sec('shopCustom', { title: 'Dreaming of something', accent: 'custom?', text: 'Tell us who it’s for, your budget and the moment. We’ll curate a hamper around them.', button: 'Plan it on WhatsApp', link: CUSTOM })
      ]
    },

    about: {
      seo: { title: 'About Hamperley | Wrapped with Intention', description: 'The story behind Hamperley: thoughtfully curated, hand-wrapped hampers designed around the people you love.' },
      sections: [
        sec('aboutHero', { brand: 'Hamperley', title1: 'Wrapped with', title2: 'intention.', text: 'A small gifting studio for the moments that matter.', media: img('hero-banner.webp', 'A Hamperley gift box with a teddy bear, pink roses, a candle and chocolates tied with pink satin ribbon', { pos: '70% 50%', posM: '70% 50%' }) }),
        sec('aboutStory', { label: 'Our story', title: 'Little gifts,', accent: 'big happiness.', text: 'We believe the gifts people remember are the ones that feel chosen. So every hamper is planned around one person, then arranged and ribbon-tied by hand.', button: 'Explore hampers', link: '/shop' }),
        sec('aboutCard', { media: img('hero-parfum.webp', '', { pos: '70% 50%', posM: '70% 50%' }), title: 'Hamperley', tag: 'Gifts · Bouquets · Surprises', label: 'How we gift', steps: 'Listen · Curate · Wrap · Deliver', text: 'Tell us who it’s for and the moment. We’ll handle the rest, down to the last ribbon.', button: 'Plan a hamper', link: wa('Hello Hamperley! I’d like to plan a hamper.') }),
        sec('aboutFaq', {
          title: 'Frequently asked questions',
          items: [
            { id: 'q1', q: 'How do I place an order?', a: 'Choose a hamper, pick a size and tap “Order via WhatsApp”. Your details arrive in a ready-written message; we reply to confirm everything.' },
            { id: 'q2', q: 'Can I customise a hamper?', a: 'Yes. Add a card message, or tell us what you have in mind and we’ll curate a hamper around them.' },
            { id: 'q3', q: 'When is my order confirmed?', a: 'Once we reply on WhatsApp with availability, the final price and payment details. Nothing is charged before that.' },
            { id: 'q4', q: 'Can you deliver on a specific date?', a: 'Share your preferred date when you order and we’ll confirm it with you on WhatsApp.' }
          ],
          more: 'Another question?', button: 'Message us on WhatsApp', link: wa('')
        })
      ]
    }
  },

  customPages: [],

  footer: {
    words: ['Birthday', 'Anniversary', 'Engagement', 'Wedding', 'Pregnancy', 'Chocolate', 'Just Because'],
    title: 'Little surprises, straight to your WhatsApp',
    text: 'Ask for a custom hamper, check delivery or say hello. We reply personally.',
    button: 'Chat with us on WhatsApp'
  },

  legal: {
    privacy: { title: 'Privacy Policy', body: [
      { id: 'a', h: '', p: 'We only ask for the details we need to prepare and deliver your gift: your name, phone number, delivery location, preferred date and any message you want on the card.' },
      { id: 'b', h: 'How your order details travel', p: 'When you order, this website writes your details into a WhatsApp message on your own device. Nothing is stored on this website or sent anywhere until you press Send in WhatsApp yourself.' },
      { id: 'c', h: 'How we use them', p: 'We use your details only to confirm, prepare and deliver your order and to reply to you. We never sell or share them for marketing.' },
      { id: 'd', h: 'Questions', p: 'Message us on WhatsApp any time to ask about, update or delete the details you have shared with us.' }
    ] },
    terms: { title: 'Terms of Service', body: [
      { id: 'a', h: '', p: 'Prices on this website are starting prices for each hamper size. Your final price, availability and delivery charges are confirmed by our team on WhatsApp before your order is accepted.' },
      { id: 'b', h: 'Orders', p: 'Sending a WhatsApp message is an order request. Your order is confirmed only once we reply to confirm the details and the payment.' },
      { id: 'c', h: 'Fresh flowers and seasonal items', p: 'Flowers and some items are seasonal. If something is unavailable we will suggest a close match of equal or greater value before we go ahead.' },
      { id: 'd', h: 'Changes and cancellations', p: 'Message us as early as possible. Once a hamper has been prepared we may not be able to change or cancel it.' }
    ] }
  }
};
