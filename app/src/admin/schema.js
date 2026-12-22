/* What can be edited in each section, in the words the owner sees. The forms are built from this list. */
import { PiBookOpenTextDuotone, PiCardsDuotone, PiChatCircleTextDuotone, PiCrownSimpleDuotone, PiFunnelDuotone, PiGiftDuotone, PiImageDuotone, PiImagesDuotone, PiLayoutDuotone, PiMegaphoneDuotone, PiPhoneCallDuotone, PiQuestionDuotone, PiQuotesDuotone, PiSlideshowDuotone, PiSparkleDuotone, PiSquareSplitHorizontalDuotone, PiTextTDuotone } from 'react-icons/pi';
import { uid } from './api.js';
import { emptyMedia } from './media.jsx';

const text = (key, label, o = {}) => ({ t: 'text', key, label, ...o });
const area = (key, label, o = {}) => ({ t: 'text', area: true, key, label, ...o });
const media = (key, label, o = {}) => ({ t: 'media', key, label, ...o });
const link = (key = 'link', label = 'Button opens') => ({ t: 'link', key, label });
const button = (b = 'button', l = 'link') => [text(b, 'Button text', { hint: 'Leave empty to hide the button.' }), link(l)];
const group = (title, fields) => ({ t: 'group', title, fields });
const heading = [text('title', 'Heading'), text('accent', 'Heading, coloured part')];
const THEME = [['dark', 'Light text'], ['light', 'Dark text']];

const faqItems = { t: 'list', key: 'items', label: 'Questions', one: 'question', title: (i) => i.q || 'New question', make: () => ({ id: uid(), q: '', a: '' }), fields: [text('q', 'Question'), area('a', 'Answer')] };

