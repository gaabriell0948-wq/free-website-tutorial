import {Easing, interpolate} from 'remotion';

export type Key = [frame: number, value: number];

export const smooth = Easing.inOut(Easing.cubic);

/**
 * Keyframed value: eased interpolation between [frame, value] pairs, clamped
 * outside the range. Frames must be strictly increasing.
 */
export const track = (frame: number, keys: Key[], easing: (t: number) => number = smooth) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    {easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

/** 0 → 1 ramp between two frames. */
export const ramp = (frame: number, from: number, to: number, easing = smooth) =>
  track(frame, [
    [from, 0],
    [to, 1],
  ], easing);

/** Fades in at `inAt`, holds, fades out at `outAt` (each over `dur` frames). */
export const window = (frame: number, inAt: number, outAt: number, dur = 8) =>
  Math.min(ramp(frame, inAt, inAt + dur), 1 - ramp(frame, outAt - dur, outAt));
