import {geoEqualEarthRaw, geoMercatorRaw, geoProjection, type GeoProjection, type GeoRawProjection} from 'd3-geo';

const MAX_MERCATOR_LAT = (85 * Math.PI) / 180;

/**
 * A raw projection that blends Mercator (t = 0) into Equal Earth (t = 1).
 * Both raw projections take radians and return comparable unit ranges, so a
 * linear blend gives a smooth, continuous morph of every coastline.
 */
export const blendedRaw = (t: number): GeoRawProjection => {
  const raw = (lambda: number, phi: number): [number, number] => {
    // Mercator is infinite at the poles: clamp to ±85° like web maps do.
    const [mx, my] = geoMercatorRaw(lambda, Math.max(-MAX_MERCATOR_LAT, Math.min(MAX_MERCATOR_LAT, phi)));
    if (t <= 0) return [mx, my];
    const [ex, ey] = geoEqualEarthRaw(lambda, phi);
    if (t >= 1) return [ex, ey];
    return [mx + (ex - mx) * t, my + (ey - my) * t];
  };
  return raw as GeoRawProjection;
};

export type CameraState = {
  /** Longitude / latitude at the centre of the frame (degrees). */
  lon: number;
  lat: number;
  /** Pixels per projected unit (Mercator: pixels per radian at the equator). */
  scale: number;
  /** Screen roll in degrees, applied by the map renderer. */
  roll: number;
  /** 0 = Mercator, 1 = Equal Earth (equal-area). */
  blend: number;
};

/** Builds the projection for one frame from the camera state. */
export const makeProjection = (cam: CameraState, width: number, height: number): GeoProjection => {
  const p = geoProjection(blendedRaw(cam.blend))
    .rotate([-cam.lon, 0])
    .scale(cam.scale)
    .translate([0, 0])
    .precision(0.35);
  // Rotate in longitude only (keeps Mercator a normal Mercator), then move
  // the requested latitude to the centre of the frame by translating.
  const c = p([cam.lon, cam.lat]) ?? [0, 0];
  p.translate([width / 2 - c[0], height / 2 - c[1]]);
  const m = 400;
  p.clipExtent([
    [-m, -m],
    [width + m, height + m],
  ]);
  return p;
};
