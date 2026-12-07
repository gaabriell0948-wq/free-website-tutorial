import {sec} from '../config/video';
import {VO_TIMING} from './voiceover-timing';

/** Spoken-word cues measured from the generated voiceover (seconds). */
const VO = VO_TIMING.cues;

/** Storyboard scenes, in frames ([from, to) at 30 fps). */
export const SCENES = {
  hook: {from: sec(0), to: sec(VO.night)},
  cities: {from: sec(VO.night), to: sec(11.6)},
  capitals: {from: sec(11.6), to: sec(15.9)},
  strip: {from: sec(15.9), to: sec(24.4)},
  interior: {from: sec(24.4), to: sec(30.8)},
  close: {from: sec(30.8), to: sec(35)},
} as const;

/** Word-level cues (frames), locked to the narration. */
export const CUES = {
  areaNumber: sec(VO.areaNumber),
  night: sec(VO.night),
  city: {
    sydney: sec(VO.sydney),
    melbourne: sec(VO.melbourne),
    brisbane: sec(VO.brisbane),
    perth: sec(VO.perth),
    adelaide: sec(VO.adelaide),
    // The smaller capitals light up together after the five are named.
    canberra: sec(VO.adelaide + 0.9),
    hobart: sec(VO.adelaide + 1.05),
    darwin: sec(VO.adelaide + 1.2),
  } as Record<string, number>,
  allCoast: sec(VO.allCoast),
  twoInThree: sec(VO.twoInThree),
  stripDraw: sec(VO.stripDraw),
  stripDone: sec(VO.stripDraw + 2.2),
  zoomIn: sec(17.9),
  zoomOut: sec(20.9),
  eightyFive: sec(VO.eightyFive),
  eleven: sec(VO.eleven),
  seventy: sec(VO.seventy),
  twoPercent: sec(VO.twoPercent),
  finalHeadline: sec(VO.finalHeadline),
} as const;
