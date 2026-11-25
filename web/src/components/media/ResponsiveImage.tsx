import type { JSX } from 'react';

export interface ResponsiveImageProps {
  basePath: string; // '/media/premises/laundry' -> laundry-480.avif osv.
  widths: readonly number[]; // [480, 800, 1200]
  alt: string; // obligatorisk; '' bara för rent dekorativa bilder
  sizes: string;
  width: number; // inneboende mått, mot CLS
  height: number;
  className?: string;
}

function srcSet(
  basePath: string,
  widths: readonly number[],
  ext: string,
): string {
  return widths.map((w) => `${basePath}-${w}.${ext} ${w}w`).join(', ');
}

export function ResponsiveImage({
  basePath,
  widths,
  alt,
  sizes,
  width,
  height,
  className,
}: ResponsiveImageProps): JSX.Element {
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={srcSet(basePath, widths, 'avif')}
        sizes={sizes}
      />
      <source
        type="image/webp"
        srcSet={srcSet(basePath, widths, 'webp')}
        sizes={sizes}
      />
      <img
        src={`${basePath}-800.jpg`}
        srcSet={srcSet(basePath, widths, 'jpg')}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={className}
      />
    </picture>
  );
}
