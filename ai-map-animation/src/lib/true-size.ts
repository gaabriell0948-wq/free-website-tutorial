import type {Geometry, MultiPolygon, Polygon, Position} from 'geojson';
import {geoCentroid, geoInterpolate, geoRotation} from 'd3-geo';

type Shape = {type: 'Feature'; properties: unknown; geometry: Polygon | MultiPolygon};

const mapCoords = (g: Polygon | MultiPolygon, fn: (p: Position) => Position): Polygon | MultiPolygon =>
  g.type === 'Polygon'
    ? {type: 'Polygon', coordinates: g.coordinates.map((ring) => ring.map(fn))}
    : {type: 'MultiPolygon', coordinates: g.coordinates.map((poly) => poly.map((ring) => ring.map(fn)))};

/**
 * Moves a shape across the sphere without changing its true size.
 *
 * The shape is rotated on the globe so that its centroid travels along the
 * great circle towards `target`; `spin` turns it around its own centre
 * (degrees). Drawn with an equal-area projection, the moved shape always
 * covers its real area. This is the same technique as thetruesize.com.
 */
export const moveOnSphere = (
  shape: Shape,
  target: [number, number],
  progress: number,
  spin = 0,
): Geometry => {
  const from = geoCentroid(shape as never) as [number, number];
  const at = geoInterpolate(from, target)(progress);
  const toOrigin = geoRotation([-from[0], -from[1], spin * progress]);
  const fromOrigin = geoRotation([-at[0], -at[1]]);
  return mapCoords(shape.geometry, (p) => fromOrigin.invert(toOrigin([p[0], p[1]])));
};
