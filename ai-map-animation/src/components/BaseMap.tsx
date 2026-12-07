import {geoGraticule10} from 'd3-geo';
import React from 'react';
import {COLORS, mix, PARCHMENT} from '../config/theme';
import {useMap} from '../lib/map-context';

const graticule = geoGraticule10();
const TILE = 1024;
const TEXTURE_REF_SCALE = 600;

/** Shared <defs> for the map: blurs, ocean light and the terrain texture. */
export const MapDefs: React.FC = () => {
  const {projection, camera} = useMap();
  // Pin the texture to the map: it pans with longitude 0 / the equator and
  // zooms with the camera, so the relief never "swims" over the land.
  const origin = projection([0, 0]) ?? [0, 0];
  const k = camera.scale / TEXTURE_REF_SCALE;
  return (
    <defs>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
      <filter id="soft-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="12" />
      </filter>
      <filter id="land-shadow" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="7" />
      </filter>
      <radialGradient id="ocean-light" cx="50%" cy="40%" r="75%">
        <stop offset="0%" stopColor={COLORS.oceanLit} />
        <stop offset="100%" stopColor={COLORS.ocean} />
      </radialGradient>
      {/* Procedural hill-shading: fractal noise lit from the north-west. */}
      <filter id="terrain-relief" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.0065" numOctaves="6" seed="11" stitchTiles="stitch" result="noise" />
        <feDiffuseLighting in="noise" surfaceScale="9" lightingColor="#ffffff" diffuseConstant="1.1">
          <feDistantLight azimuth="315" elevation="42" />
        </feDiffuseLighting>
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <pattern
        id="terrain"
        patternUnits="userSpaceOnUse"
        width={TILE}
        height={TILE}
        patternTransform={`translate(${origin[0]} ${origin[1]}) scale(${k})`}
      >
        <rect width={TILE} height={TILE} filter="url(#terrain-relief)" />
      </pattern>
    </defs>
  );
};

/** Ocean, atmosphere, graticule, land shadow and the neutral countries. */
export const BaseMap: React.FC<{
  landOpacity: number;
  graticuleOpacity: number;
  borderOpacity?: number;
  /** 0–1: blend into the 1569 parchment palette. */
  sepia?: number;
}> = ({landOpacity, graticuleOpacity, borderOpacity = 1, sepia = 0}) => {
  const {path, data, width, height, camera} = useMap();
  const sphere = path({type: 'Sphere'}) ?? '';
  return (
    <g>
      <rect width={width} height={height} fill={COLORS.ocean} />
      {/* Atmosphere rim, only once the map is a rounded (equal-area) world. */}
      {camera.blend > 0.05 && (
        <path d={sphere} fill="none" stroke="#3F7FB8" strokeWidth={26} strokeOpacity={0.28 * camera.blend} filter="url(#glow)" />
      )}
      <path d={sphere} fill="url(#ocean-light)" />
      {sepia > 0 && <rect width={width} height={height} fill={PARCHMENT.paper} opacity={sepia} />}
      {graticuleOpacity > 0.01 && (
        <path d={path(graticule) ?? ''} fill="none" stroke={mix(COLORS.guide, PARCHMENT.ink, sepia)} strokeOpacity={(0.1 + 0.15 * sepia) * graticuleOpacity} strokeWidth={1} />
      )}
      {/* Soft drop shadow under every landmass for depth. */}
      <path d={path(data.land) ?? ''} fill="#000" fillOpacity={0.55 * (1 - 0.7 * sepia)} transform="translate(5 9)" filter="url(#land-shadow)" />
      <path
        d={path(data.groups.rest) ?? ''}
        fill={mix(COLORS.land, PARCHMENT.land, sepia)}
        fillOpacity={landOpacity}
        stroke={mix(COLORS.border, PARCHMENT.border, sepia)}
        strokeOpacity={borderOpacity * landOpacity}
        strokeWidth={0.7}
        strokeLinejoin="round"
      />
    </g>
  );
};

/** Subtle relief texture over all land (drawn above the highlights). */
export const TerrainOverlay: React.FC<{opacity?: number}> = ({opacity = 0.16}) => {
  const {path, data} = useMap();
  return <path d={path(data.land) ?? ''} fill="url(#terrain)" opacity={opacity} style={{mixBlendMode: 'overlay'}} />;
};
