import type { ImgHTMLAttributes } from "react";

const AVIF_MEDIA_SIZES: Record<string, { smWidth: number; fullWidth: number }> = {
  "jesko-cabin-window-photo": { smWidth: 800, fullWidth: 1376 },
  "jesko-window-shade-photo": { smWidth: 360, fullWidth: 440 },
  "jesko-sky-daylight": { smWidth: 800, fullWidth: 1376 },
  "jesko-clouds-marquee": { smWidth: 800, fullWidth: 1376 },
  "hawker-blueprint-planform": { smWidth: 560, fullWidth: 896 },
  "hawker-4000-hero": { smWidth: 800, fullWidth: 1866 },
  "falcon-2000-hero": { smWidth: 800, fullWidth: 1237 },
  "hawker-4000-parked": { smWidth: 700, fullWidth: 1025 },
  "hawker-4000-boarding": { smWidth: 700, fullWidth: 1025 },
  "hawker-4000-engine-detail": { smWidth: 700, fullWidth: 1400 },
  "hawker-4000-entry-detail": { smWidth: 700, fullWidth: 1400 },
  "hawker-4000-gear-detail": { smWidth: 700, fullWidth: 1400 },
  "falcon-2000-engine-detail": { smWidth: 700, fullWidth: 1400 },
  "group-charter-apron": { smWidth: 720, fullWidth: 1376 },
  "helicopter-arrival": { smWidth: 720, fullWidth: 1376 },
  "cabin-editorial": { smWidth: 720, fullWidth: 1200 },
};

export function getAvifSourceProps(
  webpPath: string,
  sizes = "(max-width: 767px) 100vw, 100vw"
): { srcSet: string; sizes: string } | null {
  const fleetMatch = webpPath.match(/^\/media\/v1\/fleet\/([a-z0-9-]+)\.webp$/);
  if (fleetMatch) {
    const base = `/media/v1/fleet/${fleetMatch[1]}`;
    return {
      srcSet: `${base}-sm.avif 720w, ${base}.avif 1400w`,
      sizes,
    };
  }
  const match = webpPath.match(/^\/media\/v1\/([a-z0-9-]+)\.webp$/);
  if (!match) return null;
  const spec = AVIF_MEDIA_SIZES[match[1]];
  if (!spec) return null;
  const base = `/media/v1/${match[1]}`;
  return {
    srcSet: `${base}-sm.avif ${spec.smWidth}w, ${base}.avif ${spec.fullWidth}w`,
    sizes,
  };
}

interface MediaPictureProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  sizes?: string;
  imgRef?: React.Ref<HTMLImageElement>;
}

/**
 * Renders a native <picture> with responsive AVIF sources and WebP fallback
 * while keeping exact intrinsic dimensions for zero CLS.
 */
export function MediaPicture({
  src,
  sizes = "(max-width: 767px) 100vw, 100vw",
  imgRef,
  alt = "",
  ...imgProps
}: MediaPictureProps) {
  const avif = getAvifSourceProps(src, sizes);
  return (
    <picture className="contents">
      {avif && <source type="image/avif" srcSet={avif.srcSet} sizes={avif.sizes} />}
      <img ref={imgRef} src={src} alt={alt} {...imgProps} />
    </picture>
  );
}
