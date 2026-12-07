import type {GeoPath, GeoPermissibleObjects, GeoProjection} from 'd3-geo';
import {createContext, useContext} from 'react';
import type {GeoData} from './geo-data';
import type {CameraState} from './projection';

export type MapContextValue = {
  projection: GeoProjection;
  path: GeoPath<unknown, GeoPermissibleObjects>;
  camera: CameraState;
  data: GeoData;
  width: number;
  height: number;
};

export const MapContext = createContext<MapContextValue | null>(null);

/** Access the current frame's projection, path generator, camera and data. */
export const useMap = (): MapContextValue => {
  const ctx = useContext(MapContext);
  if (!ctx) throw new Error('useMap() must be used inside <MapStage>');
  return ctx;
};
