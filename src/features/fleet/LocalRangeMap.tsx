"use client";

import { useMemo, useState } from "react";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json";
import { MapPin, Navigation } from "lucide-react";
import type { PublicCatalogueAircraft } from "@/lib/aircraft-catalogue";
import {
  CHARTER_AIRPORTS,
  calculateGreatCircleKm,
  findCharterAirport,
  formatDurationFromHours,
  type CharterAirport,
} from "@/lib/route-calculator";
import { cn } from "@/lib/utils";

interface LocalRangeMapProps {
  aircraft: PublicCatalogueAircraft;
  plannedOrigin?: string;
  plannedDestination?: string;
  onSelectHubRoute?: (route: { from: string; to: string }) => void;
}

const HUB_LOOKUP: Record<string, CharterAirport> = {
  VIDP: CHARTER_AIRPORTS.find((a) => a.icao === "VIDP")!,
  VABB: CHARTER_AIRPORTS.find((a) => a.icao === "VABB")!,
  VOBL: CHARTER_AIRPORTS.find((a) => a.icao === "VOBL")!,
  VOHS: CHARTER_AIRPORTS.find((a) => a.icao === "VOHS")!,
};

function equirectangularProject(
  lat: number,
  lng: number,
  centerLat: number,
  centerLng: number,
  scale: number,
  width: number,
  height: number
): [number, number] {
  const cosLat = Math.max(0.35, Math.cos((centerLat * Math.PI) / 180));
  const x = width / 2 + (lng - centerLng) * cosLat * scale;
  const y = height / 2 - (lat - centerLat) * scale;
  return [x, y];
}

function buildDestinationPoint(
  latDeg: number,
  lngDeg: number,
  bearingRad: number,
  distanceKm: number
): [number, number] {
  const R = 6371;
  const angDist = distanceKm / R;
  const lat1 = (latDeg * Math.PI) / 180;
  const lng1 = (lngDeg * Math.PI) / 180;

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angDist) +
      Math.cos(lat1) * Math.sin(angDist) * Math.cos(bearingRad)
  );
  const lng2 =
    lng1 +
    Math.atan2(
      Math.sin(bearingRad) * Math.sin(angDist) * Math.cos(lat1),
      Math.cos(angDist) - Math.sin(lat1) * Math.sin(lat2)
    );

  return [(lat2 * 180) / Math.PI, (lng2 * 180) / Math.PI];
}

const COUNTRIES_GEO = (() => {
  const topo = worldAtlas as unknown as Topology<{
    countries: GeometryCollection;
  }>;
  return feature(topo, topo.objects.countries);
})();

