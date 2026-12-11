import { FaWhatsapp, FaInstagram } from 'react-icons/fa6';
/* Line icons used across the site. All are decorative (aria-hidden); label the control that holds them. */
const base = { 'aria-hidden': true, focusable: 'false' };

export const Search = () => (
  <svg {...base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" strokeLinecap="round" /></svg>
);
export const Close = () => (
  <svg {...base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" /></svg>
);
export const Arrow = ({ size = 14 }) => (
  <svg {...base} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const ArrowLeft = ({ size = 16 }) => (
  <svg {...base} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const ArrowUpRight = ({ size = 16 }) => (
  <svg {...base} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
/* Official brand icons from react-icons (Font Awesome 6). */
export const WhatsApp = ({ size }) => <FaWhatsapp aria-hidden="true" focusable="false" {...(size ? { size } : {})} />;
export const Instagram = ({ size }) => <FaInstagram aria-hidden="true" focusable="false" {...(size ? { size } : {})} />;
export const Phone = () => (
  <svg {...base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" strokeLinejoin="round" /></svg>
);
export const Pin = () => (
  <svg {...base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
export const Star = () => (
  <svg {...base} viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" /></svg>
);
export const Heart = ({ filled }) => (
  <svg {...base} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" strokeLinejoin="round" /></svg>
);
export const Info = () => (
  <svg {...base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" strokeLinecap="round" /></svg>
);
export const Sliders = () => (
  <svg {...base} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" strokeLinecap="round" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
);

/* Illustrated fallback shown wherever a product photo is missing. */
export function GiftArt({ label }) {
  return (
    <div className="art-fallback" role="img" aria-label={label || 'Gift hamper illustration'}>
      <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="42" y="86" width="116" height="84" rx="8" fill="#fff" fillOpacity=".55" />
        <rect x="34" y="66" width="132" height="24" rx="6" fill="#fff" fillOpacity=".8" />
        <path d="M100 66v104" />
        <path d="M100 66c-10-22-44-30-44-10 0 12 26 12 44 10z" fill="#f5e3de" />
        <path d="M100 66c10-22 44-30 44-10 0 12-26 12-44 10z" fill="#f5e3de" />
        <path d="M100 66l-14 26M100 66l14 26" />
        <path d="M150 40c4-6 12-4 12 2 0 7-12 12-12 12s-12-5-12-12c0-6 8-8 12-2z" fill="#f5e3de" strokeWidth="1.6" />
        <circle cx="46" cy="42" r="2" fill="currentColor" /><circle cx="168" cy="96" r="1.6" fill="currentColor" /><circle cx="30" cy="120" r="1.6" fill="currentColor" />
      </svg>
      {label ? <span className="ph-label">{label}</span> : null}
    </div>
  );
}
