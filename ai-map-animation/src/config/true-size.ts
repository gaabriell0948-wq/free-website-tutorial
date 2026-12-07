import {CUES} from './timeline';
import {sec} from './video';

/**
 * Where each country is dropped onto Africa (centroid target, degrees) and
 * how much it turns on the way (degrees). Areas are preserved because the
 * shapes are rotated on the sphere and drawn in an equal-area projection.
 */
export const DROPS = {
  russia: {target: [21, 9] as [number, number], spin: 0, from: CUES.russiaLift, to: CUES.russiaLand},
  canada: {target: [24, -14] as [number, number], spin: 0, from: CUES.canada - sec(0.5), to: CUES.canada + sec(0.15)},
  india: {target: [40, -2] as [number, number], spin: 0, from: CUES.india - sec(0.45), to: CUES.india + sec(0.15)},
};
