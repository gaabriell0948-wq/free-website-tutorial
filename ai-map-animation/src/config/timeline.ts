import {sec} from './video';

/** Storyboard scenes, in frames ([from, to) at 30 fps). */
export const SCENES = {
  hook: {from: sec(0), to: sec(3)},
  numbers: {from: sec(3), to: sec(8)},
  question: {from: sec(8), to: sec(10)},
  mercator: {from: sec(10), to: sec(13)},
  stretch: {from: sec(13), to: sec(18)},
  africa: {from: sec(18), to: sec(21)},
  russia: {from: sec(21), to: sec(23)},
  sixty: {from: sec(23), to: sec(27)},
  drop: {from: sec(27), to: sec(31)},
  reveal: {from: sec(31), to: sec(35)},
} as const;

export type SceneName = keyof typeof SCENES;

/** Hook camera beat: arrival over Russia, before easing down to Africa. */
export const HOOK_RUSSIA = sec(1.4);

/** Word-level cues inside the voiceover. */
export const CUES = {
  hookBigger: sec(1.2),
  hookLie: sec(2.3),
  numbersRussia: sec(5.6),
  morphStart: sec(27),
  morphEnd: sec(28.2),
  russiaLift: sec(28.2),
  russiaLand: sec(30.2),
  revealPause: sec(31),
  canada: sec(32.4),
  india: sec(33.2),
  finalHeadline: sec(33.9),
} as const;
