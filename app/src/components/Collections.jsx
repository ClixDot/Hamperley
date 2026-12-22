import Logo from './Logo.jsx';
import { Arrow } from './Icons.jsx';
import Media from './Media.jsx';
import SmartLink from './SmartLink.jsx';

const has = (m) => m && (m.src || m.mobile || m.phone);


/** Bento-style collections: big hamper card, two quick tiles, and an animated "coming soon" craft card. */
export default function Collections({ data: { title, accent, one, two } }) {
  return (
    <section className="section coll2" aria-labelledby="coll-title">
      <div className="wrap">
        <div className="section-head">
          <div>
            {/* Small-phone ornament: line · bow · line */}
            <span className="coll2__orn" aria-hidden="true">
              <svg viewBox="0 0 40 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 12c-3-5-11-8-12-3-1 4 7 5 12 3zM20 12c3-5 11-8 12-3 1 4-7 5-12 3z" />
                <path d="M18.5 13 15 21M21.5 13 25 21" /><circle cx="20" cy="12" r="1.8" fill="currentColor" />
              </svg>
            </span>
            <h2 className="h2" id="coll-title" data-split>{title} <em>{accent}</em></h2>
          </div>
        </div>

        <div className="bento">
          {/* Big hamper card */}
          <article className={`bento__card bento__main ${has(one.media) ? 'bento--photo' : 'giftcard'}`} data-reveal>
            {has(one.media) ? <Media className="bento__photo" media={one.media} /> : (<>
            <span className="giftcard__slot" aria-hidden="true" />
            <span className="giftcard__ribbon giftcard__ribbon--v" aria-hidden="true" />
            <span className="giftcard__ribbon giftcard__ribbon--h" aria-hidden="true" />
            <svg className="giftcard__bow" viewBox="0 0 220 160" aria-hidden="true">
              <defs>
                <linearGradient id="satin" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="#f6cfc8" /><stop offset=".45" stopColor="#d99a93" /><stop offset="1" stopColor="#a8655f" />
                </linearGradient>
              </defs>
              <path d="M110 70 C 70 20, 10 20, 18 60 C 24 92, 80 88, 110 74 Z" fill="url(#satin)" />
              <path d="M110 70 C 150 20, 210 20, 202 60 C 196 92, 140 88, 110 74 Z" fill="url(#satin)" />
              <path d="M100 80 L 70 150 L 88 142 L 96 158 L 108 84 Z" fill="url(#satin)" opacity=".92" />
              <path d="M120 80 L 150 150 L 132 142 L 124 158 L 112 84 Z" fill="url(#satin)" opacity=".92" />
              <path d="M40 52 C 60 46, 88 58, 104 68" stroke="#fff" strokeOpacity=".45" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M180 52 C 160 46, 132 58, 116 68" stroke="#fff" strokeOpacity=".35" strokeWidth="2" fill="none" strokeLinecap="round" />
              <rect x="96" y="60" width="28" height="26" rx="9" fill="#c4857e" />
              <rect x="100" y="64" width="10" height="18" rx="5" fill="#f6cfc8" opacity=".55" />
            </svg>
            <span className="giftcard__logo" aria-hidden="true"><Logo decorative /></span>
            </>)}
            <div className="bento__main-body">
              <span className="bento__num">{one.label}</span>
              <h3 style={{ whiteSpace: 'pre-line' }}>{one.title}</h3>
              <p>{one.text}</p>
              {one.button && <SmartLink className="pill" to={one.link} data-magnetic>{one.button} <span className="pill__ico"><Arrow /></span></SmartLink>}
            </div>
          </article>

          {/* Coming soon: craft materials */}
          <article className={`bento__card bento__soon${has(two.media) ? ' bento--photo' : ''}`} data-reveal data-delay=".15" aria-labelledby="craft-title">
            {has(two.media) ? <Media className="bento__photo" media={two.media} /> : (<>
            <div className="soon-art" aria-hidden="true">
              <svg viewBox="0 0 400 360" fill="none">
                <path className="soon-art__ribbon" d="M-10 250 C 60 170, 120 320, 200 240 S 330 120, 410 190" stroke="#c4857e" strokeWidth="9" strokeLinecap="round" />
                <g className="soon-art__spool">
                  <circle cx="110" cy="120" r="64" fill="#efd5cf" />
                  <circle cx="110" cy="120" r="46" stroke="#c4857e" strokeDasharray="3 7" />
                  <circle cx="110" cy="120" r="20" fill="#f6ece2" stroke="#a8655f" strokeWidth="2" />
                </g>
                <g className="soon-art__spool soon-art__spool--b">
                  <circle cx="300" cy="96" r="38" fill="#dba9a3" />
                  <circle cx="300" cy="96" r="13" fill="#f6ece2" stroke="#a8655f" strokeWidth="2" />
                </g>
                <g className="soon-art__tag">
                  <rect x="250" y="200" width="78" height="46" rx="8" fill="#fffdfb" stroke="#c4857e" strokeWidth="1.5" />
                  <circle cx="265" cy="223" r="5" stroke="#c4857e" strokeWidth="1.5" />
                  <path d="M282 218h32M282 229h22" stroke="#dba9a3" strokeWidth="2" strokeLinecap="round" />
                </g>
                <g className="soon-art__scissors" stroke="#3a241d" strokeWidth="2.4" strokeLinecap="round">
                  <g className="soon-art__blade-a"><circle cx="170" cy="318" r="11" /><path d="M176 309 L 222 246" /></g>
                  <g className="soon-art__blade-b"><circle cx="200" cy="318" r="11" /><path d="M194 309 L 150 250" /></g>
                </g>
                <circle className="soon-art__spark" cx="58" cy="292" r="3" fill="#c4857e" />
                <circle className="soon-art__spark soon-art__spark--b" cx="352" cy="300" r="2.5" fill="#a8655f" />
                <circle className="soon-art__spark soon-art__spark--c" cx="210" cy="40" r="2" fill="#c4857e" />
              </svg>
            </div>

            {/* Small-phone illustration: ribbon spool, scissors, tag, heart */}
            <div className="soon-mini" aria-hidden="true">
              <svg viewBox="0 0 160 130" fill="none">
                <defs>
                  <linearGradient id="spoolSide" x1="0" x2="1"><stop offset="0" stopColor="#d98c95" /><stop offset=".5" stopColor="#f2b9bf" /><stop offset="1" stopColor="#cf7b86" /></linearGradient>
                  <linearGradient id="spoolTop" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#f7c9cd" /><stop offset="1" stopColor="#e79aa3" /></linearGradient>
                  <linearGradient id="gold" x1="0" x2="1"><stop offset="0" stopColor="#b8895b" /><stop offset=".5" stopColor="#f1d7ae" /><stop offset="1" stopColor="#c69a68" /></linearGradient>
                </defs>
                <path className="soon-mini__curl" d="M58 74c-22 6-40 22-44 40 12-12 28-16 42-10" stroke="#e79aa3" strokeWidth="5" strokeLinecap="round" />
                <g className="soon-mini__spool">
                  <path d="M44 30v30c0 9 16 16 34 16s34-7 34-16V30" fill="url(#spoolSide)" />
                  <ellipse cx="78" cy="30" rx="34" ry="16" fill="url(#spoolTop)" />
                  <ellipse cx="78" cy="30" rx="24" ry="11" stroke="#fff" strokeOpacity=".5" />
                  <ellipse cx="78" cy="30" rx="9" ry="4.5" fill="#b75f6b" />
                </g>
                <g className="soon-mini__tag">
                  <path d="M118 66l26 10-8 22-26-10z" fill="#fffdfb" stroke="#e2b6b8" strokeWidth="1.2" />
                  <circle cx="121" cy="72" r="2.2" stroke="#c4857e" strokeWidth="1.2" />
                  <path d="M131 86c-3-2-5-4-4-6.4 1-2 3.4-1.6 4.4.2 1.4-1.4 3.8-1 4 1.2.2 2.4-2.4 4-4.4 5z" fill="none" stroke="#c4857e" strokeWidth="1.3" />
                  <path d="M118 66c-6-6-10-14-6-20" stroke="#e2b6b8" strokeWidth="1" />
                </g>
                <g className="soon-mini__scissors" stroke="url(#gold)" strokeWidth="2.6" strokeLinecap="round">
                  <circle cx="80" cy="118" r="6" /><circle cx="96" cy="118" r="6" />
                  <path d="M83 113l14-26M93 113L79 87" />
                </g>
                <path className="soon-mini__heart" d="M146 20c-4-2.6-7-5.4-6-8.6 1-2.6 4.4-2.6 6-.4 1.6-2.2 5-2.2 6 .4 1 3.2-2 6-6 8.6z" fill="#d9707e" />
              </svg>
            </div>

            </>)}
            <div className="bento__soon-body">
              <span className="bento__num">{two.label}</span>
              <h3 id="craft-title">{two.title} <em>{two.accent}</em></h3>
              {two.status && <p className="soon-shimmer">{two.status}</p>}
              {two.button && <SmartLink className="pill pill--dark" to={two.link}>{two.button} <span className="pill__ico"><Arrow /></span></SmartLink>}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
