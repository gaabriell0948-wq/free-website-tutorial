import type {GeoPermissibleObjects} from 'd3-geo';
import React, {useId} from 'react';
import {COLORS, mix} from '../config/theme';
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
  const id = `hl-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const d = path(outline) ?? '';
  if (!d) return null;
  const tracing = style.trace > 0.001 && style.trace < 0.999 && !dashed;
  const head = 0.03;
  const bordersD = borders ? path(borders) ?? '' : '';
  return (
    <g>
      {style.glow > 0.01 && (
        <path d={d} fill={color} fillOpacity={0.16 * style.glow} stroke={color} strokeWidth={10} strokeOpacity={0.38 * style.glow} filter="url(#glow)" />
      )}
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={color} fillOpacity={style.fill} />
      {/* Inner rim light: a soft bright edge just inside the coastline. */}
      {style.fill > 0.2 && (
        <path d={d} fill="none" stroke={mix(color, '#FFFFFF', 0.55)} strokeWidth={8} strokeOpacity={0.3 * style.fill} clipPath={`url(#${id})`} strokeLinejoin="round" />
      )}
      {bordersD && style.fill > 0.05 && (
        <path d={bordersD} fill="none" stroke={COLORS.oceanDeep} strokeOpacity={0.4 * style.fill} strokeWidth={0.7} strokeLinejoin="round" />
      )}
      {style.line > 0.01 && style.trace > 0.001 && (
        <path
          d={d}
          fill="none"
          stroke={mix(color, '#FFFFFF', 0.25)}
          strokeOpacity={style.line}
          strokeWidth={1.8}
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={dashed ? '0.004 0.004' : style.trace >= 1 ? undefined : `${style.trace} 1`}
        />
      )}
      {/* Comet head leading the border as it is drawn on. */}
      {tracing && (
        <>
          <path d={d} fill="none" stroke={color} strokeWidth={14} strokeOpacity={0.55 * style.line} filter="url(#glow)" pathLength={1} strokeDasharray={`${head} 1`} strokeDashoffset={-(style.trace - head)} />
          <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={3.2} strokeOpacity={0.95 * style.line} strokeLinecap="round" pathLength={1} strokeDasharray={`${head} 1`} strokeDashoffset={-(style.trace - head)} />
        </>
      )}
    </g>
  );
};
