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
      {/* Fine ocean grain, so open water never reads as a flat fill. */}
      <filter id="ocean-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.02 0.035" numOctaves="3" seed="5" stitchTiles="stitch" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.75  0 0 0 0 1  0 0 0 0.9 -0.35" />
      </filter>
      <pattern id="ocean-tex" patternUnits="userSpaceOnUse" width={TILE} height={TILE} patternTransform={`translate(${origin[0]} ${origin[1]}) scale(${k})`}>
        <rect width={TILE} height={TILE} filter="url(#ocean-grain)" />
      </pattern>
      <filter id="shelf" x="-5%" y="-5%" width="110%" height="110%">
        <feGaussianBlur stdDeviation="10" />
      </filter>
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
  const landD = path(data.land) ?? '';
  const rim = camera.blend * Math.max(0, Math.min(1, (380 - camera.scale) / 140));
  return (
    <g>
      <rect width={width} height={height} fill={COLORS.ocean} />
      {/* Atmosphere rim, only once the map is a rounded (equal-area) world. */}
      {/* Atmosphere rim: only while the whole equal-area world is in view. */}
      {rim > 0.01 && <path d={sphere} fill="none" stroke="#3F7FB8" strokeWidth={26} strokeOpacity={0.28 * rim} filter="url(#glow)" />}
      <path d={sphere} fill="url(#ocean-light)" />
      <path d={sphere} fill="url(#ocean-tex)" opacity={0.18 * (1 - sepia)} />
      {/* Shallow continental shelf: a soft lighter halo along every coast. */}
      <path d={landD} fill="none" stroke="#2D5A82" strokeWidth={camera.scale > 400 ? 16 : 9} strokeOpacity={0.45 * (1 - sepia)} filter="url(#shelf)" />
      {sepia > 0 && <rect width={width} height={height} fill={PARCHMENT.paper} opacity={sepia} />}
      {graticuleOpacity > 0.01 && (
        <path d={path(graticule) ?? ''} fill="none" stroke={mix(COLORS.guide, PARCHMENT.ink, sepia)} strokeOpacity={(0.1 + 0.15 * sepia) * graticuleOpacity} strokeWidth={1} />
      )}
      {/* Soft drop shadow under every landmass for depth. */}
      <path d={landD} fill="#000" fillOpacity={0.55 * (1 - 0.7 * sepia)} transform="translate(5 9)" filter="url(#land-shadow)" />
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

/**
 * Surface detail over all land, drawn above the highlights: relief texture,
 * lakes and major rivers (Natural Earth 1:50m). Rivers thicken slightly as
 * the camera zooms in, so they stay hair-thin on the world view.
 */
export const TerrainOverlay: React.FC<{opacity?: number; sepia?: number}> = ({opacity = 0.16, sepia = 0}) => {
  const {path, data, camera} = useMap();
  const water = mix('#5E8FBF', PARCHMENT.border, sepia);
  const riverW = Math.max(0.5, Math.min(1.6, camera.scale / 420));
  return (
    <g>
      <path d={path(data.land) ?? ''} fill="url(#terrain)" opacity={opacity} style={{mixBlendMode: 'overlay'}} />
      <path d={path(data.lakes) ?? ''} fill={mix(COLORS.ocean, PARCHMENT.paper, sepia)} stroke={water} strokeOpacity={0.5} strokeWidth={0.6} />
      <path d={path(data.rivers) ?? ''} fill="none" stroke={water} strokeOpacity={0.55} strokeWidth={riverW} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};
