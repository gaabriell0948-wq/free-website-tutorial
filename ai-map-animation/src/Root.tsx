import React from 'react';
import {Composition, Folder} from 'remotion';
import {AbsoluteFill} from 'remotion';
import {AfricaTrueSize} from './AfricaTrueSize';
import {AustraliaCoast} from './australia/AustraliaCoast';
import {Soundtrack} from './audio/Soundtrack';
import {DURATION_IN_FRAMES, VIDEO} from './config/video';

const common = {
  component: AfricaTrueSize,
  width: VIDEO.width,
  height: VIDEO.height,
  fps: VIDEO.fps,
  durationInFrames: DURATION_IN_FRAMES,
} as const;

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Africa-True-Size">
      {/* Final export: clean frame. */}
      <Composition id="AfricaTrueSize" {...common} defaultProps={{showGuides: false}} />
      {/* Working preview: safe zones, timecode, scene and voiceover guide. */}
      <Composition id="AfricaTrueSize-Preview" {...common} defaultProps={{showGuides: true}} />
      {/* Audio only (black frame): fast mix checks with --codec=wav. */}
      <Composition
        id="Soundtrack-Only"
        component={() => (
          <AbsoluteFill style={{backgroundColor: 'black'}}>
            <Soundtrack />
          </AbsoluteFill>
        )}
        width={VIDEO.width}
        height={VIDEO.height}
        fps={VIDEO.fps}
        durationInFrames={DURATION_IN_FRAMES}
      />
    </Folder>
    {/* "Why Most Australians Live Near the Coast": a separate film on the same system. */}
    <Folder name="Australia-Coast">
      <Composition id="AustraliaCoast" {...common} component={AustraliaCoast} defaultProps={{showGuides: false}} />
      <Composition id="AustraliaCoast-Preview" {...common} component={AustraliaCoast} defaultProps={{showGuides: true}} />
    </Folder>
  </>
);
