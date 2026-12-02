import { useEffect, useMemo, useState } from "react";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { displayFamily, hexToRgba, interFamily, normalizeAccent, palette } from "./theme";

export type MapMarker = {
  label: string;
  lat: number;
  lon: number;
  value?: string;
  detail?: string;
  iso?: string;
  highlight?: boolean;
};

type Geometry = {
  type: "Polygon" | "MultiPolygon";
  coordinates: number[][][] | number[][][][];
};

type Feature = {
  type: "Feature";
  properties: Record<string, unknown>;
  geometry: Geometry;
};

type GeoCollection = { type: "FeatureCollection"; features: Feature[] };

const GEO_URL = "data/geo/ne_110m_admin_0_countries.geojson";
const FULL = { x: 0, y: 0, w: 1000, h: 500 };

let geoPromise: Promise<GeoCollection> | null = null;
const loadGeo = (): Promise<GeoCollection> => {
  if (!geoPromise) {
    geoPromise = fetch(staticFile(GEO_URL)).then((response) => {
      if (!response.ok) throw new Error(`GeoJSON ${response.status}`);
      return response.json() as Promise<GeoCollection>;
    });
  }
  return geoPromise;
};

const project = (lon: number, lat: number): [number, number] => [
  ((lon + 180) / 360) * FULL.w,
  ((90 - lat) / 180) * FULL.h,
];

