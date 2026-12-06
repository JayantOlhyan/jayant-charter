import { cn } from "@/lib/utils";

export type BrandLogoVariant = "horizontal" | "primary" | "monogram";
export type BrandLogoTone = "on-light" | "on-dark";

interface BrandAssetSpec {
  src: string;
  avifSrc?: string;
  width: number;
  height: number;
}

const BRAND_ASSET_MAP: Record<
  BrandLogoVariant,
  Record<BrandLogoTone, BrandAssetSpec>
> = {
  horizontal: {
    "on-light": {
      src: "/brand/website-horizontal.webp",
      avifSrc: "/brand/website-horizontal.avif",
      width: 600,
      height: 63,
    },
    "on-dark": {
      src: "/brand/website-horizontal-dark.webp",
      avifSrc: "/brand/website-horizontal-dark.avif",
      width: 600,
      height: 63,
    },
  },
  primary: {
    "on-light": {
      src: "/brand/primary-transparent.webp",
      avifSrc: "/brand/primary-transparent.avif",
      width: 720,
      height: 330,
    },
    "on-dark": {
      src: "/brand/primary-dark.webp",
      avifSrc: "/brand/primary-dark.avif",
      width: 720,
      height: 330,
    },
  },
  monogram: {
    "on-light": {
      src: "/brand/monogram-transparent.webp",
      avifSrc: "/brand/monogram-transparent.avif",
      width: 280,
      height: 141,
    },
    "on-dark": {
      src: "/brand/monogram-dark.webp",
      avifSrc: "/brand/monogram-dark.avif",
      width: 280,
      height: 141,
    },
  },
};

export interface BrandLogoProps {
  variant: BrandLogoVariant;
  tone?: BrandLogoTone;
  priority?: boolean;
  highPriority?: boolean;
  decorative?: boolean;
  alt?: string;
  className?: string;
}

/**
 * Renders the official Jayant Charter logo, monogram, or icon asset with
 * explicit intrinsic dimensions to avoid layout shift across light/dark surfaces.
 */
export function BrandLogo({
  variant,
  tone = "on-dark",
  priority = false,
  highPriority = false,
  decorative = false,
  alt = "Jayant Charter",
  className,
}: BrandLogoProps) {
  const asset = BRAND_ASSET_MAP[variant][tone];

  return (
    <picture className="contents">
      {asset.avifSrc && <source type="image/avif" srcSet={asset.avifSrc} />}
      <img
        src={asset.src}
        alt={decorative ? "" : alt}
        aria-hidden={decorative ? true : undefined}
        width={asset.width}
        height={asset.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={highPriority ? "high" : undefined}
        draggable={false}
        className={cn("select-none object-contain", className)}
      />
    </picture>
  );
}
