import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONTS} from '../config/theme';

/**
 * Screen-space headline. Enters at `inFrame` with a stamp (overshoot) or a
 * rise, leaves at `outFrame`. Frames are relative to the parent Sequence.
 */
export const Headline: React.FC<{
  children: React.ReactNode;
  inFrame: number;
  outFrame?: number;
  y: number;
  x?: number;
  size?: number;
  color?: string;
  enter?: 'stamp' | 'rise';
  font?: 'headline' | 'body' | 'serif';
  align?: 'center' | 'left';
  tracking?: number;
  glow?: string;
}> = ({children, inFrame, outFrame, y, x, size = 120, color = COLORS.text, enter = 'rise', font = 'headline', align = 'center', tracking = 4, glow}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < inFrame) return null;
  const s = spring({frame: frame - inFrame, fps, config: enter === 'stamp' ? {damping: 9, stiffness: 220, mass: 0.6} : {damping: 200}});
  const exit = outFrame === undefined ? 0 : interpolate(frame, [outFrame - 8, outFrame], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (exit >= 1) return null;
  const scale = enter === 'stamp' ? interpolate(s, [0, 1], [1.8, 1]) : 1;
  const rise = enter === 'rise' ? (1 - s) * 40 : 0;
  const opacity = Math.min(1, s * 1.5) * (1 - exit);
  const family = font === 'headline' ? FONTS.headline : font === 'serif' ? '"Georgia", "Times New Roman", serif' : FONTS.body;
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: x ?? 0,
        width: x === undefined ? '100%' : undefined,
        transform: `translateY(-50%) translateY(${rise - exit * 20}px) scale(${scale})`,
        transformOrigin: align === 'center' ? 'center' : 'left center',
        textAlign: align,
        opacity,
        color,
        fontFamily: family,
        fontWeight: font === 'body' ? 800 : 400,
        fontSize: size,
        letterSpacing: tracking,
        lineHeight: 1,
        textShadow: `0 6px 28px rgba(0,0,0,0.7)${glow ? `, 0 0 26px ${glow}55` : ''}`,
        whiteSpace: 'pre',
      }}
    >
      {children}
    </div>
  );
};
