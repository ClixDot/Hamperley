import { useEffect, useRef } from 'react';
import { useSite } from './SiteContext.jsx';
import { Close } from './Icons.jsx';

const LEGAL = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      [null, 'We only ask for the details we need to prepare and deliver your gift: your name, phone number, delivery location, preferred date and any message you want on the card.'],
      ['How your order details travel', 'When you order, this website writes your details into a WhatsApp message on your own device. Nothing is stored on this website or sent anywhere until you press Send in WhatsApp yourself.'],
      ['How we use them', 'We use your details only to confirm, prepare and deliver your order and to reply to you. We never sell or share them for marketing.'],
      ['Questions', 'Message us on WhatsApp any time to ask about, update or delete the details you have shared with us.']
    ]
  },
  terms: {
    title: 'Terms of Service',
    body: [
      [null, 'Prices on this website are starting prices for each hamper size. Your final price, availability and delivery charges are confirmed by our team on WhatsApp before your order is accepted.'],
      ['Orders', 'Sending a WhatsApp message is an order request. Your order is confirmed only once we reply to confirm the details and the payment.'],
      ['Fresh flowers and seasonal items', 'Flowers and some items are seasonal. If something is unavailable we will suggest a close match of equal or greater value before we go ahead.'],
      ['Changes and cancellations', 'Message us as early as possible. Once a hamper has been prepared we may not be able to change or cancel it.']
    ]
  }
};

export default function LegalDialog() {
  const { legal, setLegal } = useSite();
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (legal && !d.open) d.showModal?.();
    if (!legal && d.open) d.close();
  }, [legal]);

  const L = LEGAL[legal];
  return (
    <dialog className="dialog" ref={ref} onClose={() => setLegal(null)} aria-labelledby="legal-title">
      {L && (
        <div className="dialog__inner">
          <div className="dialog__head">
            <h2 id="legal-title">{L.title}</h2>
            <button className="icon-btn" type="button" aria-label="Close" onClick={() => setLegal(null)}><Close /></button>
          </div>
          <div className="legal-body">
            {L.body.map(([h, p], i) => (
              <div key={i}>{h && <h3>{h}</h3>}<p>{p}</p></div>
            ))}
          </div>
        </div>
      )}
    </dialog>
  );
}
