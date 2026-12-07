import React from 'react';
import {Audio, interpolate, Sequence, staticFile, useVideoConfig} from 'remotion';
import {sec} from '../config/video';
import {CITIES} from './stats';
import {CUES, SCENES as S} from './timeline';
import {VO_TIMING} from './voiceover-timing';

/**
 * Voiceover, music bed and sound effects for the Australia film, placed from
 * the same cues as the visuals. Reuses the Africa film's synthesised sound
 * library (public/audio/sfx, built by scripts/build-sfx.mjs).
 */
const MIX = {voice: 1.0, bed: 0.32, bedUnderVoice: 0.14, sfx: 0.55};

const sfx = (name: string) => staticFile(`audio/sfx/${name}.wav`);

const Sfx: React.FC<{name: string; at: number; volume?: number; cutAt?: number}> = ({name, at, volume = 1, cutAt}) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={cutAt === undefined ? undefined : Math.max(1, Math.round(cutAt - at))} layout="none" name={`sfx: ${name}`}>
    <Audio src={sfx(name)} volume={volume * MIX.sfx} />
  </Sequence>
);

const ticks = (from: number, to: number, n: number) => Array.from({length: n}, (_, i) => from + (to - from) * Math.sqrt(i / n));

const VO_FRAMES = VO_TIMING.segments.map((s) => [sec(s.start), sec(s.end)] as const);

const bedVolume = (f: number) => {
  const duck = VO_FRAMES.some(([a, b]) => f >= a - 6 && f <= b + 8) ? MIX.bedUnderVoice : MIX.bed;
  // Fade out under the last two seconds after the boom.
  const end = interpolate(f, [sec(33.2), sec(35)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return duck * end;
};

export const AustraliaSoundtrack: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  return (
    <>
      <Audio src={sfx('music-bed')} volume={bedVolume} name="music bed" />
      {VO_TIMING.segments.map((s) => (
        <Sequence key={s.id} from={sec(s.start)} layout="none" name={`vo: ${s.id}`}>
          <Audio src={staticFile(s.file)} volume={MIX.voice} />
        </Sequence>
      ))}

      {/* 1 · Hook */}
      <Sfx name="sub-hit" at={0} volume={0.7} />
      <Sfx name="whoosh-slow" at={sec(0.2)} volume={0.55} />
      {ticks(CUES.areaNumber, CUES.areaNumber + 22, 9).map((f, i) => (
        <Sfx key={`ta${i}`} name="tick" at={f} volume={0.3} />
      ))}
      <Sfx name="stamp" at={CUES.areaNumber + 24} volume={0.5} />

      {/* 2 · Night falls, cities ignite */}
      <Sfx name="reverse-swell" at={CUES.night - 14} volume={0.4} />
      <Sfx name="swell" at={CUES.night} volume={0.35} />
      {CITIES.filter((c) => c.major).map((c, i) => (
        <React.Fragment key={c.id}>
          <Sfx name="pop" at={CUES.city[c.id]} volume={0.4} />
          <Sfx name={i % 2 ? 'chime-2' : 'chime-1'} at={CUES.city[c.id] + 1} volume={0.22} />
        </React.Fragment>
      ))}
      {['canberra', 'hobart', 'darwin'].map((id) => (
        <Sfx key={id} name="pop" at={CUES.city[id]} volume={0.22} />
      ))}
      <Sfx name="stamp" at={CUES.allCoast - 16} volume={0.6} />

      {/* 3 · Capitals */}
      <Sfx name="whoosh" at={S.capitals.from - 4} volume={0.4} />
      {ticks(CUES.twoInThree - 10, CUES.twoInThree + 18, 11).map((f, i) => (
        <Sfx key={`tc${i}`} name="tick" at={f} volume={0.32} />
      ))}
      <Sfx name="thunk" at={CUES.twoInThree + 20} volume={0.75} />

      {/* 4 · The strip: a riser under the sweep, a dive, two numbers */}
      <Sfx name="riser" at={CUES.stripDraw - 4} cutAt={CUES.stripDone + 6} volume={0.45} />
      <Sfx name="chime-1" at={CUES.stripDone} volume={0.4} />
      <Sfx name="whoosh-fast" at={CUES.zoomIn - 8} volume={0.5} />
      <Sfx name="quill" at={CUES.zoomIn + sec(1.0)} volume={0.35} />
      {ticks(CUES.eightyFive - 6, CUES.eightyFive + 20, 10).map((f, i) => (
        <Sfx key={`te${i}`} name="tick" at={f} volume={0.3} />
      ))}
      <Sfx name="thunk" at={CUES.eightyFive + 21} volume={0.75} />
      <Sfx name="whoosh-slow" at={CUES.zoomOut - 4} volume={0.45} />
      {ticks(CUES.eleven - 6, CUES.eleven + 20, 8).map((f, i) => (
        <Sfx key={`tl${i}`} name="tick" at={f} volume={0.3} />
      ))}
      <Sfx name="thunk" at={CUES.eleven + 21} volume={0.75} />

      {/* 5 · Interior: hot wind */}
      <Sfx name="ship-wind" at={CUES.seventy - 8} volume={0.4} />
      <Sfx name="thunk" at={CUES.seventy + 30} volume={0.6} />
      <Sfx name="pop" at={CUES.twoPercent + 12} volume={0.45} />

      {/* 6 · Close */}
      <Sfx name="whoosh-slow" at={S.close.from} volume={0.4} />
      <Sfx name="boom" at={CUES.finalHeadline - 16} cutAt={durationInFrames} volume={0.85} />
    </>
  );
};
