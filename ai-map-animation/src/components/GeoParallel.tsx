import React, {useMemo} from 'react';
import {COLORS, FONTS} from '../config/theme';
import {useMap} from '../lib/map-context';

/**
 * A line of latitude drawn west → east (`progress` 0–1), with an optional
 * label pinned at `labelLon`. Densified so it stays correctly curved in any
 * projection.
 */
export const GeoParallel: React.FC<{
  lat: number;
  progress: number;
  opacity?: number;
  color?: string;
  width?: number;
  glow?: boolean;
  label?: string;
  labelLon?: number;
  fromLon?: number;
  toLon?: number;
}> = ({lat, progress, opacity = 0.6, color = COLORS.guide, width = 3, glow, label, labelLon, fromLon = -179.9, toLon = 179.9}) => {
  const {path, projection} = useMap();
  const line = useMemo(() => {
    const coords: [number, number][] = [];
    for (let lon = fromLon; lon <= toLon; lon += 1) coords.push([lon, lat]);
    coords.push([toLon, lat]);
    return {type: 'LineString' as const, coordinates: coords};
  }, [lat, fromLon, toLon]);
  if (progress <= 0.001) return null;
  const d = path(line) ?? '';
  const dash = progress >= 1 ? undefined : `${progress} 1`;
  const lp = label && labelLon !== undefined ? projection([labelLon, lat]) : null;
  return (
    <g opacity={opacity}>
      {glow && <path d={d} fill="none" stroke={color} strokeWidth={width * 4} strokeOpacity={0.5} filter="url(#glow)" pathLength={1} strokeDasharray={dash} />}
      <path d={d} fill="none" stroke={color} strokeWidth={width} pathLength={1} strokeDasharray={dash} />
      {lp && (
        <text
          x={lp[0]}
          y={lp[1] - 18}
          fill={color}
          fontFamily={FONTS.body}
          fontWeight={700}
          fontSize={34}
          letterSpacing={2}
          opacity={Math.min(1, progress * 2)}
          style={{paintOrder: 'stroke', stroke: 'rgba(5,11,18,0.8)', strokeWidth: 6}}
        >
          {label}
        </text>
      )}
    </g>
  );
};
