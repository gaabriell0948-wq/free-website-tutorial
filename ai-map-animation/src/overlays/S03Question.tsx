import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Headline} from '../components/Headline';
import {COLORS} from '../config/theme';
import {SCENES} from '../config/timeline';
import {useMap} from '../lib/map-context';

/** Greenland flashes white once: a bonus distortion cue. */
export const GreenlandFlashGeo: React.FC = () => {
  const f = useCurrentFrame();
  const {path, data} = useMap();
  const greenland = data.countries.find((c) => c.properties.id === 'GRL');
  const t = Math.exp(-(((f - (SCENES.question.from + 26)) / 7) ** 2));
  if (!greenland || t < 0.01) return null;
  return <path d={path(greenland) ?? ''} fill={COLORS.text} fillOpacity={0.85 * t} filter={undefined} />;
};

export const QuestionScreen: React.FC = () => (
  <Headline inFrame={SCENES.question.from + 12} outFrame={SCENES.question.to} y={1180} size={230} enter="stamp" tracking={10}>
    WHY?
  </Headline>
);
