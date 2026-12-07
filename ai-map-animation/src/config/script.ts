import {VO_TIMING} from './voiceover-timing';

// The 87-word voiceover from the script, as generated and timed by
// scripts/build-voiceover.py (captions use the script's own wording).
export type VoiceoverLine = {from: number; to: number; text: string};

export const VOICEOVER: VoiceoverLine[] = VO_TIMING.segments.map((s) => ({from: s.start, to: s.end, text: s.text}));
