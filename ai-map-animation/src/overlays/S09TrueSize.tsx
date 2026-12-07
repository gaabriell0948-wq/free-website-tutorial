import type {Geometry} from 'geojson';
import React, {useMemo} from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {Headline} from '../components/Headline';
import {Odometer} from '../components/Odometer';
import {RUSSIA_SHARE_OF_AFRICA} from '../config/stats';
import {COLORS, FONTS} from '../config/theme';
import {CUES, SCENES} from '../config/timeline';
import {DROPS} from '../config/true-size';
import type {Outline} from '../lib/geo-data';
import {useMap} from '../lib/map-context';
import {moveOnSphere} from '../lib/true-size';
import {ramp, smooth} from '../lib/track';

const Dropped: React.FC<{shape: Outline; drop: (typeof DROPS)[keyof typeof DROPS]; color: string}> = ({shape, drop, color}) => {
  const f = useCurrentFrame();
  const {path} = useMap();
  const p = ramp(f, drop.from, drop.to, smooth);
  // Quantise progress so the (costly) spherical rotation is memoised.
  const q = Math.round(p * 400) / 400;
  const geom = useMemo<Geometry>(() => moveOnSphere(shape, drop.target, q, drop.spin), [shape, drop, q]);
  if (f < drop.from) return null;
  const d = path(geom) ?? '';
  const lift = Math.sin(Math.PI * p); // 0 → 1 → 0 while travelling
  const land = Math.exp(-(((f - drop.to) / 5) ** 2)); // flash on landing
  return (
    <g>
      <path d={d} fill="#000" fillOpacity={0.35 * lift} transform={`translate(${18 * lift} ${30 * lift})`} filter="url(#soft-shadow)" />
      <g transform={`translate(0 ${-14 * lift})`}>
        <path d={d} fill={color} fillOpacity={0.72} />
        <path d={d} fill="none" stroke={color} strokeWidth={8} strokeOpacity={0.4 * land} filter="url(#glow)" />
        <path d={d} fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={1.6} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** Russia, Canada and India moved onto Africa at their true size. */
export const TrueSizeGeo: React.FC = () => {
  const f = useCurrentFrame();
  const {data} = useMap();
  if (f < CUES.russiaLift) return null;
  return (
    <>
      <Dropped shape={data.outlines.RUS} drop={DROPS.russia} color={COLORS.russia} />
      <Dropped shape={data.outlines.CAN} drop={DROPS.canada} color={COLORS.canada} />
      <Dropped shape={data.outlines.IND} drop={DROPS.india} color={COLORS.india} />
    </>
  );
};

export const TrueSizeScreen: React.FC = () => {
  const f = useCurrentFrame();
  const share = Math.round(RUSSIA_SHARE_OF_AFRICA * 100) * ramp(f, CUES.russiaLand, CUES.russiaLand + 22, Easing.out(Easing.cubic));
  const meter = ramp(f, CUES.russiaLand - 4, CUES.russiaLand + 6) * (1 - ramp(f, CUES.revealPause - 6, CUES.revealPause + 4));
  return (
    <>
      <Headline inFrame={CUES.morphEnd - 6} outFrame={SCENES.reveal.from} y={270} x={70} align="left" size={84} enter="reveal" color={COLORS.text}>
        TRUE SIZE
      </Headline>
      <Headline inFrame={CUES.morphEnd} outFrame={SCENES.reveal.from} y={335} x={72} align="left" size={28} font="body" enter="rise" color={COLORS.muted} tracking={3}>
        EQUAL-AREA MAP · EQUAL EARTH
      </Headline>
      {meter > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', opacity: meter, fontFamily: FONTS.body, color: COLORS.text}}>
          <Odometer value={share} decimals={0} size={120} color={COLORS.russia} suffix={<span>%</span>} />
          <div style={{fontSize: 30, fontWeight: 700, letterSpacing: 4, marginTop: -6}}>OF AFRICA'S AREA</div>
        </div>
      )}
    </>
  );
};
