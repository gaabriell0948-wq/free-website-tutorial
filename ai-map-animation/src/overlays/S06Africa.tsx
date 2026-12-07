import React from 'react';
import {useCurrentFrame} from 'remotion';
import {GeoParallel} from '../components/GeoParallel';
import {Headline, Kicker} from '../components/Headline';
import {COLORS} from '../config/theme';
import {SCENES} from '../config/timeline';
import {ramp, window} from '../lib/track';

/** Africa's latitude span: about 37°N to 35°S (Britannica). */
export const AfricaSpanGeo: React.FC = () => {
  const f = useCurrentFrame();
  const vis = window(f, SCENES.africa.from + 4, SCENES.africa.to + 6, 10);
  if (vis <= 0) return null;
  return (
    <>
      <GeoParallel lat={37.3} progress={ramp(f, SCENES.africa.from + 6, SCENES.africa.from + 30)} opacity={0.75 * vis} label="37°N" labelLon={44} color={COLORS.africa} width={2.5} />
      <GeoParallel lat={-34.8} progress={ramp(f, SCENES.africa.from + 10, SCENES.africa.from + 34)} opacity={0.75 * vis} label="35°S" labelLon={40} color={COLORS.africa} width={2.5} />
    </>
  );
};

export const AfricaScreen: React.FC = () => (
  <>
    <Kicker inFrame={SCENES.africa.from + 16} outFrame={SCENES.africa.to} y={1376} accent={COLORS.africa} color={COLORS.text}>
      ON THE EQUATOR
    </Kicker>
    <Headline inFrame={SCENES.africa.from + 22} outFrame={SCENES.africa.to} y={1436} size={84} enter="reveal" color={COLORS.text}>
      NEAR TRUE SIZE
    </Headline>
  </>
);
