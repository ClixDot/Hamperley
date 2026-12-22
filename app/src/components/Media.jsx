import { useEffect, useRef, useState } from 'react';
import { GiftArt } from './Icons.jsx';
import { cdn, isVideo } from '../content/shared.js';
import { prefersReducedMotion } from '../lib/helpers.js';

const QUERIES = { phone: '(max-width: 480px)', mobile: '(max-width: 900px)' };
const pick = (m) => (m.phone && window.matchMedia(QUERIES.phone).matches ? m.phone : m.mobile && window.matchMedia(QUERIES.mobile).matches ? m.mobile : m.src || m.mobile || m.phone);

/** Muted looping video that only plays while it is on screen. `active` pauses it inside sliders. */
function Video({ src, poster, className, style, label, active = true, loop = true, onEnded, onError }) {
  const ref = useRef(null);
  const still = prefersReducedMotion() && poster;
  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    v.muted = true; // React does not set the attribute, and phones refuse to autoplay without it
    if (!active) { v.pause(); return undefined; }
    if (onEnded) v.currentTime = 0;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.1 });
    io.observe(v);
    return () => io.disconnect();
  }, [active, src]); // eslint-disable-line react-hooks/exhaustive-deps
  if (still) return <img src={cdn(poster, 1600)} alt={label} className={className} style={style} />;
  return <video ref={ref} src={cdn(src)} poster={cdn(poster, 1600) || undefined} className={className} style={style} aria-label={label || undefined} aria-hidden={label ? undefined : true} muted playsInline loop={loop} preload="metadata" onEnded={onEnded} onError={onError} />;
}

/**
 * Any picture area on the site. `media` is { src, mobile, phone, poster, alt, pos, posM };
 * every slot can be an image or a video, and the right one is used for the screen size.
 */
export default function Media({ media, alt, label = '', eager = false, className = '', style, active, loop, onEnded, ...rest }) {
  const [failed, setFailed] = useState('');
  const [, redraw] = useState(0);
  const m = media || {};
  const key = `${m.src}|${m.mobile}|${m.phone}`;
  const hasVideo = isVideo(m.src) || isVideo(m.mobile) || isVideo(m.phone);
  useEffect(() => {
    if (!hasVideo) return undefined;
    const qs = Object.values(QUERIES).map((q) => window.matchMedia(q));
    const on = () => redraw((n) => n + 1);
    qs.forEach((q) => q.addEventListener('change', on));
    return () => qs.forEach((q) => q.removeEventListener('change', on));
  }, [hasVideo]);

  const main = m.src || m.mobile || m.phone;
  if (!main || failed === key) return <GiftArt label={label} />;
  const text = alt ?? m.alt ?? '';
  const cls = `${className}${m.pos || m.posM ? ' mv' : ''}`.trim() || undefined;
  const st = m.pos || m.posM ? { '--mp': m.pos || m.posM, '--mpm': m.posM || m.pos, ...style } : style;
  const fail = () => setFailed(key);

  if (hasVideo) {
    const url = pick(m);
    if (isVideo(url)) return <Video src={url} poster={m.poster} className={cls} style={st} label={text} active={active} loop={loop} onEnded={onEnded} onError={fail} />;
    return <img src={cdn(url, url === m.src ? 2400 : url === m.mobile ? 1200 : 1080)} alt={text} className={cls} style={st} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={fail} {...rest} />;
  }
  return (
    <picture className="mv-pic">
      {m.phone && <source media={QUERIES.phone} srcSet={cdn(m.phone, 1080)} />}
      {m.mobile && <source media={QUERIES.mobile} srcSet={cdn(m.mobile, 1200)} />}
      <img src={cdn(main, 2400)} alt={text} className={cls} style={st} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={fail} {...rest} />
    </picture>
  );
}

/** A still picture for small spots (thumbnails, search, order form). */
export const thumbOf = (m) => { const list = m ? [m.src, m.mobile, m.phone].filter(Boolean) : []; return list.find((u) => !isVideo(u)) || m?.poster || ''; };
