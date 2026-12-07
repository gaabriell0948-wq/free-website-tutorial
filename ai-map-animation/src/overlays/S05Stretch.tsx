import {geoCircle} from 'd3-geo';
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {times} from '../components/format';
import {GeoParallel} from '../components/GeoParallel';
import {mercatorAreaFactor} from '../config/stats';
import {COLORS, FONTS} from '../config/theme';
import {SCENES} from '../config/timeline';
import {useMap} from '../lib/map-context';
import {ramp, window} from '../lib/track';

const LON = 20;
const RADIUS_DEG = 4.5; // every circle covers the same real area (~500 km radius)
const LATS = [-30, 0, 30, 60, 75];

/**
 * Tissot's indicatrix: identical circles on the globe, drawn through the
 * real projection. Their growth is the projection's actual distortion.
 */
export const TissotGeo: React.FC = () => {
  const f = useCurrentFrame();
  const {path, projection, camera} = useMap();
  const vis = window(f, SCENES.stretch.from, SCENES.stretch.to + 18, 12);
  if (vis <= 0) return null;
  const shrink = 1 - ramp(f, SCENES.stretch.to - 12, SCENES.stretch.to + 16);
  return (
    <g opacity={vis}>
      {LATS.map((lat, i) => {
        // Each circle inflates as the camera tilts past it.
        const grow = Math.min(1, Math.max(0, (camera.lat - lat + 14) / 10)) * ramp(f, SCENES.stretch.from + 4 + i * 3, SCENES.stretch.from + 16 + i * 3);
        const r = RADIUS_DEG * grow * shrink;
        if (r < 0.05) return null;
        const circle = geoCircle().center([LON, lat]).radius(r).precision(2)();
        const p = projection([LON, lat]);
        const box = path.bounds(circle);
        const factor = mercatorAreaFactor(lat);
        return (
          <g key={lat}>
            <path d={path(circle) ?? ''} fill={COLORS.text} fillOpacity={0.16} stroke={COLORS.text} strokeWidth={3} />
            {p && grow > 0.5 && (
              <text
                x={box[1][0] + 22}
                y={p[1]}
                dominantBaseline="middle"
                fill={COLORS.text}
                fontFamily={FONTS.headline}
                fontSize={78}
                letterSpacing={2}
                opacity={(grow - 0.5) * 2 * shrink}
                style={{paintOrder: 'stroke', stroke: 'rgba(5,11,18,0.8)', strokeWidth: 8}}
              >
                {times(factor)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** The glowing equator, shared by the stretch and Africa scenes. */
export const EquatorGeo: React.FC = () => {
  const f = useCurrentFrame();
  const vis = window(f, SCENES.stretch.from + 6, SCENES.africa.to, 12);
  return <GeoParallel lat={0} progress={ramp(f, SCENES.stretch.from + 4, SCENES.stretch.from + 30)} opacity={0.85 * vis} glow label="EQUATOR" labelLon={-6} />;
};

export const StretchScreen: React.FC = () => {
  const f = useCurrentFrame();
  const vis = window(f, SCENES.stretch.from + 18, SCENES.stretch.to, 10);
  if (vis <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 900,
        top: 850,
        transform: `translate(-50%, -50%) rotate(-90deg) translateY(${(1 - vis) * 30}px)`,
        whiteSpace: 'nowrap',
        fontFamily: FONTS.body,
        fontWeight: 800,
        fontSize: 40,
        letterSpacing: 5,
        color: COLORS.text,
        opacity: vis,
        textShadow: '0 4px 20px rgba(0,0,0,0.8)',
      }}
    >
      FARTHER FROM EQUATOR = BIGGER ↑
    </div>
  );
};
