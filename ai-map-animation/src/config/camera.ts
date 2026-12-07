import type {CameraState} from '../lib/projection';
import {CUES, HOOK_RUSSIA, SCENES} from './timeline';
import {sec} from './video';

type CameraKey = {frame: number} & CameraState;

const M = 0; // Mercator
const E = 1; // Equal Earth

/**
 * One continuous camera for the whole film. Keys are interpolated with a
 * monotone cubic spline (below), so the camera flows through each key with
 * continuous velocity, slowing only where a value turns around, and never
 * overshoots (no zoom bounce, no projection blend outside 0–1).
 */
export const CAMERA_KEYS: CameraKey[] = [
  // 1 · Hook: a full-frame world map, glide in toward Russia while its
  //     border lights up, then sweep down to frame Africa beneath it.
  {frame: SCENES.hook.from, lon: 28, lat: 34, scale: 330, roll: -1.2, blend: M},
  {frame: HOOK_RUSSIA, lon: 66, lat: 57, scale: 470, roll: -0.4, blend: M},
  {frame: SCENES.hook.to, lon: 41, lat: 38, scale: 630, roll: 0, blend: M},
  // 2 · Numbers: slow pull back under the bars.
  {frame: SCENES.numbers.to, lon: 39, lat: 35, scale: 600, roll: 0, blend: M},
  // 3 · Question: pull out to the world (still filling the frame).
  {frame: SCENES.question.from + sec(1), lon: 22, lat: 30, scale: 305, roll: -0.8, blend: M},
  {frame: SCENES.question.to, lon: 12, lat: 30, scale: 330, roll: 0, blend: M},
  // 4 · Mercator 1569: drift across to the Atlantic crossing.
  {frame: SCENES.mercator.to, lon: -28, lat: 27, scale: 460, roll: 0, blend: M},
  // 5 · Stretch: settle on the equator at 20°E, then tilt up to the Arctic.
  {frame: SCENES.stretch.from + sec(0.6), lon: 20, lat: 2, scale: 560, roll: 0, blend: M},
  {frame: SCENES.stretch.to - sec(0.5), lon: 20, lat: 70, scale: 560, roll: 0, blend: M},
  // 6 · Africa on the equator: slow push with a gentle roll.
  {frame: SCENES.africa.from + sec(0.6), lon: 17, lat: -8, scale: 640, roll: 0, blend: M},
  {frame: SCENES.africa.to, lon: 19, lat: -8, scale: 690, roll: 0.7, blend: M},
  // 7 · Russia: tilt up, then track east across Siberia.
  {frame: SCENES.russia.from + sec(0.6), lon: 55, lat: 62, scale: 470, roll: 0, blend: M},
  {frame: SCENES.russia.to, lon: 100, lat: 64, scale: 470, roll: 0, blend: M},
  // 8 · 60°N: swing back to St Petersburg and push in.
  {frame: SCENES.sixty.from + sec(0.7), lon: 30, lat: 60, scale: 690, roll: 0, blend: M},
  {frame: SCENES.sixty.to, lon: 30, lat: 60, scale: 735, roll: 0, blend: M},
  // 9 · Projection change to Equal Earth while pulling back, then into Africa.
  {frame: CUES.morphEnd, lon: 20, lat: 8, scale: 330, roll: 0, blend: E},
  {frame: SCENES.drop.to, lon: 20, lat: -3, scale: 520, roll: 0, blend: E},
  // 10 · Reveal, then a slow pull back to close.
  {frame: CUES.finalHeadline, lon: 20, lat: -4, scale: 536, roll: 0, blend: E},
  {frame: SCENES.reveal.to, lon: 20, lat: -4, scale: 505, roll: 0, blend: E},
];

/**
 * Monotone cubic Hermite (Fritsch–Carlson) interpolation: C1-continuous and
 * free of overshoot between keys.
 */
const pchip = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const h = xs.slice(1).map((x, i) => x - xs[i]);
  const d = h.map((hi, i) => (ys[i + 1] - ys[i]) / hi);
  const m = new Array<number>(n);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const w1 = 2 * h[i] + h[i - 1];
      const w2 = h[i] + 2 * h[i - 1];
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  // Ease into the very first key and out of the last.
  m[0] = 0;
  m[n - 1] = 0;
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i];
    const t2 = t * t, t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1]
    );
  };
};

const frames = CAMERA_KEYS.map((k) => k.frame);
const curve = {
  lon: pchip(frames, CAMERA_KEYS.map((k) => k.lon)),
  lat: pchip(frames, CAMERA_KEYS.map((k) => k.lat)),
  logScale: pchip(frames, CAMERA_KEYS.map((k) => Math.log(k.scale))),
  roll: pchip(frames, CAMERA_KEYS.map((k) => k.roll)),
  blend: pchip(frames, CAMERA_KEYS.map((k) => k.blend)),
};

export const cameraAt = (frame: number): CameraState => ({
  // A subtle drift so the frame never sits perfectly still.
  lon: curve.lon(frame) + 0.15 * Math.sin(frame / 53),
  lat: curve.lat(frame),
  // Zoom in log space so every zoom feels equally fast.
  scale: Math.exp(curve.logScale(frame)) * (1 + 0.004 * Math.sin(frame / 37)),
  roll: curve.roll(frame),
  blend: Math.min(1, Math.max(0, curve.blend(frame))),
});
