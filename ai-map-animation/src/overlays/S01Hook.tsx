import React from 'react';
import {useCurrentFrame} from 'remotion';
import {GeoLabel} from '../components/GeoLabel';
import {Headline, Kicker} from '../components/Headline';
import {COLORS} from '../config/theme';
import {CUES, HOOK_RUSSIA, SCENES} from '../config/timeline';
import {ramp} from '../lib/track';

/** Geo labels for Africa and Russia (frames relative to the film start). */
export const ContinentLabelsGeo: React.FC = () => {
  const f = useCurrentFrame();
  const out = 1 - ramp(f, SCENES.numbers.from, SCENES.numbers.from + 12);
  return (
    <>
      <GeoLabel lon={20} lat={9} text="AFRICA" font="headline" size={86} progress={ramp(f, HOOK_RUSSIA + 22, HOOK_RUSSIA + 38) * out} />
      <GeoLabel lon={62} lat={57} text="RUSSIA" font="headline" size={86} progress={ramp(f, HOOK_RUSSIA - 10, HOOK_RUSSIA + 6) * out} />
    </>
  );
};

/** "RUSSIA > AFRICA?" with the glitch flip on "lie". */
export const HookScreen: React.FC = () => {
  const f = useCurrentFrame();
  const flipped = f >= CUES.hookLie && f < CUES.hookLie + 3;
  const glitch = f >= CUES.hookLie && f < CUES.hookLie + 5;
  const text = `RUSSIA ${flipped ? '<' : '>'} AFRICA?`;
  const head = (dx: number, color: string, opacity = 1) => (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${dx}px)`, opacity, mixBlendMode: dx ? 'screen' : undefined}}>
      <Headline inFrame={CUES.hookBigger} outFrame={SCENES.hook.to} y={330} size={140} enter="stamp" color={color}>
        {text}
      </Headline>
    </div>
  );
  return (
    <>
      <Kicker inFrame={CUES.hookBigger - 6} outFrame={SCENES.hook.to} y={238} accent={COLORS.russia} color={COLORS.text}>
        ON MOST WORLD MAPS
      </Kicker>
      {glitch && head(-14, '#FF2A4F', 0.8)}
      {glitch && head(14, '#00E5FF', 0.8)}
      {head(0, COLORS.text)}
    </>
  );
};
