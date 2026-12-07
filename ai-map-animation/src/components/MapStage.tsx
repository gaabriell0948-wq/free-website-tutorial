import {geoPath} from 'd3-geo';
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import type {GeoData} from '../lib/geo-data';
import {MapContext} from '../lib/map-context';
import {makeProjection, type CameraState} from '../lib/projection';

/**
 * The persistent map surface. Builds the frame's projection from the camera
 * and renders `children` (map layers and geo overlays) inside one SVG with
 * the camera roll applied, so every layer moves together. Screen-space
 * `overlay` content is rendered on top with access to the same context.
 */
export const MapStage: React.FC<{
  camera: CameraState;
  data: GeoData;
  width: number;
  height: number;
  filter?: string;
  /** Geo layers, drawn inside the map SVG (rolled with the camera). */
  children: React.ReactNode;
  /** Screen-space layers that still need the map context. */
  overlay?: React.ReactNode;
}> = ({camera, data, width, height, filter, children, overlay}) => {
  const value = useMemo(() => {
    const projection = makeProjection(camera, width, height);
    return {projection, path: geoPath(projection), camera, data, width, height};
  }, [camera, data, width, height]);

  return (
    <MapContext.Provider value={value}>
      <AbsoluteFill style={{filter}}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="9" />
            </filter>
            <filter id="soft-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
            <radialGradient id="ocean-light" cx="50%" cy="42%" r="70%">
              <stop offset="0%" stopColor="#13263A" />
              <stop offset="100%" stopColor="#0B1622" />
            </radialGradient>
          </defs>
          <g transform={`rotate(${camera.roll} ${width / 2} ${height / 2})`}>{children}</g>
        </svg>
      </AbsoluteFill>
      {overlay}
    </MapContext.Provider>
  );
};
