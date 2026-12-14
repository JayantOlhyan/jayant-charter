"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import type { FleetAircraftRecord, MediaAsset } from "@/content/schemas";
import { MediaPicture } from "@/components/media/MediaPicture";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getClientGalleryItems,
  getVerifiedExteriorHeroPhoto,
} from "@/lib/aircraft-catalogue";
import { cn } from "@/lib/utils";

const AircraftStudioViewer = dynamic(
  () =>
    import("@/features/aircraft/AircraftStudioViewer").then(
      (m) => m.AircraftStudioViewer
    ),
  { ssr: false }
);

interface AircraftMediaGalleryProps {
  aircraft: FleetAircraftRecord;
  enableLive3D?: boolean;
}

const ROLE_LABELS: Record<FleetAircraftRecord["gallery"][number]["role"], string> = {
  exterior: "Exterior",
  cabin: "Cabin",
  flight: "In flight",
  cockpit: "Flight deck",
  detail: "Detail",
};

export function AircraftMediaGallery({
  aircraft,
  enableLive3D = true,
}: AircraftMediaGalleryProps) {
  const photos = useMemo(() => getClientGalleryItems(aircraft), [aircraft]);
  const hasVerifiedExterior = Boolean(getVerifiedExteriorHeroPhoto(aircraft));
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const has3D =
    enableLive3D &&
    aircraft.model3d.enabled &&
    Boolean(aircraft.model3d.desktopGlbUrl);

  const [viewMode, setViewMode] = useState<"3d" | "photos">(
    has3D ? "3d" : "photos"
  );

  // Build synthetic AircraftRecord + MediaAsset map if CMS enabled 3D mode for this fleet item
  const viewerBridge = useMemo(() => {
    if (!has3D) return null;
    const posterPath =
      aircraft.model3d.posterUrl || photos[0]?.url || "/media/v1/hawker-4000-hero.webp";
    const posterAsset: MediaAsset = {
      id: `${aircraft.slug}-3d-poster`,
      type: "render",
      path:
        posterPath.startsWith("/media/") || posterPath.startsWith("/api/fleet-media/")
          ? posterPath
          : "/media/v1/hawker-4000-hero.webp",
      width: 1400,
      height: 900,
      alt: `${aircraft.displayTitle} 3D exterior preview`,
      caption: aircraft.model3d.notes || `Interactive 3D view of ${aircraft.displayTitle}`,
      illustrative: true,
      license: "CMS 3D Model",
      source: "Fleet CMS",
      permissionStatus: "internal-render",
    };

    const mobileUrl = aircraft.model3d.mobileGlbUrl || aircraft.model3d.desktopGlbUrl;
    const aircraft3dRecord = {
      id: aircraft.id,
      slug: aircraft.slug,
      manufacturer: aircraft.manufacturer,
      model: aircraft.model,
      variant: aircraft.classification,
      displayTitle: aircraft.displayTitle,
      category: aircraft.classification,
      presentation: "illustrative-aircraft-example" as const,
      summary: aircraft.summary,
      overview: aircraft.overview,
      tripConsiderations: aircraft.operatorDisclosure.confirmBeforeQuoting,
      posterId: posterAsset.id,
      environmentUrl: aircraft.model3d.environmentUrl || "/models/v1/studio-env.hdr",
      configurations: [
        {
          id: "flight" as const,
          label: "Exterior 3D",
          description: "Interactive 3D studio exterior configuration.",
          desktopUrl: aircraft.model3d.desktopGlbUrl,
          mobileUrl,
          posterId: posterAsset.id,
          desktopBytes: 1500000,
          mobileBytes: 1200000,
          triangles: 150000,
          supportedPresets: ["hero", "side", "nose"],
          supportedHotspots: [],
        },
      ],
      cameraPresets: [
        { id: "hero", label: "Hero", orbit: "-36deg 76deg 76%", target: "auto auto auto", fieldOfView: "30deg" },
        { id: "side", label: "Profile", orbit: "0deg 83deg 74%", target: "auto auto auto", fieldOfView: "28deg" },
        { id: "nose", label: "Forward", orbit: "-33deg 78deg 9m", target: "auto auto auto", fieldOfView: "28deg" },
      ],
      hotspots: [],
      detailMediaIds: [posterAsset.id],
      specifications: [],
      disclaimer: "Illustrative aircraft model.",
      identityNote: aircraft.model3d.notes || aircraft.classification,
      licenseRefs: ["Google model-viewer 4.1.0 (Apache-2.0)"],
      relatedAircraftIds: [],
      featuredOrder: aircraft.featuredOrder,
      seo: aircraft.seo,
      status: aircraft.status,
    };

    return {
      aircraftList: [aircraft3dRecord],
      mediaById: { [posterAsset.id]: posterAsset },
      lightingModes: [
        {
          id: "twilight" as const,
          label: "Twilight hangar",
          exposure: 1.05,
          shadowIntensity: 0.7,
          shadowSoftness: 0.85,
          surface: "dark" as const,
        },
        {
          id: "daylight" as const,
          label: "Daylight apron",
          exposure: 1.15,
          shadowIntensity: 0.55,
          shadowSoftness: 0.9,
          surface: "light" as const,
        },
      ],
    };
  }, [aircraft, has3D, photos]);

  const currentPhoto = photos[activeIndex] ?? photos[0];
  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
  const goNext = () =>
    setActiveIndex((prev) => (prev + 1) % photos.length);

  return (
    <div className="@container space-y-3">
      {!hasVerifiedExterior && (
        <p className="m-0 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-4 py-2.5 text-[13px] text-[var(--jc-muted)]">
          Verified commercial-use exterior photography for {aircraft.displayTitle} is pending operator approval; inspect the dedicated 3D exterior stage above or review illustrative interior views below.
        </p>
      )}
      {has3D && viewerBridge && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Choose visual mode"
            className="inline-flex rounded-full border border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-elevated)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "3d"}
              onClick={() => setViewMode("3d")}
              className={cn(
                "min-h-10 rounded-full px-4 text-[13px] font-semibold transition-colors cursor-pointer",
                viewMode === "3d"
                  ? "bg-[var(--jc-ivory)] text-[var(--jc-teal)]"
                  : "text-[var(--jc-ivory-soft)] hover:text-[var(--jc-ivory)]"
              )}
            >
              Interactive 3D
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "photos"}
              onClick={() => setViewMode("photos")}
              className={cn(
                "min-h-10 rounded-full px-4 text-[13px] font-semibold transition-colors cursor-pointer",
                viewMode === "photos"
                  ? "bg-[var(--jc-ivory)] text-[var(--jc-teal)]"
                  : "text-[var(--jc-ivory-soft)] hover:text-[var(--jc-ivory)]"
              )}
            >
              Photos ({photos.length})
            </button>
          </div>
        </div>
      )}

      {viewMode === "3d" && viewerBridge ? (
        <div className="overflow-hidden rounded-[4px] border border-[var(--jc-line-dark)] bg-[var(--jc-teal-deep)]">
          <AircraftStudioViewer
            aircraftList={viewerBridge.aircraftList}
            mediaById={viewerBridge.mediaById}
            lightingModes={viewerBridge.lightingModes}
            initialAircraftId={aircraft.id}
            enableLive3D={true}
            mode="detail"
          />
        </div>
      ) : (
        currentPhoto && (
          <figure className="m-0 overflow-hidden rounded-[4px] border border-[var(--jc-line-dark)] bg-[var(--jc-teal-deep)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--jc-teal)]">
              <MediaPicture
                src={currentPhoto.url}
                sizes="(max-width: 767px) 96vw, (max-width: 1279px) 88vw, 760px"
                alt={currentPhoto.alt}
                width={currentPhoto.width ?? 1400}
                height={currentPhoto.height ?? 900}
                fetchPriority={activeIndex === 0 ? "high" : undefined}
                decoding="async"
                className="size-full object-cover"
              />

              {/* Subtle bottom gradient scrim for legible controls */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 0%, var(--jc-scrim-dark) 100%)",
                }}
              />

              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                <span className="rounded-full border border-[var(--jc-line-dark-strong)] bg-[var(--jc-panel-dark-strong)] px-3 py-1 text-[12px] font-medium text-[var(--jc-ivory)]">
                  {ROLE_LABELS[currentPhoto.role]}
                  {photos.length > 1 ? ` (${activeIndex + 1}/${photos.length})` : ""}
                </span>

                <div className="flex items-center gap-1.5">
                  {photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous aircraft photo"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--jc-line-dark-strong)] bg-[var(--jc-panel-dark-strong)] text-[var(--jc-ivory)] hover:border-[var(--jc-gold)] cursor-pointer"
                      >
                        <ChevronLeft aria-hidden="true" className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next aircraft photo"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--jc-line-dark-strong)] bg-[var(--jc-panel-dark-strong)] text-[var(--jc-ivory)] hover:border-[var(--jc-gold)] cursor-pointer"
                      >
                        <ChevronRight aria-hidden="true" className="size-4" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="Open full-screen photo view"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--jc-line-dark-strong)] bg-[var(--jc-panel-dark-strong)] text-[var(--jc-ivory)] hover:border-[var(--jc-gold)] cursor-pointer"
                  >
                    <Expand aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </div>
            </div>

            <figcaption className="border-t border-[var(--jc-line-dark)] bg-[var(--jc-teal)] px-4 py-3 text-[13px] leading-snug text-[var(--jc-ivory-soft)]">
              <span>{currentPhoto.caption}</span>
              {currentPhoto.referenceLabel && (
                <span className="mt-1 block text-[12px] text-[var(--jc-ivory-muted)]">
                  {currentPhoto.referenceLabel}
                </span>
              )}
              {(currentPhoto.credit || currentPhoto.sourceUrl) && (
                <span className="mt-1 block text-[12px] text-[var(--jc-ivory-muted)]">
                  {currentPhoto.credit ? `Photo credit: ${currentPhoto.credit}` : "Reference source"}
                  {currentPhoto.license ? ` (${currentPhoto.license})` : ""}
                  {currentPhoto.sourceUrl && (
                    <>
                      {" · "}
                      <a
                        href={currentPhoto.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[var(--jc-ivory)] underline underline-offset-2 hover:opacity-85"
                      >
                        Source
                      </a>
                    </>
                  )}
                </span>
              )}
            </figcaption>
          </figure>
        )
      )}

      {/* Horizontal swipe-friendly thumbnail strip */}
      {viewMode === "photos" && photos.length > 1 && (
        <div
          role="region"
          aria-label="Aircraft photo gallery thumbnails"
          tabIndex={0}
          className="jc-tablist-scroll gap-2.5 pb-1"
        >
          {photos.map((photo, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={`${photo.url}-${idx}`}
                type="button"
                aria-label={`View ${ROLE_LABELS[photo.role]} photo ${idx + 1}: ${photo.alt}`}
                aria-pressed={active}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "group relative aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-[4px] border transition-colors cursor-pointer @[520px]:w-36",
                  active
                    ? "border-[var(--jc-gold)] ring-2 ring-[var(--jc-gold)]"
                    : "border-[var(--jc-line-dark)] opacity-75 hover:opacity-100"
                )}
              >
                <MediaPicture
                  src={photo.url}
                  sizes="160px"
                  alt=""
                  width={photo.width ?? 720}
                  height={photo.height ?? 450}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Dialog */}
      {currentPhoto && (
        <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
          <DialogContent className="max-w-4xl border-[var(--jc-line-dark)] bg-[var(--jc-teal-deep)] p-4 text-[var(--jc-ivory)] sm:max-w-4xl sm:p-6">
            <DialogHeader>
              <DialogTitle className="font-serif text-[20px] text-[var(--jc-ivory)]">
                {aircraft.displayTitle} ({ROLE_LABELS[currentPhoto.role]})
              </DialogTitle>
              <DialogDescription className="text-[13.5px] text-[var(--jc-ivory-soft)]">
                {currentPhoto.caption}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-2 overflow-hidden rounded-[4px] border border-[var(--jc-line-dark)] bg-black/40">
              <MediaPicture
                src={currentPhoto.url}
                sizes="95vw"
                alt={currentPhoto.alt}
                width={currentPhoto.width ?? 1400}
                height={currentPhoto.height ?? 900}
                className="max-h-[70dvh] w-full object-contain"
              />
            </div>
            {currentPhoto.referenceLabel && (
              <p className="m-0 text-[12px] text-[var(--jc-ivory-muted)]">
                {currentPhoto.referenceLabel}
              </p>
            )}
            {(currentPhoto.credit || currentPhoto.sourceUrl) && (
              <p className="m-0 text-[12px] text-[var(--jc-ivory-muted)]">
                {currentPhoto.credit ? `Credit: ${currentPhoto.credit}` : "Reference source"}
                {currentPhoto.license ? ` (${currentPhoto.license})` : ""}
                {currentPhoto.sourceUrl && (
                  <>
                    {" · "}
                    <a
                      href={currentPhoto.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--jc-ivory)] underline underline-offset-2 hover:opacity-85"
                    >
                      Source
                    </a>
                  </>
                )}
              </p>
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
