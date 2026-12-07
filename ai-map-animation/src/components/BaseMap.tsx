import {geoGraticule10} from 'd3-geo';
import React from 'react';
import {COLORS} from '../config/theme';
import {useMap} from '../lib/map-context';

const graticule = geoGraticule10();

/** Ocean, graticule and the neutral (non-highlighted) countries. */
export const BaseMap: React.FC<{
  landOpacity: number;
  graticuleOpacity: number;
  borderOpacity?: number;
}> = ({landOpacity, graticuleOpacity, borderOpacity = 1}) => {
  const {path, data, width, height} = useMap();
  return (
    <g>
      <rect width={width} height={height} fill={COLORS.oceanDeep} />
      <path d={path({type: 'Sphere'}) ?? ''} fill="url(#ocean-light)" />
      {graticuleOpacity > 0.01 && (
        <path d={path(graticule) ?? ''} fill="none" stroke={COLORS.guide} strokeOpacity={0.12 * graticuleOpacity} strokeWidth={1} />
      )}
      <path
        d={path(data.groups.rest) ?? ''}
        fill={COLORS.land}
        fillOpacity={landOpacity}
        stroke={COLORS.border}
        strokeOpacity={borderOpacity * landOpacity}
        strokeWidth={0.8}
        strokeLinejoin="round"
      />
    </g>
  );
};
