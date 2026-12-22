import HeroBanner from '../components/HeroBanner.jsx';
import Collections from '../components/Collections.jsx';
import { Occasions, Reviews, Story, Connect } from './home.jsx';
import { AboutHero, AboutStory, AboutCard, AboutFaq } from './about.jsx';
import { Banner, ImageText, Gallery, ProductRow, Faq, TextBlock } from './blocks.jsx';

const TYPES = {
  hero: HeroBanner, collections: Collections, occasions: Occasions, reviews: Reviews, story: Story, connect: Connect,
  aboutHero: AboutHero, aboutStory: AboutStory, aboutCard: AboutCard, aboutFaq: AboutFaq,
  banner: Banner, imageText: ImageText, gallery: Gallery, productRow: ProductRow, faq: Faq, text: TextBlock
};

/**
 * Draws sections in order. `inline` holds page-only sections (the Shop filters and grid). They are called
 * as plain functions, not components, so a redraw never resets an open filter or restarts an animation.
 */
export default function Sections({ list, inline = {} }) {
  return list.filter((s) => s.visible).map((s) => {
    const C = TYPES[s.type];
    const body = inline[s.type] ? inline[s.type]({ data: s.data }) : C && <C data={s.data} id={s.id} />;
    return body ? <div key={s.id} data-section={s.id} style={{ display: 'contents' }}>{body}</div> : null;
  });
}
