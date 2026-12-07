import {Easing} from 'remotion';
import {ramp, track} from '../lib/track';
import {CUES, SCENES} from './timeline';
import {sec} from '../config/video';

export type AuStyle = {
  /** Neutral land (other countries) opacity. */
  land: number;
  graticule: number;
  /** Outline draw-on, 0–1. */
  trace: number;
  /** Daylight ochre fill, 0–1. */
  fill: number;
  /** 0 = day, 1 = night. */
  night: number;
  /** State borders opacity. */
  borders: number;
  /** Coastal strip sweep progress, 0–1, and its opacity. */
  strip: number;
  stripOpacity: number;
  /** Interior desert warmth, 0–1. */
  interior: number;
  /** Lights: 0–1 multiplier on every city glow. */
  lights: number;
};

const out = Easing.out(Easing.cubic);

export const auStyleAt = (f: number): AuStyle => {
  const night = ramp(f, CUES.night - 4, CUES.night + 18);
  return {
    land: track(f, [
      [0, 1],
      [CUES.night, 1],
      [CUES.night + 20, 0.6],
    ]),
    graticule: 1 - ramp(f, sec(1.5), sec(3.2)),
    trace: ramp(f, sec(0.3), sec(2.9), Easing.inOut(Easing.quad)),
    fill: ramp(f, sec(1.4), sec(3.0)),
    night,
    borders: track(f, [
      [sec(1.8), 0],
      [sec(2.8), 0.55],
      [CUES.night, 0.55],
      [CUES.night + 18, 0.22],
    ]),
    strip: ramp(f, CUES.stripDraw, CUES.stripDone, Easing.inOut(Easing.sin)),
    stripOpacity: 1 - 0.25 * ramp(f, CUES.seventy, CUES.seventy + 30),
    interior: ramp(f, CUES.seventy - 6, CUES.seventy + 34, out),
    lights: 1 - 0.0 * ramp(f, SCENES.close.from, SCENES.close.to),
  };
};
