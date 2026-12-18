import { useEffect, useState, type CSSProperties } from 'react';
import { cachedRender, liveRender, liveThumb } from './figma';

/**
 * An asset from a live Figma library. `thumb` shows Figma's own thumbnail (no extra API call, good for grids);
 * `full` renders the node at 2x through the Figma API (for real use inside components).
 */
export function LiveImage({ assetRef, quality = 'full', brand, className, style, width, height }: { assetRef: string; quality?: 'thumb' | 'full'; brand?: string; className?: string; style?: CSSProperties; width?: number | string; height?: number | string }) {
  const [src, setSrc] = useState(() => (quality === 'thumb' ? liveThumb(assetRef, brand) : cachedRender(assetRef, brand)));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    if (quality === 'thumb') setSrc(liveThumb(assetRef, brand));
    else {
      const hit = cachedRender(assetRef, brand);
      if (hit) setSrc(hit);
      else liveRender(assetRef, brand).then((u) => alive && (u ? setSrc(u) : setFailed(true)));
    }
    return () => {
      alive = false;
    };
  }, [assetRef, quality, brand]);

  // A thumbnail can be missing or expired: fall back to a fresh render once.
  const onError = () => {
    if (quality === 'thumb' && !failed) {
      setFailed(true);
      liveRender(assetRef, brand).then((u) => u && setSrc(u));
    } else setFailed(true);
  };

  if (!src) return <span className={`live-img live-img--wait ${className ?? ''}`} style={{ width, height, ...style }} aria-hidden />;
  return <img src={src} alt="" className={`live-img ${className ?? ''}`} style={style} width={width} height={height} loading="lazy" decoding="async" onError={onError} />;
}
