import React, {useMemo} from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {HighlightShape} from '../components/HighlightShape';
import {GeoLabel} from '../components/GeoLabel';
import {mix} from '../config/theme';
import {FONTS} from '../config/theme';
import {useMap} from '../lib/map-context';
import {ramp, window} from '../lib/track';
import type {AustraliaData} from './data';
import {CANBERRA_INLAND_KM, CITIES} from './stats';
import type {AuStyle} from './style';
import {AU_COLORS, mixHex} from './theme';
import {CUES, SCENES} from './timeline';
import {sec} from '../config/video';

const useAu = () => useMap() as ReturnType<typeof useMap> & {data: AustraliaData};

/** Centre of the strip sweep (roughly the centre of the continent). */
const SWEEP_CENTER: [number, number] = [134, -26];

/** A pie wedge from `a0` to `a1` (degrees clockwise from north). */
const wedge = (cx: number, cy: number, a0: number, a1: number, r = 4000) => {
  if (a1 - a0 >= 359.9) return `M${cx - r},${cy - r}h${2 * r}v${2 * r}h${-2 * r}Z`;
  const pt = (a: number) => {
    const t = ((a - 90) * Math.PI) / 180;
    return `${cx + r * Math.cos(t)},${cy + r * Math.sin(t)}`;
  };
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${cx},${cy}L${pt(a0)}A${r},${r} 0 ${large} 1 ${pt(a1)}Z`;
};

/** Australia: day fill, night, desert interior, the 50 km strip and borders. */
export const AustraliaLand: React.FC<{style: AuStyle}> = ({style}) => {
  const {path, projection, data} = useAu();
  const frame = useCurrentFrame();
  const aus = path(data.australia) ?? '';
  const inland = path(data.inland) ?? '';
  const color = mixHex(AU_COLORS.ochre, AU_COLORS.night, style.night);
  const c = projection(SWEEP_CENTER) ?? [0, 0];
  const angle = 360 * style.strip;
  const lead = Math.max(0, angle - 14);
  // Heat haze over the interior: a soft warm band drifting west to east.
  const haze = (frame / 30) * 60;
  return (
    <g>
      <HighlightShape outline={data.australia} color={color} style={{fill: Math.max(style.fill, style.night), glow: 0.5 * style.fill * (1 - style.night), trace: style.trace, line: 1 - 0.6 * style.night}} />
      {/* The dry interior warms up (land more than 50 km from the sea). */}
      {style.interior > 0.001 && (
        <g opacity={style.interior}>
          <path d={inland} fill={AU_COLORS.desert} fillOpacity={0.62} />
          <clipPath id="au-inland-clip">
            <path d={inland} />
          </clipPath>
          <g clipPath="url(#au-inland-clip)" style={{mixBlendMode: 'screen'}}>
            <rect x={c[0] - 900 + (haze % 1800) - 900} y={c[1] - 900} width={900} height={1800} fill="url(#au-haze)" opacity={0.35} />
          </g>
        </g>
      )}
      {/* State and territory borders */}
      {style.borders > 0.01 && (
        <path d={path(data.stateBorders) ?? ''} fill="none" stroke={mix('#F4E3C8', '#9AA6B8', style.night)} strokeOpacity={style.borders} strokeWidth={1.1} strokeDasharray="5 4" strokeLinejoin="round" />
      )}
      {/* The 50 km coastal strip = Australia minus the inland polygon (even-odd). */}
      {style.strip > 0.001 && (
        <g opacity={style.stripOpacity}>
          <mask id="au-strip-sweep" maskUnits="userSpaceOnUse">
            <path d={wedge(c[0], c[1], 0, angle)} fill="#fff" />
          </mask>
          <mask id="au-strip-lead" maskUnits="userSpaceOnUse">
            <path d={wedge(c[0], c[1], lead, angle)} fill="#fff" />
          </mask>
          <g mask="url(#au-strip-sweep)">
            <path d={aus + inland} fillRule="evenodd" fill={AU_COLORS.strip} fillOpacity={0.5} filter="url(#glow)" />
            <path d={aus + inland} fillRule="evenodd" fill={AU_COLORS.strip} fillOpacity={0.92} />
            <path d={inland} fill="none" stroke={AU_COLORS.lightCore} strokeOpacity={0.55} strokeWidth={1.2} />
          </g>
          {style.strip < 0.999 && (
            <g mask="url(#au-strip-lead)">
              <path d={aus + inland} fillRule="evenodd" fill="#FFFFFF" fillOpacity={0.9} filter="url(#glow)" />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/** Circle area proportional to population: Sydney ≈ 61 px radius. */
const radiusFor = (population: number) => 26 * Math.sqrt(population / 1e6);

/** City lights: glow area proportional to each city's population. */
export const CityLights: React.FC<{style: AuStyle}> = ({style}) => {
  const {projection} = useAu();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id="city-light">
          <stop offset="0%" stopColor={AU_COLORS.lightCore} stopOpacity={1} />
          <stop offset="18%" stopColor={AU_COLORS.light} stopOpacity={0.85} />
          <stop offset="55%" stopColor={AU_COLORS.strip} stopOpacity={0.28} />
          <stop offset="100%" stopColor={AU_COLORS.strip} stopOpacity={0} />
        </radialGradient>
      </defs>
      {CITIES.map((city, i) => {
        const at = CUES.city[city.id];
        if (frame < at) return null;
        const p = projection([city.lon, city.lat]);
        if (!p) return null;
        const s = spring({frame: frame - at, fps, config: {damping: 14, stiffness: 120, mass: 0.8}});
        const r = radiusFor(city.population) * s;
        const flicker = 1 + 0.04 * Math.sin(frame / 7 + i * 1.7);
        const ping = Math.min(1, (frame - at) / 24);
        return (
          <g key={city.id} opacity={style.lights}>
            <circle cx={p[0]} cy={p[1]} r={r * 1.7 * flicker} fill="url(#city-light)" />
            {/* The true-area circle: its area is proportional to the population. */}
            <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={AU_COLORS.light} strokeOpacity={0.55} strokeWidth={1.5} />
            {ping < 1 && <circle cx={p[0]} cy={p[1]} r={r * (1 + 0.9 * ping)} fill="none" stroke={AU_COLORS.lightCore} strokeOpacity={0.8 * (1 - ping)} strokeWidth={3} />}
            <circle cx={p[0]} cy={p[1]} r={city.major ? 5 : 3.5} fill="#FFFFFF" />
          </g>
        );
      })}
    </g>
  );
};

/** Major deserts, named during the interior scene (approximate label points). */
const DESERTS: {name: string; lon: number; lat: number}[] = [
  {name: 'GREAT SANDY DESERT', lon: 124.2, lat: -20.6},
  {name: 'GIBSON DESERT', lon: 124.8, lat: -24.4},
  {name: 'GREAT VICTORIA DESERT', lon: 128.5, lat: -28.9},
  {name: 'TANAMI DESERT', lon: 131.0, lat: -19.8},
  {name: 'SIMPSON DESERT', lon: 137.3, lat: -25.2},
];

export const DesertLabels: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = window(frame, CUES.seventy + 10, SCENES.interior.to, 12);
  if (fade <= 0) return null;
  return (
    <g>
      {DESERTS.map((d, i) => (
        <GeoLabel key={d.name} lon={d.lon} lat={d.lat} text={d.name} progress={fade * ramp(frame, CUES.seventy + 10 + i * 4, CUES.seventy + 26 + i * 4)} size={19} color="#F6D9B8" weight={700} />
      ))}
    </g>
  );
};

/**
 * Close-up on the south-east: a 50 km ruler from the coast inland, and
 * Canberra, the only capital outside the strip.
 */
export const FiftyKmRuler: React.FC = () => {
  const {projection, data} = useAu();
  const frame = useCurrentFrame();
  const show = window(frame, CUES.zoomIn + sec(1.0), CUES.zoomOut + sec(0.3), 10);
  // The coastline vertex nearest a point just south of Sydney.
  const start = useMemo(() => {
    let best: [number, number] = [151.1, -34.2];
    let bestD = Infinity;
    const target = [150.92, -34.52];
    const g = data.australia.geometry;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    for (const poly of polys)
      for (const [lon, lat] of poly[0]) {
        const d = (lon - target[0]) ** 2 + (lat - target[1]) ** 2;
        if (d < bestD) [bestD, best] = [d, [lon, lat]];
      }
    return best;
  }, [data]);
  if (show <= 0) return null;
  // 50 km due west along the parallel (great-circle error < 0.1% at this length).
  const kmPerDegLon = 111.32 * Math.cos((start[1] * Math.PI) / 180);
  const end: [number, number] = [start[0] - 50 / kmPerDegLon, start[1]];
  const a = projection(start);
  const b = projection(end);
  const can = projection([149.13, -35.28]);
  if (!a || !b) return null;
  const grow = ramp(frame, CUES.zoomIn + sec(1.0), CUES.zoomIn + sec(1.6));
  const bx = a[0] + (b[0] - a[0]) * grow;
  const by = a[1] + (b[1] - a[1]) * grow;
  return (
    <g opacity={show}>
      <line x1={a[0]} y1={a[1]} x2={bx} y2={by} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      {[a, [bx, by]].map(([x, y], i) => (
        <line key={i} x1={x} y1={y - 16} x2={x} y2={y + 16} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      ))}
      <text x={(a[0] + b[0]) / 2} y={a[1] - 34} textAnchor="middle" fill="#FFFFFF" fontFamily={FONTS.headline} fontSize={58} letterSpacing={3} opacity={grow} style={{paintOrder: 'stroke', stroke: 'rgba(5,11,18,0.85)', strokeWidth: 8}}>
        50 KM
      </text>
      {can && (
        <g opacity={ramp(frame, CUES.zoomIn + sec(1.5), CUES.zoomIn + sec(2.0))}>
          <text x={can[0] - 22} y={can[1] + 2} textAnchor="end" dominantBaseline="middle" fill={AU_COLORS.text} fontFamily={FONTS.body} fontWeight={800} fontSize={30} letterSpacing={3} style={{paintOrder: 'stroke', stroke: 'rgba(5,11,18,0.85)', strokeWidth: 6}}>
            CANBERRA
          </text>
          <text x={can[0] - 22} y={can[1] + 38} textAnchor="end" dominantBaseline="middle" fill={AU_COLORS.muted} fontFamily={FONTS.body} fontWeight={600} fontSize={24} letterSpacing={1.5} style={{paintOrder: 'stroke', stroke: 'rgba(5,11,18,0.85)', strokeWidth: 6}}>
            {`${CANBERRA_INLAND_KM} km inland`}
          </text>
        </g>
      )}
    </g>
  );
};

/** Defs used by the Australia layers. */
export const AustraliaDefs: React.FC = () => (
  <defs>
    <linearGradient id="au-haze" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0%" stopColor="#FFB070" stopOpacity={0} />
      <stop offset="50%" stopColor="#FFB070" stopOpacity={0.6} />
      <stop offset="100%" stopColor="#FFB070" stopOpacity={0} />
    </linearGradient>
  </defs>
);
