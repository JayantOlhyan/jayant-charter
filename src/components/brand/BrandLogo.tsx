import { cn } from "@/lib/utils";

export type BrandLogoVariant = "horizontal" | "primary" | "monogram" | "icon";
export type BrandLogoTone = "on-light" | "on-dark" | "white" | "black";

interface BrandAssetSpec {
  src: string;
  width: number;
  height: number;
}

const BRAND_ASSET_MAP: Record<
  BrandLogoVariant,
  Record<BrandLogoTone, BrandAssetSpec>
> = {
  horizontal: {
    "on-light": {
      src: "/brand/website-horizontal.png",
      width: 1513,
      height: 160,
    },
    "on-dark": {
      src: "/brand/website-horizontal-dark.png",
      width: 1513,
      height: 160,
    },
    white: {
      src: "/brand/website-horizontal-dark.png",
      width: 1513,
      height: 160,
    },
    black: {
      src: "/brand/website-horizontal.png",
      width: 1513,
      height: 160,
    },
  },
  primary: {
    "on-light": {
      src: "/brand/primary-transparent.png",
      width: 1118,
      height: 512,
    },
    "on-dark": {
      src: "/brand/primary-dark.png",
      width: 1118,
      height: 512,
    },
    white: {
      src: "/brand/primary-white.png",
      width: 1118,
      height: 512,
    },
    black: {
      src: "/brand/primary-black.png",
      width: 1118,
      height: 512,
    },
  },
  monogram: {
    "on-light": {
      src: "/brand/monogram-transparent.png",
      width: 607,
      height: 306,
    },
    "on-dark": {
      src: "/brand/monogram-dark.png",
      width: 607,
      height: 306,
    },
    white: {
      src: "/brand/monogram-white.png",
      width: 607,
      height: 306,
    },
    black: {
      src: "/brand/monogram-transparent.png",
      width: 607,
      height: 306,
    },
  },
  icon: {
    "on-light": { src: "/brand/icon-512.png", width: 512, height: 512 },
    "on-dark": { src: "/brand/icon-512.png", width: 512, height: 512 },
    white: { src: "/brand/icon-512.png", width: 512, height: 512 },
    black: { src: "/brand/icon-512.png", width: 512, height: 512 },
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
  );
}
