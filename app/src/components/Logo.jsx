import { cdn } from '../content/shared.js';
import { LOGO } from '../data/logo.js';
import { CONFIG } from '../data/config.js';

/** The Hamperley wordmark, vector paths taken from the client's logo file. Colour follows `currentColor`. */
export default function Logo({ className, decorative = false }) {
  if (CONFIG.logo) return <img className={`logo-img ${className || ''}`} src={cdn(CONFIG.logo, 600)} alt={decorative ? '' : CONFIG.brand} />;
  return (
    <svg
      className={className}
      viewBox={LOGO.viewBox}
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : CONFIG.brand}
      dangerouslySetInnerHTML={{ __html: `<g class="logo-letters">${LOGO.letters}</g>${LOGO.heart}` }}
    />
  );
}