export const SECTIONS = {
  hero: { name: 'Hero slider', icon: PiSlideshowDuotone, fields: [
    { t: 'list', key: 'slides', label: 'Slides', one: 'slide', hide: true, slide: true, duplicate: true,
      title: (s) => [s.title1, s.title2].filter(Boolean).join(' ') || 'New slide', thumb: (s) => s.media,
      sub: (s) => `${s.seconds} seconds${s.from || s.to ? ', scheduled' : ''}`,
      make: () => ({ id: uid(), visible: true, theme: 'dark', accent: '', bg: '#2a1219', seconds: 7, fullVideo: true, from: '', to: '', media: emptyMedia(), title1: 'New slide,', title2: 'your words here.', text: '', button: 'Explore hampers', link: '/shop' }),
      fields: [
        media('media', 'Slide image or video', { tall: true, hint: 'Keep the product on the right, so the text has calm space on the left.' }),
        text('title1', 'Heading, first line'), text('title2', 'Heading, second line'), area('text', 'Text', { rows: 2 }), ...button(),
        { t: 'number', key: 'seconds', label: 'Show for', suffix: 'seconds', min: 2, max: 60 },
        { t: 'toggle', key: 'fullVideo', label: 'Play videos to the end', hint: 'A video slide stays until its video finishes.' },
        { t: 'choice', key: 'theme', label: 'Text colour', options: THEME, hint: 'Light text suits dark photos. The menu changes with it.' },
        { t: 'more', title: 'Colours and dates', fields: [
          { t: 'color', key: 'bg', label: 'Colour behind the photo' }, { t: 'color', key: 'accent', label: 'Second line colour', optional: true },
          { t: 'date', key: 'from', label: 'Show from' }, { t: 'date', key: 'to', label: 'Show until' }
        ] }
      ] }
  ] },
  collections: { name: 'Collections', icon: PiCardsDuotone, fields: [...heading,
    group('First card', [media('one.media', 'Card image or video', { optional: true, hint: 'Leave empty to keep the ribbon gift card.' }), text('one.label', 'Small label'), area('one.title', 'Title', { rows: 2 }), area('one.text', 'Text', { rows: 2 }), ...button('one.button', 'one.link')]),
    group('Second card', [media('two.media', 'Card image or video', { optional: true, hint: 'Leave empty to keep the craft drawing.' }), text('two.label', 'Small label'), text('two.title', 'Title'), text('two.accent', 'Title, second word'), text('two.status', 'Big message', { hint: 'For example “Coming soon”. Leave empty when it launches.' }), ...button('two.button', 'two.link')])
  ] },
  occasions: { name: 'Shop by occasion', icon: PiGiftDuotone, linkTo: ['/categories', 'Edit the occasion cards'], fields: [text('label', 'Small label'), ...heading, area('text', 'Text on desktop', { rows: 2 }), area('textMobile', 'Text on phones', { rows: 2 })] },
  reviews: { name: 'Customer reviews', icon: PiQuotesDuotone, linkTo: ['/reviews', 'Edit the reviews'], fields: heading },
  story: { name: 'Our story', icon: PiBookOpenTextDuotone, fields: [
    media('mediaA', 'Tall image or video'), media('mediaB', 'Wide image or video'),
    text('label', 'Small label'), ...heading, area('text', 'Text'), ...button(),
    group('Quote card', [text('word', 'Word on top'), area('quote', 'Quote', { rows: 2 })]),
    group('Banner on phones', [media('phone.media', 'Banner image or video'), text('phone.tag', 'Small line'), text('phone.title1', 'Title, first line'), text('phone.title2', 'Title, second line'), ...button('phone.button', 'phone.link')])
  ] },
  connect: { name: 'Stay connected', icon: PiPhoneCallDuotone, linkTo: ['/settings', 'Edit phone, Instagram and address'], fields: [text('label', 'Small label'), text('script', 'Heading, first line'), text('title', 'Heading, second line'), area('text', 'Text'), ...button()] },

  shopHero: { name: 'Top banner', icon: PiSlideshowDuotone, fields: [
    text('title1', 'Heading, first line'), text('title2', 'Heading, second line'), area('text', 'Text'),
    text('button', 'First button', { hint: 'Jumps down to the hampers.' }), text('button2', 'Second button'), link('link2', 'Second button opens'),
    { t: 'number', key: 'seconds', label: 'Show each banner for', suffix: 'seconds', min: 2, max: 60 },
    { t: 'list', key: 'slides', label: 'Banners', one: 'banner', hide: true, title: (s) => s.label || 'New banner', thumb: (s) => s.media, make: () => ({ id: uid(), visible: true, media: emptyMedia(), label: '', link: '/shop' }),
      fields: [media('media', 'Banner image or video'), text('label', 'What this banner opens', { hint: 'Read aloud to visitors who can’t see the picture.' }), link('link', 'Banner opens')] }
  ] },
  shopOccasions: { name: 'Occasion filter', icon: PiGiftDuotone, linkTo: ['/categories', 'Edit the occasion cards'], fields: [text('label', 'Small label'), ...heading, area('text', 'Text', { rows: 2 })] },
  shopCatalog: { name: 'Hampers and filters', icon: PiFunnelDuotone, linkTo: ['/products', 'Edit the products'], fields: [...heading, text('emptyTitle', 'Heading when nothing matches'), area('emptyText', 'Text when nothing matches')] },
  shopCustom: { name: 'Custom hamper strip', icon: PiSparkleDuotone, fields: [...heading, area('text', 'Text', { rows: 2 }), ...button()] },

  aboutHero: { name: 'Top of the page', icon: PiCrownSimpleDuotone, fields: [media('media', 'Image or video'), text('brand', 'Small line'), text('title1', 'Heading, first line'), text('title2', 'Heading, second line'), area('text', 'Text', { rows: 2 })] },
  aboutStory: { name: 'Our story', icon: PiBookOpenTextDuotone, fields: [text('label', 'Small label'), ...heading, area('text', 'Text'), ...button()] },
  aboutCard: { name: 'How we gift', icon: PiCardsDuotone, fields: [media('media', 'Background image or video'), text('title', 'Title'), text('tag', 'Line under the title'), text('label', 'Small label'), text('steps', 'Steps'), area('text', 'Text'), ...button()] },
  aboutFaq: { name: 'Questions and answers', icon: PiQuestionDuotone, fields: [text('title', 'Heading'), faqItems, text('more', 'Closing line'), ...button()] },

  /* sections that can be added to any page */
  banner: { name: 'Banner', icon: PiMegaphoneDuotone, about: 'A full-width photo or video with a heading and button.', make: () => ({ media: emptyMedia(), title: 'Your heading', text: '', button: 'Explore hampers', link: '/shop', theme: 'dark', height: 'medium' }),
    fields: [media('media', 'Image or video', { tall: true }), text('title', 'Heading'), area('text', 'Text', { rows: 2 }), ...button(), { t: 'choice', key: 'height', label: 'Height', options: [['small', 'Small'], ['medium', 'Medium'], ['full', 'Full screen']] }, { t: 'choice', key: 'theme', label: 'Text colour', options: THEME }] },
  imageText: { name: 'Picture with text', icon: PiSquareSplitHorizontalDuotone, about: 'A picture on one side, your words on the other.', make: () => ({ media: emptyMedia(), title: 'Your heading', text: 'Write a few sentences here.', button: '', link: '/shop', side: 'left' }),
    fields: [media('media', 'Image or video'), { t: 'choice', key: 'side', label: 'Picture side', options: [['left', 'Left'], ['right', 'Right']] }, text('title', 'Heading'), area('text', 'Text'), ...button()] },
  gallery: { name: 'Gallery', icon: PiImagesDuotone, about: 'A grid of photos and videos.', make: () => ({ title: '', items: [] }),
    fields: [text('title', 'Heading'), { t: 'list', key: 'items', label: 'Photos and videos', one: 'photo', title: (i) => i.media.alt || 'Photo', thumb: (i) => i.media, make: () => ({ id: uid(), media: emptyMedia() }), fields: [media('media', 'Image or video')] }] },
  productRow: { name: 'Row of hampers', icon: PiLayoutDuotone, about: 'Show some of your products, with order buttons.', make: () => ({ title: 'Hampers we love', text: '', occasion: '', count: 4 }),
    fields: [text('title', 'Heading'), area('text', 'Text', { rows: 2 }), { t: 'occasion', key: 'occasion', label: 'Which hampers' }, { t: 'number', key: 'count', label: 'How many', min: 1, max: 24 }] },
  text: { name: 'Text', icon: PiTextTDuotone, about: 'A heading and paragraphs.', make: () => ({ title: 'Your heading', text: 'Write your text here.', button: '', link: '/shop', align: 'center' }),
    fields: [text('title', 'Heading'), area('text', 'Text', { rows: 6 }), { t: 'choice', key: 'align', label: 'Position', options: [['center', 'Centre'], ['left', 'Left']] }, ...button()] },
  faq: { name: 'Questions and answers', icon: PiQuestionDuotone, about: 'Questions that open to show the answer.', make: () => ({ title: 'Frequently asked questions', items: [{ id: uid(), q: 'Your question', a: 'Your answer' }], more: 'Another question?', button: 'Message us on WhatsApp', link: 'whatsapp:' }),
    fields: [text('title', 'Heading'), faqItems, text('more', 'Closing line'), ...button()] }
};

export const ADDABLE = ['banner', 'imageText', 'gallery', 'productRow', 'text', 'faq'];
export const PAGE_ICONS = { fallback: PiImageDuotone, chat: PiChatCircleTextDuotone };
