import React from 'react';
import {useCurrentFrame} from 'remotion';
import {millions} from '../components/format';
import {Headline} from '../components/Headline';
import {STATS} from '../config/stats';
import {COLORS, FONTS} from '../config/theme';
import {CUES, SCENES} from '../config/timeline';
import {ramp, smooth} from '../lib/track';

const MAX_H = 760;
const BASE_Y = 1340;

const Bar: React.FC<{x: number; value: number; grow: number; drain: number; color: string; label: string}> = ({x, value, grow, drain, color, label}) => {
  const h = (MAX_H * value) / STATS.africaKm2.value;
  const shown = value * grow;
  const height = h * grow * (1 - drain);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: x - 110,
          width: 220,
          top: BASE_Y - height,
          height,
          borderRadius: '18px 18px 4px 4px',
          background: `linear-gradient(180deg, ${color} 0%, ${color}AA 100%)`,
          boxShadow: `0 18px 40px rgba(0,0,0,0.55), 0 0 30px ${color}33`,
          opacity: 1 - drain * 0.6,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x - 220,
          width: 440,
          top: BASE_Y - height - 96,
          textAlign: 'center',
          fontFamily: FONTS.headline,
          fontSize: 92,
          letterSpacing: 2,
          color: COLORS.text,
          opacity: Math.min(1, grow * 4) * (1 - drain),
          fontVariantNumeric: 'tabular-nums',
          textShadow: '0 4px 24px rgba(0,0,0,0.7)',
        }}
      >
        {millions(shown)}
        <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 48, marginLeft: 8}}>km²</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: x - 220,
          width: 440,
          top: BASE_Y + 22,
          textAlign: 'center',
          fontFamily: FONTS.body,
          fontWeight: 800,
          fontSize: 42,
          letterSpacing: 6,
          color,
          opacity: Math.min(1, grow * 4) * (1 - drain),
        }}
      >
        {label}
      </div>
    </>
  );
};

/** Two bars, drawn to scale, counting up to the sourced areas. */
export const NumbersScreen: React.FC = () => {
  const f = useCurrentFrame(); // absolute frame (no Sequence offset)
  const from = SCENES.numbers.from;
  const drain = ramp(f, SCENES.numbers.to - 14, SCENES.numbers.to + 4, smooth);
  if (f < from || drain >= 1) return null;
  const ratio = STATS.africaKm2.value / STATS.russiaKm2.value;
  return (
    <>
      <Bar x={330} value={STATS.africaKm2.value} grow={ramp(f, from + 4, from + 40)} drain={drain} color={COLORS.africa} label="AFRICA" />
      <Bar x={750} value={STATS.russiaKm2.value} grow={ramp(f, CUES.numbersRussia, CUES.numbersRussia + 30)} drain={drain} color={COLORS.russia} label="RUSSIA" />
      <Headline inFrame={CUES.numbersRussia + 34} outFrame={SCENES.numbers.to - 4} y={640} x={600} align="left" size={70} enter="stamp" color={COLORS.africa}>
        {`≈ ${ratio.toFixed(1)}×`}
      </Headline>
    </>
  );
};
