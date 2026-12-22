import { Link } from 'react-router-dom';
import { waLink, helloWA } from '../lib/helpers.js';

/** Turns a link typed in the dashboard into a real address. Only safe kinds are allowed. */
export function resolveLink(to = '') {
  if (to.startsWith('whatsapp:')) return { href: to.slice(9).trim() ? waLink(to.slice(9)) : helloWA(), external: true };
  if (/^https?:\/\//i.test(to)) return { href: to, external: true };
  if (/^(tel|mailto):/i.test(to)) return { href: to };
  return { to: /^\/(?!\/)/.test(to) ? to : '/' };
}

export default function SmartLink({ to, children, ...rest }) {
  const l = resolveLink(to);
  if (l.to) return <Link to={l.to} {...rest}>{children}</Link>;
  return <a href={l.href} {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>{children}</a>;
}
