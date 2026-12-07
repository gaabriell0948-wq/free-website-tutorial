import React from 'react';
import {useCurrentFrame} from 'remotion';
import {GeoMarker} from '../components/GeoLabel';
import {GeoParallel} from '../components/GeoParallel';
import {Headline, Kicker} from '../components/Headline';
import {COLORS, FONTS} from '../config/theme';
import {CUES, SCENES} from '../config/timeline';
import {sec} from '../config/video';
import {useMap} from '../lib/map-context';
import {ramp, smooth, window} from '../lib/track';

const EARTH_RADIUS_KM = 6371.0088;
const SIDE_KM = 1000;

/** A 1,000 km × 1,000 km square on the ground, as a densified polygon. */
const groundSquare = (lon: number, lat: number) => {
  const dLat = (SIDE_KM / EARTH_RADIUS_KM) * (180 / Math.PI);
  const dLon = dLat / Math.cos((lat * Math.PI) / 180);
  const [w, e, s, n] = [lon - dLon / 2, lon + dLon / 2, lat - dLat / 2, lat + dLat / 2];
  const ring: [number, number][] = [];
  const N = 16;
  for (let i = 0; i <= N; i++) ring.push([w + ((e - w) * i) / N, s]);
  for (let i = 0; i <= N; i++) ring.push([e, s + ((n - s) * i) / N]);
  for (let i = 0; i <= N; i++) ring.push([e - ((e - w) * i) / N, n]);
  for (let i = 0; i <= N; i++) ring.push([w, n - ((n - s) * i) / N]);
  // Wind clockwise for d3 (small polygon, not its complement).
  return {type: 'Polygon' as const, coordinates: [ring.reverse()]};
};

const SQUARE_AT = {lon: 46, lat: 60};
const SQUARE = groundSquare(SQUARE_AT.lon, SQUARE_AT.lat);
// The square grows into "four times" as the word is spoken.
const GROW_FROM = CUES.sixtyFour - sec(0.5);
const GROW_TO = CUES.sixtyFour + sec(0.4);

export const SixtyGeo: React.FC = () => {
  const f = useCurrentFrame();
  const {path} = useMap();
  const vis = window(f, SCENES.sixty.from + 4, SCENES.sixty.to + 6, 10);
  if (vis <= 0) return null;
  const sq = ramp(f, GROW_TO - 2, GROW_TO + 4);
  return (
    <g opacity={vis}>
      <GeoParallel lat={60} progress={ramp(f, SCENES.sixty.from + 12, SCENES.sixty.from + 40)} opacity={0.95} glow label="60°N" labelLon={-7} />
      <GeoMarker lon={10.75} lat={59.91} progress={ramp(f, SCENES.sixty.from + 30, SCENES.sixty.from + 38)} label="Oslo" labelSide="left" />
      <GeoMarker lon={24.94} lat={60.17} progress={ramp(f, SCENES.sixty.from + 36, SCENES.sixty.from + 44)} label="Helsinki" labelSide="left" />
      <GeoMarker lon={30.31} lat={59.94} progress={ramp(f, SCENES.sixty.from + 42, SCENES.sixty.from + 50)} label="St Petersburg" pulse={f / 30} />
      {sq > 0 && <path d={path(SQUARE) ?? ''} fill={COLORS.text} fillOpacity={0.18 * sq} stroke={COLORS.text} strokeWidth={3} strokeOpacity={sq} />}
    </g>
  );
};

/**
 * The same 1,000 km ground square drawn at the equator (inset, true scale for
 * the current camera) slides up to 60°N and grows into the real projected
 * square: 2× wider and 2× taller = 4× the area.
 */
export const SixtyScreen: React.FC = () => {
  const f = useCurrentFrame();
  const {path, camera} = useMap();
  const vis = window(f, SCENES.sixty.from + 10, SCENES.sixty.to + 4, 10);
  if (vis <= 0) return null;
  // Side of a 1,000 km square at the equator on this Mercator camera.
  const eqSide = camera.scale * (SIDE_KM / EARTH_RADIUS_KM);
  const [[x0, y0], [x1, y1]] = path.bounds(SQUARE);
  const target = {x: x0, y: y0, side: (x1 - x0 + (y1 - y0)) / 2};
  const inset = {x: 110, y: 1250 - eqSide};
  const t = ramp(f, GROW_FROM, GROW_TO, smooth);
  const side = eqSide + (target.side - eqSide) * t;
  const x = inset.x + (target.x - inset.x) * t;
  const y = inset.y + (target.y - inset.y) * t;
  const insetIn = ramp(f, SCENES.sixty.from + 20, SCENES.sixty.from + 32);
  const handoff = 1 - ramp(f, GROW_TO - 2, GROW_TO + 4);
  const factor = (side / eqSide) ** 2;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: vis, fontFamily: FONTS.body}}>
      {/* Ghost of the equator reference, stays in the inset */}
      <div style={{position: 'absolute', left: inset.x, top: inset.y, width: eqSide, height: eqSide, border: '3px dashed rgba(244,241,234,0.6)', opacity: insetIn * (t > 0 ? 1 : 0)}} />
      <div style={{position: 'absolute', left: inset.x, top: 1270, color: COLORS.muted, fontSize: 26, fontWeight: 600, opacity: insetIn, width: 520}}>
        1,000 km square at the equator
      </div>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: side,
          height: side,
          background: 'rgba(244,241,234,0.18)',
          border: `3px solid ${COLORS.text}`,
          opacity: insetIn * handoff,
        }}
      />
      {t > 0 && (
        <div
          style={{
            position: 'absolute',
            left: x + side / 2,
            top: y + side + 8,
            transform: 'translateX(-50%)',
            fontFamily: FONTS.headline,
            fontSize: 110,
            color: COLORS.text,
            fontVariantNumeric: 'tabular-nums',
            textShadow: '0 4px 24px rgba(0,0,0,0.8)',
          }}
        >
          ×{factor.toFixed(factor > 3.95 ? 0 : 1)}
        </div>
      )}
      <Kicker inFrame={CUES.sixtyFour - 4} outFrame={SCENES.sixty.to + 4} y={318} accent={COLORS.text} color={COLORS.text}>
        AT 60° NORTH, LAND IS DRAWN
      </Kicker>
      <Headline inFrame={CUES.sixtyFour} outFrame={SCENES.sixty.to + 4} y={420} size={150} enter="stamp" tracking={6}>
        4× TOO BIG
      </Headline>
    </div>
  );
};
