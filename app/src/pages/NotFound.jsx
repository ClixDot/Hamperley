import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GiftArt } from '../components/Icons.jsx';
import { CONFIG } from '../data/config.js';
import { setMeta } from '../lib/helpers.js';

export default function NotFound() {
  useEffect(() => setMeta(`Page not found | ${CONFIG.brand}`), []);
  return (
    <section className="pdp wrap">
      <div className="empty" style={{ marginTop: '2rem' }}>
        <div className="art"><GiftArt /></div>
        <h1 style={{ fontSize: 'clamp(1.8rem,3vw,2.5rem)', marginBottom: '.8rem' }}>This page wandered off</h1>
        <p>The link may be old or mistyped. Let’s get you back to the gifts.</p>
        <div className="actions">
          <Link className="btn" to="/">Go home</Link>
          <Link className="btn btn--ghost" to="/shop">Browse hampers</Link>
        </div>
      </div>
    </section>
  );
}
