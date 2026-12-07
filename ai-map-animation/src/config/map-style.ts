import type {HighlightStyle} from '../components/HighlightShape';
import {ramp, track, window} from '../lib/track';
import {CUES, HOOK_RUSSIA, SCENES as S} from './timeline';

export type MapStyle = {
  land: number;
  graticule: number;
  /** Darkening layer over the map (0–1). */
  dim: number;
  /** Sepia "1569" treatment (0–1). */
  sepia: number;
  /** RGB-split glitch (0–1). */
  glitch: number;
  africa: HighlightStyle;
  russia: HighlightStyle;
};

/** How the map itself looks at every frame of the storyboard. */
export const mapStyleAt = (f: number): MapStyle => {
  const sepia = Math.min(ramp(f, S.mercator.from - 15, S.mercator.from + 5), 1 - ramp(f, S.mercator.to - 15, S.mercator.to + 5));
  const pulse = (at: number) => Math.exp(-(((f - at) / 6) ** 2));

  const africaFill = track(f, [
    [0, 0.12],
    [HOOK_RUSSIA + 4, 0.12],
    [S.hook.to - 6, 1],
    [S.numbers.from, 1],
    [S.numbers.from + 15, 0.5],
    [S.question.from, 0.5],
    [S.question.from + 12, 0.85],
    [S.mercator.from, 0.85],
    [S.mercator.from + 15, 0.5],
    [S.mercator.to - 10, 0.5],
    [S.mercator.to + 10, 0.22],
    [S.stretch.to - 15, 0.22],
    [S.africa.from + 10, 1],
    [S.africa.to - 5, 1],
    [S.russia.from + 15, 0.45],
    [S.sixty.to, 0.45],
    [CUES.morphEnd, 0.95],
  ]);
  const russiaFill = track(f, [
    [0, 0.12],
    [12, 0.12],
    [HOOK_RUSSIA, 1],
    [S.numbers.from, 1],
    [S.numbers.from + 15, 0.5],
    [S.question.from, 0.5],
    [S.question.from + 12, 0.85],
    [S.mercator.from, 0.85],
    [S.mercator.from + 15, 0.5],
    [S.mercator.to - 10, 0.5],
    [S.mercator.to + 10, 0.22],
    [S.stretch.to - 15, 0.22],
    [S.africa.from + 10, 0.4],
    [S.russia.from, 0.4],
    [S.russia.from + 12, 1],
    [S.sixty.to, 1],
    [CUES.russiaLift, 0.85],
    // The original turns into a faint "ghost" once the true-size copy lifts off.
    [CUES.russiaLift + 20, 0.1],
  ]);

  return {
    land: track(f, [
      [S.numbers.from, 1],
      [S.numbers.from + 15, 0.65],
      [S.numbers.to - 10, 0.65],
      [S.question.from, 1],
      [S.africa.from, 1],
      [S.africa.from + 12, 0.55],
      [S.africa.to, 0.55],
      [S.russia.from + 12, 1],
      [S.reveal.from, 1],
      [S.reveal.from + 20, 0.6],
    ]),
    graticule: track(f, [
      [0, 0.8],
      [HOOK_RUSSIA, 0.3],
      [S.hook.to, 0],
      [S.question.from, 0],
      [S.question.from + 20, 1],
      [S.sixty.to, 1],
      [CUES.morphEnd, 0.6],
    ]),
    dim: window(f, S.numbers.from + 2, S.numbers.to - 4, 14) * 0.45,
    sepia,
    glitch: f >= CUES.hookLie && f < CUES.hookLie + 5 ? 1 : 0,
    africa: {
      fill: africaFill,
      glow:
        track(f, [
          [0, 0],
          [HOOK_RUSSIA + 4, 0],
          [S.hook.to - 4, 0.55],
          [S.numbers.to - 8, 0.55],
          [S.question.from, 0.3],
          [S.africa.from, 0.3],
          [S.africa.from + 12, 1],
          [S.africa.to, 1],
          [S.russia.from + 10, 0.25],
          [CUES.morphEnd, 0.4],
          [CUES.finalHeadline - 6, 0.4],
          [CUES.finalHeadline + 6, 1],
        ]) *
        (1 - sepia),
      trace: ramp(f, HOOK_RUSSIA + 2, S.hook.to - 2),
      line: 1 - 0.6 * sepia,
    },
    russia: {
      fill: russiaFill,
      glow:
        (track(f, [
          [0, 0],
          [8, 0],
          [HOOK_RUSSIA, 0.7],
          [S.hook.to, 0.45],
          [S.numbers.to - 8, 0.45],
          [S.question.from, 0.3],
          [S.russia.from, 0.25],
          [S.russia.from + 12, 0.9],
          [S.sixty.to, 0.9],
          [CUES.russiaLift + 10, 0],
        ]) +
          0.35 * pulse(HOOK_RUSSIA + 2)) *
        (1 - sepia),
      trace: f < S.russia.from ? ramp(f, 4, HOOK_RUSSIA + 2) : ramp(f, S.russia.from + 2, S.russia.to - 4),
      line: track(f, [[CUES.russiaLift, 1], [CUES.russiaLift + 20, 0.55]]),
    } satisfies HighlightStyle,
  };
};
