import type {CameraState} from './projection';

export type CameraKey = {frame: number} & CameraState;

/**
 * Monotone cubic Hermite (Fritsch–Carlson) interpolation: C1-continuous and
 * free of overshoot between keys. Same curve as the Africa film's camera.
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
  m[0] = 0;
  m[n - 1] = 0;
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i];
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1]
    );
  };
};

/**
 * Builds a continuous camera from keys: monotone spline per channel, zoom
 * interpolated in log space, plus the same subtle drift as the Africa film.
 * Keys must have strictly increasing frames.
 */
export const makeCameraRig = (keys: CameraKey[], drift = 1) => {
  const frames = keys.map((k) => k.frame);
  for (let i = 1; i < frames.length; i++) {
    if (frames[i] <= frames[i - 1]) throw new Error(`Camera keys must increase: frame ${frames[i]} after ${frames[i - 1]}`);
  }
  const curve = {
    lon: pchip(frames, keys.map((k) => k.lon)),
    lat: pchip(frames, keys.map((k) => k.lat)),
    logScale: pchip(frames, keys.map((k) => Math.log(k.scale))),
    roll: pchip(frames, keys.map((k) => k.roll)),
    blend: pchip(frames, keys.map((k) => k.blend)),
  };
  return (frame: number): CameraState => {
    const scale = Math.exp(curve.logScale(frame));
    return {
      // Drift in degrees shrinks as the camera zooms in, so it stays subtle.
      lon: curve.lon(frame) + drift * 0.15 * (600 / Math.max(600, scale)) * Math.sin(frame / 53),
      lat: curve.lat(frame),
      scale: scale * (1 + drift * 0.004 * Math.sin(frame / 37)),
      roll: curve.roll(frame),
      blend: Math.min(1, Math.max(0, curve.blend(frame))),
    };
  };
};
