import {Easing, interpolate} from 'remotion';
import type {CameraState} from '../lib/projection';
import {CUES, HOOK_RUSSIA, SCENES} from './timeline';
import {sec} from './video';

type CameraKey = {frame: number} & CameraState & {ease?: (t: number) => number};

const inOut = Easing.inOut(Easing.cubic);
const out = Easing.out(Easing.cubic);
const M = 0; // Mercator
const E = 1; // Equal Earth

/**
 * One continuous camera for the whole film. Each key is the camera at a
 * frame; `ease` shapes the move that ends at that key.
 */
export const CAMERA_KEYS: CameraKey[] = [
  // 1 · Hook: open on the whole world, glide in toward Russia while its
  //     border lights up, then ease down to frame Africa below it.
  //     (Accelerate into the Russia key, decelerate out of it: no stop.)
  {frame: SCENES.hook.from, lon: 12, lat: 24, scale: 205, roll: 0, blend: M},
  {frame: HOOK_RUSSIA, lon: 70, lat: 56, scale: 455, roll: 0, blend: M, ease: Easing.in(Easing.sin)},
  {frame: SCENES.hook.to, lon: 40, lat: 37, scale: 630, roll: 0, blend: M, ease: Easing.out(Easing.sin)},
  // 2 · Numbers: slow pull back.
  {frame: SCENES.numbers.to, lon: 39, lat: 35, scale: 605, roll: 0, blend: M},
  // 3 · Question: pull out to the whole Mercator world.
  {frame: SCENES.question.from + sec(1), lon: 20, lat: 18, scale: 172, roll: -1, blend: M, ease: out},
  {frame: SCENES.question.to, lon: 18, lat: 20, scale: 182, roll: 0, blend: M},
  // 4 · Mercator 1569: push in on the Atlantic.
  {frame: SCENES.mercator.to, lon: -28, lat: 27, scale: 460, roll: 0, blend: M},
  // 5 · Stretch: start at the equator on 20°E, tilt up to the Arctic.
  {frame: SCENES.stretch.from + sec(0.6), lon: 20, lat: 2, scale: 560, roll: 0, blend: M},
  {frame: SCENES.stretch.to - sec(0.5), lon: 20, lat: 70, scale: 560, roll: 0, blend: M},
  // 6 · Africa on the equator.
  {frame: SCENES.africa.from + sec(0.6), lon: 17, lat: -1, scale: 640, roll: 0, blend: M},
  {frame: SCENES.africa.to, lon: 18, lat: -1, scale: 670, roll: 0.6, blend: M},
  // 7 · Russia: tilt up, then pan east across Siberia.
  {frame: SCENES.russia.from + sec(0.6), lon: 55, lat: 62, scale: 470, roll: 0, blend: M},
  {frame: SCENES.russia.to, lon: 100, lat: 64, scale: 470, roll: 0, blend: M},
  // 8 · 60°N: settle on St Petersburg and push in.
  {frame: SCENES.sixty.from + sec(0.7), lon: 30, lat: 60, scale: 690, roll: 0, blend: M},
  {frame: SCENES.sixty.to, lon: 30, lat: 60, scale: 735, roll: 0, blend: M},
  // 9 · Projection change to Equal Earth while pulling back, then into Africa.
  {frame: CUES.morphEnd, lon: 20, lat: 12, scale: 210, roll: 0, blend: E},
  {frame: SCENES.drop.to, lon: 20, lat: -3, scale: 520, roll: 0, blend: E},
  // 10 · Reveal: near-still drift.
  {frame: SCENES.reveal.to, lon: 20, lat: -4, scale: 532, roll: 0, blend: E},
];

const FIELDS = ['lon', 'lat', 'roll', 'blend'] as const;

export const cameraAt = (frame: number): CameraState => {
  const keys = CAMERA_KEYS;
  if (frame <= keys[0].frame) return keys[0];
  const i = keys.findIndex((k) => k.frame >= frame);
  if (i === -1) return keys[keys.length - 1];
  const a = keys[i - 1];
  const b = keys[i];
  const t = interpolate(frame, [a.frame, b.frame], [0, 1], {easing: b.ease ?? inOut});
  const cam = {} as CameraState;
  for (const f of FIELDS) cam[f] = a[f] + (b[f] - a[f]) * t;
  // Zoom in log space so every zoom feels equally fast.
  cam.scale = Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * t);
  // A subtle drift so the frame never sits perfectly still.
  cam.scale *= 1 + 0.004 * Math.sin(frame / 37);
  cam.lon += 0.15 * Math.sin(frame / 53);
  return cam;
};
