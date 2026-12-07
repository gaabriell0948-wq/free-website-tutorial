import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {VOICEOVER, type VoiceoverLine} from '../config/script';
import {FONTS} from '../config/theme';
import {SCENES} from '../config/timeline';
import {SAFE} from '../config/video';

/**
 * Preview-only overlay: safe-zone frame, scene name, timecode and the
 * voiceover line that should be playing. Not shown in the final render.
 */
export const PreviewGuides: React.FC<{
  /** Defaults to the Africa film; other compositions pass their own. */
  scenes?: Record<string, {from: number; to: number}>;
  voiceover?: VoiceoverLine[];
}> = ({scenes = SCENES, voiceover = VOICEOVER}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const scene = Object.entries(scenes).find(([, s]) => frame >= s.from && frame < s.to)?.[0] ?? '';
  const line = voiceover.find((l) => t >= l.from && t < l.to);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', fontFamily: FONTS.body}}>
      <div
        style={{
          position: 'absolute',
          left: SAFE.left,
          top: SAFE.top,
          width: SAFE.right - SAFE.left,
          height: SAFE.bottom - SAFE.top,
          border: '2px dashed rgba(0,255,170,0.45)',
        }}
      />
      <div style={{position: 'absolute', top: 40, left: 40, color: '#00FFAA', fontSize: 30, fontWeight: 700}}>
        {t.toFixed(2)}s · f{frame} · {scene}
      </div>
      {line && (
        <div
          style={{
            position: 'absolute',
            left: 60,
            right: 60,
            top: 1540,
            padding: '18px 26px',
            background: 'rgba(0,0,0,0.6)',
            color: '#fff',
            fontSize: 36,
            lineHeight: 1.3,
            borderRadius: 14,
            textAlign: 'center',
          }}
        >
          🎙 {line.text}
        </div>
      )}
    </AbsoluteFill>
  );
};
