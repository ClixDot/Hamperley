import { useEffect, useRef } from 'react';
import { useSite } from './SiteContext.jsx';
import { Close } from './Icons.jsx';
import { getContent } from '../content/store.js';

export default function LegalDialog() {
  const { legal, setLegal } = useSite();
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (legal && !d.open) d.showModal?.();
    if (!legal && d.open) d.close();
  }, [legal]);

  const L = getContent().legal[legal];
  return (
    <dialog className="dialog" ref={ref} onClose={() => setLegal(null)} aria-labelledby="legal-title">
      {L && (
        <div className="dialog__inner">
          <div className="dialog__head">
            <h2 id="legal-title">{L.title}</h2>
            <button className="icon-btn" type="button" aria-label="Close" onClick={() => setLegal(null)}><Close /></button>
          </div>
          <div className="legal-body">
            {L.body.map(({ id, h, p }) => (
              <div key={id}>{h && <h3>{h}</h3>}<p>{p}</p></div>
            ))}
          </div>
        </div>
      )}
    </dialog>
  );
}
