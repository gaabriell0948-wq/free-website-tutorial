import type {GeoPermissibleObjects} from 'd3-geo';
import React from 'react';
import {COLORS} from '../config/theme';
import {useMap} from '../lib/map-context';

export type HighlightStyle = {
  /** Fill opacity, 0–1. */
  fill: number;
  /** Outer glow strength, 0–1. */
  glow: number;
  /** Outline draw-on progress, 0–1 (1 = fully drawn). */
  trace: number;
  /** Outline opacity, 0–1. */
  line: number;
};

/**
 * A highlighted country or continent: glow, fill, internal borders and an
 * outline that can be "drawn on". `outline` should be the dissolved shape
 * (no internal borders); `borders` the individual countries, if any.
 */
export const HighlightShape: React.FC<{
  outline: GeoPermissibleObjects;
  borders?: GeoPermissibleObjects;
  color: string;
  style: HighlightStyle;
  dashed?: boolean;
}> = ({outline, borders, color, style, dashed}) => {
  const {path} = useMap();
  const d = path(outline) ?? '';
  if (!d) return null;
  const bordersD = borders ? path(borders) ?? '' : '';
  return (
    <g>
      {style.glow > 0.01 && (
        <path d={d} fill={color} fillOpacity={0.35 * style.glow} stroke={color} strokeWidth={14} strokeOpacity={0.7 * style.glow} filter="url(#glow)" />
      )}
      <path d={d} fill={color} fillOpacity={style.fill} />
      {bordersD && style.fill > 0.05 && (
        <path d={bordersD} fill="none" stroke={COLORS.oceanDeep} strokeOpacity={0.35 * style.fill} strokeWidth={0.8} strokeLinejoin="round" />
      )}
      {style.line > 0.01 && style.trace > 0.001 && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeOpacity={style.line}
          strokeWidth={2.6}
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={dashed ? '0.004 0.004' : style.trace >= 1 ? undefined : `${style.trace} 1`}
        />
      )}
    </g>
  );
};
