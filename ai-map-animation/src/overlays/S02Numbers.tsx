import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Kicker} from '../components/Headline';
import {Odometer} from '../components/Odometer';
import {AFRICA_MINUS_RUSSIA_KM2, STATS} from '../config/stats';
import {COLORS, FONTS} from '../config/theme';
import {CUES, SCENES} from '../config/timeline';
import {ramp, smooth} from '../lib/track';

const MAX_H = 760;
const BASE_Y = 1340;
const AFRICA_X = 330;
const RUSSIA_X = 750;
const BAR_W = 220;
const px = (km2: number) => (MAX_H * km2) / STATS.africaKm2.value;
const countEase = Easing.out(Easing.cubic);

const Bar: React.FC<{x: number; value: number; grow: number; drain: number; color: string; label: string}> = ({x, value, grow, drain, color, label}) => {
  const height = px(value) * grow * (1 - drain);
  const show = Math.min(1, grow * 4) * (1 - Math.min(1, drain * 2.5));
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: x - BAR_W / 2,
          width: BAR_W,
          top: BASE_Y - height,
          height,
          borderRadius: '14px 14px 3px 3px',
          background: `linear-gradient(180deg, ${color} 0%, ${color}D0 60%, ${color}99 100%)`,
          boxShadow: `0 18px 40px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.35)`,
          opacity: 1 - drain * 0.6,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x - 220,
          width: 440,
          top: BASE_Y - height - 100,
          textAlign: 'center',
          opacity: show,
          textShadow: '0 4px 24px rgba(0,0,0,0.7)',
        }}
      >
        <Odometer
          value={(Math.round(value / 1e5) / 10) * grow}
          decimals={1}
          size={92}
          color={COLORS.text}
          suffix={<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 40, marginLeft: 10, marginTop: 8}}>M km²</span>}
        />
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
          fontSize: 40,
          letterSpacing: 8,
          color,
          opacity: show,
        }}
      >
        {label}
      </div>
    </>
  );
};

/**
 * Two bars drawn to scale on a 10M km² grid, counting up to the sourced
 * areas. Then the gap is outlined above Russia's bar: the 13.3M km² that
 * Canada and India will fill at the end of the film.
 */
export const NumbersScreen: React.FC = () => {
  const f = useCurrentFrame();
  const from = SCENES.numbers.from;
  const drain = ramp(f, SCENES.numbers.to - 16, SCENES.numbers.to - 1, smooth);
  if (f < from || drain >= 1) return null;
  const grid = ramp(f, from, from + 12) * (1 - drain);
  const gap = ramp(f, CUES.numbersRussia + 32, CUES.numbersRussia + 46, Easing.out(Easing.cubic)) * (1 - Math.min(1, drain * 2));
  const gapH = px(AFRICA_MINUS_RUSSIA_KM2);
  const gapTop = BASE_Y - MAX_H;
  return (
    <>
      <Kicker inFrame={from + 2} outFrame={SCENES.numbers.to - 6} y={300} accent={COLORS.africa} color={COLORS.text}>
        TOTAL LAND AREA
      </Kicker>
      {/* Scale grid: 10, 20 and 30 million km² */}
      {[10, 20, 30].map((m) => (
        <div key={m} style={{position: 'absolute', left: 120, right: 120, top: BASE_Y - px(m * 1e6), height: 0, borderTop: '1px dashed rgba(244,241,234,0.22)', opacity: grid}}>
          <span style={{position: 'absolute', left: 0, top: -30, fontFamily: FONTS.body, fontWeight: 600, fontSize: 22, color: COLORS.muted}}>{m}M</span>
        </div>
      ))}
      <div style={{position: 'absolute', left: 120, right: 120, top: BASE_Y, height: 2, background: 'rgba(244,241,234,0.5)', opacity: grid}} />
      <Bar x={AFRICA_X} value={STATS.africaKm2.value} grow={interpolate(f, [from + 4, from + 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: countEase})} drain={drain} color={COLORS.africa} label="AFRICA" />
      <Bar x={RUSSIA_X} value={STATS.russiaKm2.value} grow={interpolate(f, [CUES.numbersRussia, CUES.numbersRussia + 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: countEase})} drain={drain} color={COLORS.russia} label="RUSSIA" />
      {/* The missing piece above Russia's bar */}
      {gap > 0 && (
        <div
          style={{
            position: 'absolute',
            left: RUSSIA_X - BAR_W / 2,
            width: BAR_W,
            top: gapTop + gapH * (1 - gap),
            height: gapH * gap,
            border: `3px dashed ${COLORS.africa}`,
            borderBottom: 'none',
            borderRadius: '14px 14px 0 0',
            background: `repeating-linear-gradient(135deg, ${COLORS.africa}22 0 10px, transparent 10px 22px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingTop: 34,
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          <div style={{fontFamily: FONTS.headline, fontSize: 70, color: COLORS.africa, lineHeight: 1, opacity: gap}}>
            +{(AFRICA_MINUS_RUSSIA_KM2 / 1e6).toFixed(1)}M
          </div>
          <div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: COLORS.text, opacity: gap, marginTop: 6}}>km² MORE</div>
        </div>
      )}
    </>
  );
};
