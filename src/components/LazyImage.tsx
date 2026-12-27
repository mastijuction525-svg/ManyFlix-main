import React, { useState, useCallback, useEffect } from 'react';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  onError?: () => void;
  /** Optional responsive sources passed straight to <img> */
  srcSet?: string;
  sizes?: string;
  eager?: boolean;
}

export const LazyImage = React.memo(({
  src,
  alt,
  className = '',
  style,
  placeholder = '/placeholder.svg',
  onError,
  srcSet,
  sizes,
  eager = false,
}: LazyImageProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
  }, [src]);

  const handleLoad = useCallback(() => {
    setIsLoaded(true);
  }, []);

  const handleError = useCallback(() => {
    setHasError(true);
    onError?.();
  }, [onError]);

  return (
    <div className={`relative overflow-hidden ${className}`} style={style}>
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 bg-[#12161E]" aria-hidden="true">
          <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-white/[0.04] via-transparent to-white/[0.02]" />
        </div>
      )}
      <img
        src={hasError ? placeholder : src}
        srcSet={hasError ? undefined : srcSet}
        sizes={hasError ? undefined : sizes}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          isLoaded || hasError ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
});

LazyImage.displayName = 'LazyImage';
