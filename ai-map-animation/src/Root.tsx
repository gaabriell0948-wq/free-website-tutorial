import React from 'react';
import {Composition, Folder} from 'remotion';
import {AfricaTrueSize} from './AfricaTrueSize';
import {DURATION_IN_FRAMES, VIDEO} from './config/video';

const common = {
  component: AfricaTrueSize,
  width: VIDEO.width,
  height: VIDEO.height,
  fps: VIDEO.fps,
  durationInFrames: DURATION_IN_FRAMES,
} as const;

export const RemotionRoot: React.FC = () => (
  <Folder name="Africa-True-Size">
    {/* Final export: clean frame. */}
    <Composition id="AfricaTrueSize" {...common} defaultProps={{showGuides: false}} />
    {/* Working preview: safe zones, timecode, scene and voiceover guide. */}
    <Composition id="AfricaTrueSize-Preview" {...common} defaultProps={{showGuides: true}} />
  </Folder>
);
