import {geoPath} from 'd3-geo';
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import type {GeoData} from '../lib/geo-data';
import {MapContext} from '../lib/map-context';
import {MapDefs} from './BaseMap';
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
          <MapDefs />
          <g transform={`rotate(${camera.roll} ${width / 2} ${height / 2})`}>{children}</g>
        </svg>
      </AbsoluteFill>
      {overlay}
    </MapContext.Provider>
  );
};