const ringPath = (ring: number[][]): string => {
  let path = "";
  for (let index = 0; index < ring.length; index += 1) {
    const point = ring[index];
    if (!point || point.length < 2) continue;
    const [x, y] = project(point[0], point[1]);
    path += `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return path ? `${path}Z` : "";
};

const featurePath = (feature: Feature): string => {
  const { geometry } = feature;
  if (!geometry) return "";
  if (geometry.type === "Polygon") {
    return (geometry.coordinates as number[][][])
      .map((ring) => ringPath(ring))
      .join(" ");
  }
  return (geometry.coordinates as number[][][][])
    .map((polygon) => polygon.map((ring) => ringPath(ring)).join(" "))
    .join(" ");
};

const isoOf = (feature: Feature): string => {
  const properties = feature.properties ?? {};
  for (const key of ["ISO_A3", "ADM0_A3", "ISO_A3_EH", "SOV_A3"]) {
    const value = properties[key];
    if (typeof value === "string" && value !== "-99") return value;
  }
  return "";
};

const targetViewBox = (markers: MapMarker[]) => {
  if (!markers.length) return FULL;
  const points = markers.map((marker) => project(marker.lon, marker.lat));
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const padX = Math.max(52, (maxX - minX) * 0.42);
  const padY = Math.max(34, (maxY - minY) * 0.55);
  let width = Math.max(190, maxX - minX + padX * 2);
  let height = Math.max(110, maxY - minY + padY * 2);
  if (width / height > 2) height = width / 2;
  else width = height * 2;
  width = Math.min(FULL.w, width);
  height = Math.min(FULL.h, height);
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  return {
    x: Math.max(0, Math.min(FULL.w - width, centerX - width / 2)),
    y: Math.max(0, Math.min(FULL.h - height, centerY - height / 2)),
    w: width,
    h: height,
  };
};

/**
 * Animated world map. Countries are drawn from Natural Earth 110m data at
 * runtime; markers pulse and the camera pushes from the world view to the
 * region that contains the markers.
 */
export const WorldMap: React.FC<{
  markers: MapMarker[];
  accent?: string;
  labels?: boolean;
  mapOpacity?: number;
}> = ({ markers, accent = palette.amber, labels = true, mapOpacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = normalizeAccent(accent);
  const [geo, setGeo] = useState<GeoCollection | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadGeo()
      .then((data) => mounted && setGeo(data))
      .catch(() => mounted && setFailed(true));
    return () => {
      mounted = false;
    };
  }, []);

  const paths = useMemo(() => {
    if (!geo) return [];
    return geo.features
      .map((feature) => ({
        path: featurePath(feature),
        iso: isoOf(feature),
      }))
      .filter((entry) => entry.path);
  }, [geo]);

  const target = useMemo(() => targetViewBox(markers), [markers]);
  const zoom = spring({
    frame,
    fps,
    delay: 8,
    durationInFrames: 46,
    config: { damping: 200 },
  });
  const viewBox = {
    x: interpolate(zoom, [0, 1], [FULL.x, target.x]),
    y: interpolate(zoom, [0, 1], [FULL.y, target.y]),
    w: interpolate(zoom, [0, 1], [FULL.w, target.w]),
    h: interpolate(zoom, [0, 1], [FULL.h, target.h]),
  };

  const highlightIsos = new Set(
    markers.map((marker) => marker.iso).filter((value): value is string => Boolean(value)),
  );
  const highlighted = new Set(
    markers.filter((marker) => marker.highlight !== false).map((marker) => marker.iso),
  );

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", opacity: mapOpacity }}>
      <svg
        viewBox={`${viewBox.x.toFixed(1)} ${viewBox.y.toFixed(1)} ${viewBox.w.toFixed(1)} ${viewBox.h.toFixed(1)}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        style={{ display: "block" }}
      >
        <defs>
          <radialGradient id="map-ocean" cx="50%" cy="42%" r="70%">
            <stop offset="0%" stopColor="#0d1620" />
            <stop offset="100%" stopColor="#06080d" />
          </radialGradient>
          <filter id="marker-glow" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x={0} y={0} width={FULL.w} height={FULL.h} fill="url(#map-ocean)" />

        {[0, 1, 2, 3, 4, 5].map((row) => (
          <line
            key={`lat-${row}`}
            x1={0}
            x2={FULL.w}
            y1={(row * FULL.h) / 6}
            y2={(row * FULL.h) / 6}
            stroke="rgba(255,255,255,0.045)"
            strokeWidth={0.6}
          />
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((column) => (
          <line
            key={`lon-${column}`}
            y1={0}
            y2={FULL.h}
            x1={(column * FULL.w) / 8}
            x2={(column * FULL.w) / 8}
            stroke="rgba(255,255,255,0.045)"
            strokeWidth={0.6}
          />
        ))}

        {paths.map((entry, index) => {
          const active = entry.iso && highlightIsos.has(entry.iso);
          return (
            <path
              key={`${entry.iso}-${index}`}
              d={entry.path}
              fill={
                active && highlighted.has(entry.iso)
                  ? hexToRgba(color, 0.34)
                  : "rgba(206,219,235,0.075)"
              }
              stroke={
                active
                  ? hexToRgba(color, 0.75)
                  : "rgba(198,214,232,0.19)"
              }
              strokeWidth={active ? 0.9 : 0.45}
              style={{ filter: active ? `drop-shadow(0 0 2px ${hexToRgba(color, 0.6)})` : undefined }}
            />
          );
        })}

        {markers.map((marker, index) => {
          const [x, y] = project(marker.lon, marker.lat);
          const enter = spring({
            frame,
            fps,
            delay: 18 + index * 6,
            durationInFrames: 24,
            config: { damping: 15, stiffness: 140 },
          });
          const pulse = (Math.sin((frame / fps) * 3.2 + index) + 1) / 2;
          const radius = (2.4 + pulse * 4.2) / Math.max(0.3, viewBox.w / FULL.w) * 1.9;
          const dotRadius = 4.2 / Math.max(0.35, Math.sqrt(viewBox.w / FULL.w));
          return (
            <g key={`${marker.label}-${index}`} opacity={enter}>
              <circle
                cx={x}
                cy={y}
                r={dotRadius * 2.6}
                fill={hexToRgba(color, 0.16 + pulse * 0.16)}
              />
              <circle cx={x} cy={y} r={dotRadius} fill={color} filter="url(#marker-glow)" />
              <circle cx={x} cy={y} r={radius} fill="none" stroke={hexToRgba(color, 0.55)} strokeWidth={1} />
            </g>
          );
        })}
      </svg>

      {labels
        ? markers.map((marker, index) => {
            const [x, y] = project(marker.lon, marker.lat);
            const left = ((x - viewBox.x) / viewBox.w) * 100;
            const top = ((y - viewBox.y) / viewBox.h) * 100;
            const visible = left > 3 && left < 97 && top > 4 && top < 96;
            if (!visible) return null;
            const enter = spring({
              frame,
              fps,
              delay: 22 + index * 6,
              durationInFrames: 24,
              config: { damping: 200 },
            });
            const toRight = left < 66;
            return (
              <div
                key={`label-${marker.label}-${index}`}
                style={{
                  position: "absolute",
                  left: `${left}%`,
                  top: `${top}%`,
                  transform: `translate(${toRight ? "14px" : "calc(-100% - 14px)"}, -50%)`,
                  opacity: enter,
                  textAlign: toRight ? "left" : "right",
                  pointerEvents: "none",
                }}
              >
                <div
                  style={{
                    fontFamily: interFamily,
                    fontSize: 19,
                    fontWeight: 600,
                    color: palette.ink,
                    textShadow: "0 2px 10px rgba(0,0,0,0.9)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {marker.label}
                </div>
                {marker.value ? (
                  <div
                    style={{
                      fontFamily: displayFamily,
                      fontSize: 15,
                      letterSpacing: 1.6,
                      color,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {marker.value}
                  </div>
                ) : null}
              </div>
            );
          })
        : null}

      {!geo && !failed ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: displayFamily,
            fontSize: 12,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: palette.muted,
            opacity: 0.6,
          }}
        >
          Loading atlas
        </div>
      ) : null}
      {failed ? (
        <div
          style={{
            position: "absolute",
            left: 18,
            bottom: 12,
            fontFamily: displayFamily,
            fontSize: 10,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: palette.mutedDeep,
          }}
        >
          Atlas unavailable · markers only
        </div>
      ) : null}
    </div>
  );
};
