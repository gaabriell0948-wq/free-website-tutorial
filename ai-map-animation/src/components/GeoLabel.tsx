import React from 'react';
import {COLORS, FONTS} from '../config/theme';
import {useMap} from '../lib/map-context';

/**
 * A text label pinned to a geographic coordinate. It follows the camera and
 * the projection; `progress` (0–1) animates it in (fade + rise + tracking).
 */
export const GeoLabel: React.FC<{
  lon: number;
  lat: number;
  text: string;
  progress: number;
  size?: number;
  color?: string;
  font?: 'headline' | 'body';
  anchor?: 'start' | 'middle' | 'end';
  dx?: number;
  dy?: number;
  weight?: number;
  /** Keep the label upright even when the camera rolls. */
  shadow?: boolean;
}> = ({lon, lat, text, progress, size = 44, color = COLORS.text, font = 'body', anchor = 'middle', dx = 0, dy = 0, weight = 700, shadow = true}) => {
  const {projection} = useMap();
  const p = projection([lon, lat]);
  if (!p || progress <= 0.001) return null;
  const rise = (1 - progress) * 18;
  return (
    <text
      x={p[0] + dx}
      y={p[1] + dy + rise}
      textAnchor={anchor}
      dominantBaseline="middle"
      fill={color}
      opacity={progress}
      fontFamily={font === 'headline' ? FONTS.headline : FONTS.body}
      fontWeight={font === 'headline' ? 400 : weight}
      fontSize={size}
      letterSpacing={(1 - progress) * 10 + (font === 'headline' ? 3 : 1.5)}
      style={shadow ? {paintOrder: 'stroke', stroke: 'rgba(5,11,18,0.75)', strokeWidth: size * 0.12} : undefined}
    >
      {text}
    </text>
  );
};

/** A pulsing city / place dot with an optional label. */
export const GeoMarker: React.FC<{
  lon: number;
  lat: number;
  progress: number;
  label?: string;
  color?: string;
  pulse?: number;
  labelSide?: 'left' | 'right';
}> = ({lon, lat, progress, label, color = COLORS.text, pulse = 0, labelSide = 'right'}) => {
  const {projection} = useMap();
  const p = projection([lon, lat]);
  if (!p || progress <= 0.001) return null;
  const ring = 8 + 26 * (pulse % 1);
  return (
    <g opacity={progress}>
      <circle cx={p[0]} cy={p[1]} r={ring} fill="none" stroke={color} strokeOpacity={1 - (pulse % 1)} strokeWidth={2} />
      <circle cx={p[0]} cy={p[1]} r={7 * progress} fill={color} />
      {label && (
        <text
          x={p[0] + (labelSide === 'right' ? 18 : -18)}
          y={p[1] - 16}
          textAnchor={labelSide === 'right' ? 'start' : 'end'}
          fill={color}
          fontFamily={FONTS.body}
          fontWeight={600}
          fontSize={30}
          style={{paintOrder: 'stroke', stroke: 'rgba(5,11,18,0.8)', strokeWidth: 5}}
        >
          {label}
        </text>
      )}
    </g>
  );
};