export function LocalRangeMap({
  aircraft,
  plannedOrigin,
  plannedDestination,
  onSelectHubRoute,
}: LocalRangeMapProps) {
  const [selectedHubCode, setSelectedHubCode] = useState<string>(
    aircraft.hubRoutes[0]?.hubCode ?? "VIDP"
  );

  const activeHubGroup =
    aircraft.hubRoutes.find((h) => h.hubCode === selectedHubCode) ??
    aircraft.hubRoutes[0];

  const originAirport = useMemo(() => {
    const custom = plannedOrigin ? findCharterAirport(plannedOrigin) : undefined;
    if (custom) return custom;
    return HUB_LOOKUP[selectedHubCode] ?? HUB_LOOKUP.VIDP!;
  }, [plannedOrigin, selectedHubCode]);

  const [selectedDestIata, setSelectedDestIata] = useState<string>(
    activeHubGroup?.routes[0]?.iata ?? "BOM"
  );

  const destinationAirport = useMemo(() => {
    const custom = plannedDestination
      ? findCharterAirport(plannedDestination)
      : undefined;
    if (custom && custom.iata !== originAirport.iata) return custom;
    const bySelected = findCharterAirport(selectedDestIata);
    if (bySelected && bySelected.iata !== originAirport.iata) return bySelected;
    const fallbackRoute = activeHubGroup?.routes[0];
    return fallbackRoute
      ? findCharterAirport(fallbackRoute.iata) ?? null
      : null;
  }, [activeHubGroup, originAirport.iata, plannedDestination, selectedDestIata]);

  const maxRangeKm = aircraft.performance.maxRangeKm ?? null;
  const width = 640;
  const height = 340;

  // Dynamic zoom so range ring & route fit legibly
  const scale = useMemo(() => {
    if (!maxRangeKm) return 4.2;
    if (maxRangeKm <= 1200) return 11.5;
    if (maxRangeKm <= 3500) return 5.8;
    if (maxRangeKm <= 7500) return 3.2;
    return 2.1;
  }, [maxRangeKm]);

  const worldPaths = useMemo(() => {
    const paths: string[] = [];
    for (const feat of COUNTRIES_GEO.features) {
      const geom = feat.geometry;
      if (!geom) continue;
      const rings: number[][][] =
        geom.type === "Polygon"
          ? [geom.coordinates[0]!]
          : geom.type === "MultiPolygon"
            ? geom.coordinates.map((poly) => poly[0]!)
            : [];
      for (const ring of rings) {
        let d = "";
        let prevX: number | null = null;
        for (let i = 0; i < ring.length; i += 1) {
          const pt = ring[i]!;
          const [x, y] = equirectangularProject(
            pt[1]!,
            pt[0]!,
            originAirport.lat,
            originAirport.lng,
            scale,
            width,
            height
          );
          if (x < -180 || x > width + 180 || y < -160 || y > height + 160) {
            prevX = null;
            continue;
          }
          if (prevX !== null && Math.abs(x - prevX) > 200) {
            prevX = x;
            d += `M${x.toFixed(1)},${y.toFixed(1)}`;
          } else {
            d += `${prevX === null ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
            prevX = x;
          }
        }
        if (d) paths.push(`${d}Z`);
      }
    }
    return paths;
  }, [originAirport.lat, originAirport.lng, scale]);

  const rangePolygonPath = useMemo(() => {
    if (!maxRangeKm) return "";
    const cappedKm = Math.min(maxRangeKm, 9800);
    const pts: string[] = [];
    const steps = 64;
    for (let i = 0; i <= steps; i += 1) {
      const bearing = (i / steps) * Math.PI * 2;
      const [lat, lng] = buildDestinationPoint(
        originAirport.lat,
        originAirport.lng,
        bearing,
        cappedKm
      );
      const [x, y] = equirectangularProject(
        lat,
        lng,
        originAirport.lat,
        originAirport.lng,
        scale,
        width,
        height
      );
      pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return `${pts.join(" ")}Z`;
  }, [maxRangeKm, originAirport.lat, originAirport.lng, scale]);

  const originPt = equirectangularProject(
    originAirport.lat,
    originAirport.lng,
    originAirport.lat,
    originAirport.lng,
    scale,
    width,
    height
  );

  const destPt = destinationAirport
    ? equirectangularProject(
        destinationAirport.lat,
        destinationAirport.lng,
        originAirport.lat,
        originAirport.lng,
        scale,
        width,
        height
      )
    : null;

  const sectorKm = destinationAirport
    ? calculateGreatCircleKm(
        originAirport.lat,
        originAirport.lng,
        destinationAirport.lat,
        destinationAirport.lng
      )
    : null;
  const sectorNm = sectorKm !== null ? Math.round(sectorKm * 0.539957) : null;
  const estFlightTime =
    sectorKm !== null && aircraft.performance.cruiseSpeedKmh
      ? formatDurationFromHours(
          sectorKm / aircraft.performance.cruiseSpeedKmh +
            (aircraft.isHelicopter ? 10 / 60 : 18 / 60)
        )
      : null;

  const arcPath =
    destPt !== null
      ? `M${originPt[0].toFixed(1)},${originPt[1].toFixed(1)} Q${((originPt[0] + destPt[0]) / 2).toFixed(1)},${(Math.min(originPt[1], destPt[1]) - Math.max(24, Math.hypot(destPt[0] - originPt[0], destPt[1] - originPt[1]) * 0.18)).toFixed(1)} ${destPt[0].toFixed(1)},${destPt[1].toFixed(1)}`
      : "";

  return (
    <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-studio-navy)]">
          <Navigation aria-hidden="true" className="size-4 text-[var(--jc-studio-champagne)]" />
          <span>Indicative range on local map</span>
        </div>

        <div
          role="tablist"
          aria-label="Map departure hub"
          className="jc-tablist-scroll gap-1 rounded-full border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-1"
        >
          {aircraft.hubRoutes.map((hub) => {
            const active = hub.hubCode === selectedHubCode;
            return (
              <button
                key={hub.hubCode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedHubCode(hub.hubCode);
                  if (hub.routes[0]) setSelectedDestIata(hub.routes[0].iata);
                }}
                className={cn(
                  "min-h-9 rounded-full px-3 text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors",
                  active
                    ? "bg-[var(--jc-studio-navy)] text-[var(--jc-ivory)]"
                    : "text-[var(--jc-ink)] hover:bg-[var(--jc-paper)]"
                )}
              >
                {hub.hubCity}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)]">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Indicative range map centered on ${originAirport.city} for ${aircraft.displayTitle}`}
          className="h-auto w-full block"
        >
          <rect x="0" y="0" width={width} height={height} fill="#f7f2e8" />
          <g fill="#e6ddd0" stroke="#cfc4b4" strokeWidth="0.6">
            {worldPaths.map((d, idx) => (
              <path key={idx} d={d} />
            ))}
          </g>

          {rangePolygonPath && (
            <path
              d={rangePolygonPath}
              fill="rgba(178, 149, 100, 0.14)"
              stroke="#b29564"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
          )}

          {arcPath && (
            <path
              d={arcPath}
              fill="none"
              stroke="#101c2c"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}

          {/* Origin marker */}
          <g transform={`translate(${originPt[0]}, ${originPt[1]})`}>
            <circle r="5.5" fill="#101c2c" stroke="#fff8ed" strokeWidth="2" />
            <text
              x="9"
              y="4"
              fontSize="11"
              fontWeight="600"
              fill="#101c2c"
            >
              {originAirport.iata}
            </text>
          </g>

          {/* Destination marker */}
          {destPt && destinationAirport && (
            <g transform={`translate(${destPt[0]}, ${destPt[1]})`}>
              <circle r="5" fill="#b29564" stroke="#101c2c" strokeWidth="1.5" />
              <text
                x="9"
                y="4"
                fontSize="11"
                fontWeight="600"
                fill="#101c2c"
              >
                {destinationAirport.iata}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Quick sector pills from selected hub */}
      {activeHubGroup && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {activeHubGroup.routes.slice(0, 4).map((r) => {
            const isSel = destinationAirport?.iata === r.iata;
            return (
              <button
                key={`${activeHubGroup.hubCode}-${r.iata}`}
                type="button"
                onClick={() => {
                  setSelectedDestIata(r.iata);
                  onSelectHubRoute?.({
                    from: `${originAirport.city} (${originAirport.iata})`,
                    to: `${r.destination} (${r.iata})`,
                  });
                }}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1 rounded-full border px-3 text-[12px] font-medium cursor-pointer transition-colors",
                  isSel
                    ? "border-[var(--jc-studio-navy)] bg-[var(--jc-studio-navy)] text-[var(--jc-ivory)]"
                    : "border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)] hover:border-[var(--jc-studio-navy)]"
                )}
              >
                <MapPin aria-hidden="true" className="size-3" />
                <span>{r.destination}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--jc-line-light)] pt-3 text-[12.5px] text-[var(--jc-muted)] tabular-nums">
        <span>
          {destinationAirport && sectorKm !== null
            ? `${originAirport.city} (${originAirport.iata}) to ${destinationAirport.city} (${destinationAirport.iata}): ${sectorKm.toLocaleString("en-IN")} km (${sectorNm} nm)${estFlightTime ? ` · ~${estFlightTime}` : ""}`
            : `Reference max range: ${aircraft.performance.rangeLabelMetric}`}
        </span>
        <span className="text-[11.5px]">
          Indicative great-circle reach; actual range varies with payload, winds, and reserves.
        </span>
      </div>
    </div>
  );
}
