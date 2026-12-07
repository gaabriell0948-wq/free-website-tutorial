import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {GeoLabel, GeoMarker} from '../components/GeoLabel';
import {Headline, Kicker} from '../components/Headline';
import {STATS} from '../config/stats';
import {COLORS} from '../config/theme';
import {SCENES} from '../config/timeline';
import {useMap} from '../lib/map-context';
import {ramp, window} from '../lib/track';

const LISBON: [number, number] = [-9.14, 38.72];
const CARIBBEAN: [number, number] = [-61.0, 14.6]; // off Martinique

/**
 * A rhumb line (constant compass bearing). On a Mercator map it is a
 * straight line, which is why sailors used the projection.
 */
export const RhumbLineGeo: React.FC = () => {
  const f = useCurrentFrame();
  const {projection} = useMap();
  const vis = window(f, SCENES.mercator.from, SCENES.mercator.to + 6, 10);
  const draw = ramp(f, SCENES.mercator.from + 15, SCENES.mercator.to - 10);
  const a = projection(LISBON);
  const b = projection(CARIBBEAN);
  if (!a || !b || vis <= 0) return null;
  const x = a[0] + (b[0] - a[0]) * draw;
  const y = a[1] + (b[1] - a[1]) * draw;
  const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <g opacity={vis}>
      <line x1={a[0]} y1={a[1]} x2={x} y2={y} stroke={COLORS.ink} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" />
      <GeoMarker lon={LISBON[0]} lat={LISBON[1]} progress={1} label="Lisbon" color={COLORS.ink} />
      {/* Sailing ship, heading along the line */}
      <g transform={`translate(${x} ${y}) rotate(${angle + 180}) scale(1.4)`} opacity={draw > 0.02 ? 1 : 0}>
        <path d="M -26 6 L 26 6 L 18 16 L -20 16 Z" fill={COLORS.ink} />
        <path d="M 0 4 L 0 -38" stroke={COLORS.ink} strokeWidth={3} />
        <path d="M 2 -36 L 22 -4 L 2 -4 Z" fill="#F3E6C8" stroke={COLORS.ink} strokeWidth={2} />
        <path d="M -2 -30 L -20 -4 L -2 -4 Z" fill="#F3E6C8" stroke={COLORS.ink} strokeWidth={2} />
      </g>
      <GeoLabel lon={-38} lat={42} text="constant compass bearing = straight line" size={30} color={COLORS.ink} weight={600} progress={ramp(f, SCENES.mercator.from + 40, SCENES.mercator.from + 55)} shadow={false} />
    </g>
  );
};

/** Compass rose that spins once and dissolves. */
export const CompassScreen: React.FC = () => {
  const f = useCurrentFrame();
  const vis = window(f, SCENES.mercator.from + 4, SCENES.mercator.to + 4, 12);
  if (vis <= 0) return null;
  const spin = interpolate(f, [SCENES.mercator.from, SCENES.mercator.to], [0, 360]);
  const pts = [0, 90, 180, 270];
  return (
    <svg style={{position: 'absolute', left: 120, top: 1180, opacity: vis * 0.9}} width={260} height={260} viewBox="-130 -130 260 260">
      <g transform={`rotate(${spin})`} fill={COLORS.ink} stroke={COLORS.ink}>
        <circle r={96} fill="none" strokeWidth={3} />
        <circle r={80} fill="none" strokeWidth={1.5} />
        {pts.map((a) => (
          <path key={a} transform={`rotate(${a})`} d="M 0 -118 L 14 -14 L 0 0 L -14 -14 Z" />
        ))}
        {pts.map((a) => (
          <path key={`m${a}`} transform={`rotate(${a + 45})`} d="M 0 -78 L 9 -9 L 0 0 L -9 -9 Z" opacity={0.7} />
        ))}
      </g>
    </svg>
  );
};

export const MercatorTitleScreen: React.FC = () => {
  const f = useCurrentFrame();
  const from = SCENES.mercator.from;
  const year = Math.round(interpolate(f, [from + 6, from + 24], [1500, STATS.mercatorYear.value], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <>
      <Headline inFrame={from + 4} outFrame={SCENES.mercator.to + 2} y={330} size={96} font="serif" color={COLORS.ink} tracking={6}>
        {`MERCATOR · ${year}`}
      </Headline>
      <Kicker inFrame={from + 14} outFrame={SCENES.mercator.to + 2} y={410} accent={COLORS.ink} color={COLORS.ink}>
        GERARDUS MERCATOR
      </Kicker>
    </>
  );
};
