import { useState } from 'react';
import { GiftArt } from './Icons.jsx';

/** An image that falls back to an illustration when the file is missing or fails to load. */
export default function Media({ src, alt = '', label = '', eager = false, className, style, ...rest }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <GiftArt label={label} />;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
