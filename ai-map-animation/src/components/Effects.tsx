import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

/** Soft cinematic vignette. */
export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 55%, rgba(2,5,9,${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

/** Animated film grain (deterministic per frame, so renders are repeatable). */
export const FilmGrain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(random(`grain-${frame % 12}`) * 1000);
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Opening: the picture fades up from black while a soft band of light sweeps
 * across the map, left to right.
 */
export const OpeningReveal: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame > 40) return null;
  const black = Math.max(0, 1 - frame / 16);
  const x = -400 + (frame / 34) * 1900;
  const band = Math.sin(Math.min(1, frame / 34) * Math.PI);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `linear-gradient(100deg, rgba(0,0,0,0) ${x - 260}px, rgba(255,236,200,${0.13 * band}) ${x}px, rgba(0,0,0,0) ${x + 260}px)`, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{backgroundColor: `rgba(2,5,9,${black})`}} />
    </AbsoluteFill>
  );
};

/** Aged-paper texture for the 1569 sequence. */
export const PaperTexture: React.FC<{opacity: number}> = ({opacity}) => {
  if (opacity <= 0.001) return null;
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'multiply', pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id="paper">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="4" seed={7} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.74  0 0 0 0 0.55  0 0 0 -1.1 1.15" />
        </filter>
        <rect width="100%" height="100%" fill="#E8D3A8" />
        <rect width="100%" height="100%" filter="url(#paper)" />
      </svg>
    </AbsoluteFill>
  );
};
