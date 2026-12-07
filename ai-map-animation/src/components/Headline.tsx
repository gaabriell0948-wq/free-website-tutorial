import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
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
  enter?: 'stamp' | 'rise' | 'reveal';
  font?: 'headline' | 'body' | 'serif';
  align?: 'center' | 'left';
  tracking?: number;
  glow?: string;
  /** Frames between letters for the 'reveal' entrance. */
  stagger?: number;
}> = ({children, inFrame, outFrame, y, x, size = 120, color = COLORS.text, enter = 'rise', font = 'headline', align = 'center', tracking = 4, glow, stagger = 1.1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < inFrame) return null;
  const s = spring({frame: frame - inFrame, fps, config: enter === 'stamp' ? {damping: 9, stiffness: 220, mass: 0.6} : {damping: 200}});
  const exit = outFrame === undefined ? 0 : interpolate(frame, [outFrame - 8, outFrame], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (exit >= 1) return null;
  // A restrained stamp (1.25×) so wide headlines never clip the frame edges.
  const scale = enter === 'stamp' ? interpolate(s, [0, 1], [1.25, 1]) : 1;
  const rise = enter === 'rise' ? (1 - s) * 40 : 0;
  const opacity = (enter === 'reveal' ? 1 : Math.min(1, s * 1.5)) * (1 - exit);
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
      {enter === 'reveal' && typeof children === 'string' ? <MaskReveal text={children} frame={frame - inFrame} fps={fps} stagger={stagger} /> : children}
    </div>
  );
};

/** Letters rise into place from behind a mask, one after another. */
const MaskReveal: React.FC<{text: string; frame: number; fps: number; stagger: number}> = ({text, frame, fps, stagger}) => {
  let n = 0;
  return (
    <>
      {text.split('\n').map((line, li) => (
        <div key={li} style={{overflow: 'hidden', paddingBottom: '0.08em', marginBottom: '-0.08em'}}>
          {[...line].map((ch, ci) => {
            const s = spring({frame: frame - n++ * stagger, fps, config: {damping: 18, stiffness: 160, mass: 0.7}});
            return (
              <span key={ci} style={{display: 'inline-block', transform: `translateY(${(1 - s) * 105}%)`, whiteSpace: 'pre'}}>
                {ch}
              </span>
            );
          })}
        </div>
      ))}
    </>
  );
};

/**
 * Documentary kicker: a short accent rule that draws in, then a small
 * tracked-out caps label. Frames are absolute.
 */
export const Kicker: React.FC<{
  children: string;
  inFrame: number;
  outFrame?: number;
  y: number;
  accent?: string;
  color?: string;
  align?: 'center' | 'left';
  x?: number;
}> = ({children, inFrame, outFrame, y, accent = COLORS.africa, color = COLORS.muted, align = 'center', x}) => {
  const frame = useCurrentFrame();
  if (frame < inFrame) return null;
  const line = interpolate(frame, [inFrame, inFrame + 10], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const text = interpolate(frame, [inFrame + 4, inFrame + 14], [0, 1], {extrapolateRight: 'clamp'});
  const exit = outFrame === undefined ? 0 : interpolate(frame, [outFrame - 8, outFrame], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (exit >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: x ?? 0,
        width: x === undefined ? '100%' : undefined,
        transform: 'translateY(-50%)',
        display: 'flex',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        alignItems: 'center',
        gap: 14,
        opacity: 1 - exit,
        fontFamily: FONTS.body,
        fontWeight: 700,
        fontSize: 26,
        letterSpacing: 7,
        color,
        textShadow: '0 2px 12px rgba(0,0,0,0.8)',
      }}
    >
      <div style={{width: 38 * line, height: 3, borderRadius: 2, background: accent}} />
      <div style={{opacity: text, transform: `translateX(${(1 - text) * -12}px)`, whiteSpace: 'nowrap'}}>{children}</div>
    </div>
  );
};
