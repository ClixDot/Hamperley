/* The live website inside the dashboard, at real desktop and phone widths. */
import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { PiArrowSquareOutDuotone, PiDesktopDuotone, PiDeviceMobileDuotone } from 'react-icons/pi';
import { useStudio } from './studio.jsx';

const WIDTH = { desktop: 1440, phone: 390 };

const Frame = forwardRef(function Frame({ device, path, onPick, fill }, ref) {
  const { content } = useStudio();
  const box = useRef(null);
  const frame = useRef(null);
  const [fit, setFit] = useState(null);
  const [ready, setReady] = useState(false);
  const live = useRef({ content, path });
  live.current = { content, path };
  const [src] = useState(() => `${path}${path.includes('?') ? '&' : '?'}preview`);
  const queue = useRef([]);

  const send = useCallback((m) => {
    if (!frame.current?.contentWindow) return;
    frame.current.contentWindow.postMessage(m, window.location.origin);
  }, []);
  useImperativeHandle(ref, () => ({ send: (m) => { if (ready) send(m); else queue.current.push(m); } }), [send, ready]);

  useLayoutEffect(() => {
    const measure = () => {
      const { width, height } = box.current.getBoundingClientRect();
      if (!width || !height) return;
      const w = WIDTH[device];
      const k = device === 'phone' && !fill ? Math.min(width / w, height / 760, 1) : width / w;
      setFit({ k, w, h: height / k });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(box.current);
    measure();
    return () => ro.disconnect();
  }, [device, fill]);

  useEffect(() => {
    const on = (e) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || e.data?.from !== 'hamperley-preview') return;
      if (e.data.type === 'ready') {
        setReady(true);
        send({ type: 'content', content: live.current.content });
        queue.current.splice(0).forEach(send);
      }
      if (e.data.type === 'pick') onPick?.(e.data.id);
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [send, onPick]);

  useEffect(() => { if (ready) send({ type: 'content', content }); }, [content, ready, send]);
  useEffect(() => { if (ready) send({ type: 'go', path }); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`st-device st-device--${device}`}>
      <div className="st-device__screen" ref={box}>
        {fit && (
          <div className="st-device__fit" style={{ width: fit.w * fit.k }}>
            <iframe ref={frame} src={src} title={`${device === 'phone' ? 'Phone' : 'Desktop'} preview`} style={{ width: fit.w, height: fit.h, transform: `scale(${fit.k})` }} />
          </div>
        )}
        {!ready && <div className="st-device__wait"><span className="st-spin" /></div>}
      </div>
    </div>
  );
});

/** `ref.send(message)` talks to every visible screen. */
export const Preview = forwardRef(function Preview({ path, onPick, start = 'desktop' }, ref) {
  const small = () => window.matchMedia('(max-width: 820px)').matches;
  const [mode, setMode] = useState(() => { if (small()) return 'phone'; const m = localStorage.getItem('st-device') || start; return m === 'phone' ? 'phone' : 'desktop'; });
  const a = useRef(null);
  const b = useRef(null);
  useImperativeHandle(ref, () => ({ send: (m) => { a.current?.send(m); b.current?.send(m); } }), []);
  const pick = (m) => { setMode(m); localStorage.setItem('st-device', m); };
  return (
    <div className="st-preview">
      <div className="st-preview__bar">
        <div className="st-seg" role="group" aria-label="Preview size">
          {[['desktop', PiDesktopDuotone, 'Desktop'], ['phone', PiDeviceMobileDuotone, 'Phone']].map(([v, I, t]) => (
            <button key={v} className={mode === v ? 'is-on' : undefined} aria-pressed={mode === v} onClick={() => pick(v)}><I /> {t}</button>
          ))}
        </div>
        <a className="st-link" href={path} target="_blank" rel="noopener noreferrer">Open live page <PiArrowSquareOutDuotone /></a>
      </div>
      <div className={`st-preview__stage is-${mode}`}>
        {mode !== 'phone' && <Frame ref={a} device="desktop" path={path} onPick={onPick} />}
        {mode !== 'desktop' && <Frame ref={b} device="phone" path={path} onPick={onPick} />}
      </div>
    </div>
  );
});

export function MiniPhone({ path = '/' }) {
  return <Frame device="phone" path={path} fill />;
}
