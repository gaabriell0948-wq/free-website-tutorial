import React from 'react';
import {Audio, interpolate, Sequence, staticFile, useVideoConfig} from 'remotion';
import {cameraAt} from '../config/camera';
import {CUES, SCENES as S} from '../config/timeline';
import {sec} from '../config/video';
import {VO_TIMING} from '../config/voiceover-timing';

/**
 * The full soundtrack: voiceover, music bed and sound effects, all placed
 * from the same scene and cue constants as the visuals, so sound and
 * picture can never drift apart. Assets are built by
 * scripts/build-voiceover.py and scripts/build-sfx.mjs.
 */

const MIX = {
  voice: 1.0,
  bed: 0.32,
  bedUnderVoice: 0.14,
  sfx: 0.55,
};

const sfx = (name: string) => staticFile(`audio/sfx/${name}.wav`);

const Sfx: React.FC<{name: string; at: number; volume?: number; cutAt?: number}> = ({name, at, volume = 1, cutAt}) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={cutAt === undefined ? undefined : Math.max(1, Math.round(cutAt - at))} layout="none" name={`sfx: ${name}`}>
    <Audio src={sfx(name)} volume={volume * MIX.sfx} />
  </Sequence>
);

/** Counter ticks that speed up as the number approaches its final value. */
const ticks = (from: number, to: number, count: number) =>
  Array.from({length: count}, (_, i) => from + (to - from) * Math.sqrt(i / count));

/** First frame at which a Tissot circle at `lat` is half grown (mirrors S05). */
const tissotFrame = (lat: number, i: number) => {
  for (let f = S.stretch.from; f < S.stretch.to; f++) {
    const byCamera = (cameraAt(f).lat - lat + 14) / 10;
    if (byCamera >= 0.5 && f >= S.stretch.from + 10 + i * 3) return f;
  }
  return null;
};

const VO_FRAMES = VO_TIMING.segments.map((s) => [sec(s.start), sec(s.end)] as const);

/** Music bed level: ducked under the voice, with the storyboard's silences. */
const bedVolume = (f: number) => {
  const duck = VO_FRAMES.some(([a, b]) => f >= a - 6 && f <= b + 8) ? MIX.bedUnderVoice : MIX.bed;
  // Hard cut to silence before the projection change, swell back after.
  const cut = interpolate(f, [S.sixty.to - 11, S.sixty.to - 10, S.sixty.to + 2, CUES.morphEnd], [1, 0, 0, 1.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // Total silence in the pause before "for Canada and India combined".
  const revealB = sec(VO_TIMING.segments[VO_TIMING.segments.length - 1].start);
  const pause = interpolate(f, [revealB - 18, revealB - 14, revealB + 2, revealB + 14], [1, 0, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // Quieter under the 1569 ship and wind.
  const sepia = interpolate(f, [S.mercator.from - 10, S.mercator.from, S.mercator.to, S.mercator.to + 10], [1, 0.6, 0.6, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return duck * cut * pause * sepia;
};

export const Soundtrack: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  const tissot = [-30, 0, 30, 60, 75].map((lat, i) => tissotFrame(lat, i)).filter((f): f is number => f !== null);
  return (
    <>
      {/* Music bed */}
      <Audio src={sfx('music-bed')} volume={bedVolume} name="music bed" />

      {/* Voiceover */}
      {VO_TIMING.segments.map((s) => (
        <Sequence key={s.id} from={sec(s.start)} layout="none" name={`vo: ${s.id}`}>
          <Audio src={staticFile(s.file)} volume={MIX.voice} />
        </Sequence>
      ))}

      {/* 1 · Hook */}
      <Sfx name="sub-hit" at={0} volume={0.7} />
      <Sfx name="whoosh-slow" at={sec(0.25)} volume={0.55} />
      <Sfx name="stamp" at={CUES.hookBigger} volume={0.5} />
      <Sfx name="glitch" at={CUES.hookLie} volume={0.55} />

      {/* 2 · Numbers: accelerating ticks, a thunk when each counter stops */}
      {ticks(S.numbers.from + 4, S.numbers.from + 38, 12).map((f, i) => (
        <Sfx key={`ta${i}`} name="tick" at={f} volume={0.35} />
      ))}
      <Sfx name="thunk" at={S.numbers.from + 40} volume={0.8} />
      {ticks(CUES.numbersRussia, CUES.numbersRussia + 28, 10).map((f, i) => (
        <Sfx key={`tr${i}`} name="tick" at={f} volume={0.35} />
      ))}
      <Sfx name="thunk" at={CUES.numbersRussia + 30} volume={0.8} />
      <Sfx name="pop" at={CUES.numbersRussia + 34} volume={0.5} />
      <Sfx name="liquid-drain" at={S.numbers.to - 14} volume={0.45} />

      {/* 3 · Question */}
      <Sfx name="whoosh" at={S.question.from - 2} volume={0.5} />
      <Sfx name="stamp" at={S.question.from + 12} volume={0.6} />

      {/* 4 · Mercator 1569 */}
      <Sfx name="ship-wind" at={S.mercator.from - 8} volume={0.6} />
      <Sfx name="quill" at={S.mercator.from + 15} volume={0.3} />

      {/* 5 · Stretch: a rubber-band stretch as each circle inflates */}
      {tissot.map((f, i) => (
        <Sfx key={`st${i}`} name="stretch" at={f} volume={0.35 + i * 0.05} />
      ))}
      <Sfx name="whoosh-fast" at={S.stretch.to - 16} volume={0.55} />

      {/* 6 · Africa */}
      <Sfx name="swell" at={S.africa.from} volume={0.35} />
      <Sfx name="whoosh" at={S.africa.to - 8} volume={0.45} />

      {/* 7–8 · Russia, then the build to "four times too big" */}
      <Sfx name="riser" at={S.russia.from} cutAt={S.sixty.to - 10} volume={0.55} />
      {[30, 36, 42].map((d) => (
        <Sfx key={`city${d}`} name="pop" at={S.sixty.from + d} volume={0.35} />
      ))}
      <Sfx name="stamp" at={CUES.sixtyFour} volume={0.65} />

      {/* 9 · Projection change and true-size drop */}
      <Sfx name="reverse-swell" at={S.sixty.to - 4} volume={0.55} />
      <Sfx name="deflate" at={CUES.morphStart} volume={0.75} />
      <Sfx name="lift" at={CUES.russiaLift} volume={0.6} />
      <Sfx name="land-thud" at={CUES.russiaLand - 2} volume={0.9} />
      {ticks(CUES.russiaLand, CUES.russiaLand + 20, 8).map((f, i) => (
        <Sfx key={`tp${i}`} name="tick" at={f} volume={0.3} />
      ))}

      {/* 10 · Reveal */}
      <Sfx name="chime-1" at={CUES.canada} volume={0.5} />
      <Sfx name="chime-2" at={CUES.india} volume={0.5} />
      <Sfx name="boom" at={CUES.finalHeadline - 1} cutAt={durationInFrames} volume={0.85} />
    </>
  );
};
