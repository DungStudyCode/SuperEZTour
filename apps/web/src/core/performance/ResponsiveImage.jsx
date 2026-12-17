import React, { useLayoutEffect, useRef } from 'react';
import { getResponsiveImageProps, releaseResponsiveImageListeners } from './responsiveMedia.js';

/**
 * Shared ResponsiveImage component backed by `responsiveMedia.js`.
 * Automatically sets `srcSet`, `sizes`, explicit `width`/`height`,
 * `fetchPriority="high"` for LCP heroes, `loading="lazy" decoding="async"` below the fold,
 * and cleans up Chromium Blink `ViewportChangeListener` bindings on unmount.
 */
export default function ResponsiveImage({
  media,
  src,
  alt = '',
  preset = 'editorial',
  sizes = null,
  priority = false,
  width,
  height,
  className = '',
  style,
  ...rest
}) {
  const imgRef = useRef(null);

  useLayoutEffect(() => {
    const el = imgRef.current;
    return () => {
      releaseResponsiveImageListeners(el);
    };
  }, []);

  const imgProps = getResponsiveImageProps(media || src, {
    preset,
    sizes,
    priority,
    width,
    height,
  });

  return <img ref={imgRef} {...imgProps} alt={alt} className={className} style={style} {...rest} />;
}
