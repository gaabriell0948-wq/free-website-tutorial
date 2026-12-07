import React from 'react';
import {useCurrentFrame} from 'remotion';
import {times} from '../components/format';
import {GeoParallel} from '../components/GeoParallel';
import {Headline, Kicker} from '../components/Headline';
import {mercatorAreaFactor} from '../config/stats';
import {COLORS, FONTS} from '../config/theme';
import {SCENES} from '../config/timeline';
import {useMap} from '../lib/map-context';
import {ramp, window} from '../lib/track';

/** Russia's latitude span: about 41°N to 78°N (CIA World Factbook). */
export const RussiaSpanGeo: React.FC = () => {
  const f = useCurrentFrame();
  const vis = window(f, SCENES.russia.from + 2, SCENES.russia.to + 8, 10);
  if (vis <= 0) return null;
  return (
    <>
      <GeoParallel lat={41.2} progress={ramp(f, SCENES.russia.from + 4, SCENES.russia.to)} opacity={0.75 * vis} color={COLORS.russia} width={2.5} />
      <GeoParallel lat={77.7} progress={ramp(f, SCENES.russia.from + 8, SCENES.russia.to)} opacity={0.75 * vis} color={COLORS.russia} width={2.5} />
    </>
  );
};

export const RussiaScreen: React.FC = () => (
  <>
    <Kicker inFrame={SCENES.russia.from + 6} outFrame={SCENES.russia.to + 4} y={1350} accent={COLORS.russia} color={COLORS.text}>
      RUSSIA SPANS
    </Kicker>
    <Headline inFrame={SCENES.russia.from + 10} outFrame={SCENES.russia.to + 4} y={1418} size={88} enter="reveal" color={COLORS.text}>
      41°N – 78°N
    </Headline>
  </>
);

/**
 * Stretch meter (scenes 6–7): the Mercator area factor at the latitude in
 * the centre of the frame, computed live from the camera: 1 / cos²(lat).
 */
export const StretchMeterScreen: React.FC = () => {
  const f = useCurrentFrame();
  const {camera} = useMap();
  const vis = window(f, SCENES.africa.from + 8, SCENES.russia.to + 4, 10);
  if (vis <= 0) return null;
  const factor = mercatorAreaFactor(camera.lat);
  const fill = Math.min(1, Math.log(factor) / Math.log(10));
  return (
    <div style={{position: 'absolute', left: 70, top: 240, width: 300, opacity: vis, fontFamily: FONTS.body, color: COLORS.text}}>
      <div style={{fontSize: 24, fontWeight: 700, letterSpacing: 4, color: COLORS.muted}}>MAP STRETCH HERE</div>
      <div style={{fontFamily: FONTS.headline, fontSize: 96, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{times(factor)}</div>
      <div style={{height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.15)', overflow: 'hidden'}}>
        <div style={{width: `${Math.max(4, fill * 100)}%`, height: '100%', background: `linear-gradient(90deg, ${COLORS.africa}, ${COLORS.russia})`}} />
      </div>
      <div style={{fontSize: 22, marginTop: 8, color: COLORS.muted}}>at {camera.lat.toFixed(0)}° latitude</div>
    </div>
  );
};
