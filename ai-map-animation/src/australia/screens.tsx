import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Headline, Kicker} from '../components/Headline';
import {Odometer} from '../components/Odometer';
import {FONTS} from '../config/theme';
import {sec} from '../config/video';
import {useMap} from '../lib/map-context';
import {ramp, window} from '../lib/track';
import {AU, CAPITALS_SHARE, CITIES} from './stats';
import {AU_COLORS} from './theme';
import {CUES, SCENES} from './timeline';

const countEase = Easing.out(Easing.cubic);
const count = (f: number, at: number, dur = 26) => interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: countEase});

const shadow = '0 4px 24px rgba(0,0,0,0.75)';

/** Small source line at the bottom of the safe zone. */
const Footnote: React.FC<{children: string; inFrame: number; outFrame: number; y?: number}> = ({children, inFrame, outFrame, y = 1452}) => {
  const f = useCurrentFrame();
  const o = window(f, inFrame, outFrame, 10);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 600, fontSize: 21, letterSpacing: 1.5, color: AU_COLORS.muted, opacity: o, textShadow: shadow}}>
      {children}
    </div>
  );
};

/** A big percentage that counts up, with a caption underneath. */
const Stat: React.FC<{x: number; value: number; at: number; outFrame: number; color: string; caption: string; sub?: string}> = ({x, value, at, outFrame, color, caption, sub}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const o = window(f, at, outFrame, 8);
  const rise = (1 - ramp(f, at, at + 12, countEase)) * 30;
  return (
    <div style={{position: 'absolute', left: x - 250, width: 500, top: 300 + rise, textAlign: 'center', opacity: o, textShadow: shadow}}>
      <Odometer value={Math.round(value * count(f, at))} decimals={0} size={168} color={color} suffix={<span style={{fontFamily: FONTS.headline, fontSize: 110, marginLeft: 6, marginTop: 46}}>%</span>} />
      <div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: AU_COLORS.text, marginTop: 14}}>{caption}</div>
      {sub && <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, letterSpacing: 1, color: AU_COLORS.muted, marginTop: 8}}>{sub}</div>}
    </div>
  );
};

/** 1 · Hook: the land-area counter. */
export const HookScreen: React.FC = () => {
  const f = useCurrentFrame();
  if (f > SCENES.hook.to + 10) return null;
  const v = Math.round(AU.areaKm2.value / 1e5) / 10; // 7.7
  return (
    <>
      <Kicker inFrame={sec(0.4)} outFrame={SCENES.hook.to + 8} y={262} accent={AU_COLORS.ochre} color={AU_COLORS.text}>
        AUSTRALIA · LAND AREA
      </Kicker>
      {f >= CUES.areaNumber && (
        <div style={{position: 'absolute', top: 310, left: 0, right: 0, textAlign: 'center', textShadow: shadow, opacity: 1 - ramp(f, SCENES.hook.to, SCENES.hook.to + 8)}}>
          <Odometer value={Math.round(v * 10 * count(f, CUES.areaNumber, 24)) / 10} decimals={1} size={170} color={AU_COLORS.text} suffix={<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 58, marginLeft: 14, marginTop: 84}}>M km²</span>} />
        </div>
      )}
    </>
  );
};

/** Where each label sits relative to its city (screen pixels). */
const LABELS: Record<string, {dx: number; dy: number; align: 'left' | 'right'}> = {
  sydney: {dx: -62, dy: -10, align: 'right'},
  melbourne: {dx: -40, dy: 70, align: 'right'},
  brisbane: {dx: -58, dy: -64, align: 'right'},
  perth: {dx: 52, dy: -10, align: 'left'},
  adelaide: {dx: -46, dy: -92, align: 'right'},
};

/** 2 · City names and populations, pinned to the map. */
export const CityLabels: React.FC = () => {
  const f = useCurrentFrame();
  const {projection} = useMap();
  const out = SCENES.capitals.to;
  if (f > out + 8) return null;
  return (
    <>
      {CITIES.filter((c) => c.major).map((c) => {
        const at = CUES.city[c.id];
        if (f < at) return null;
        const p = projection([c.lon, c.lat]);
        const l = LABELS[c.id];
        if (!p) return null;
        const o = window(f, at, out, 8);
        const x = p[0] + l.dx;
        const y = p[1] + l.dy;
        return (
          <div
            key={c.id}
            style={{
              position: 'absolute',
              top: y,
              left: l.align === 'left' ? x : undefined,
              right: l.align === 'right' ? 1080 - x : undefined,
              transform: `translateY(-50%) translateY(${(1 - ramp(f, at, at + 10, countEase)) * 16}px)`,
              textAlign: l.align,
              opacity: o,
              textShadow: '0 2px 10px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)',
            }}
          >
            <div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: AU_COLORS.text, lineHeight: 1}}>{c.name}</div>
            <Odometer value={Math.round((c.population / 1e6) * 100 * count(f, at, 18)) / 100} decimals={2} size={50} color={AU_COLORS.light} suffix={<span style={{fontFamily: FONTS.headline, fontSize: 40, marginLeft: 3, marginTop: 7}}>M</span>} />
          </div>
        );
      })}
    </>
  );
};

/** 2 · Kicker and the "all on the coast" stamp. */
export const CitiesScreen: React.FC = () => {
  const f = useCurrentFrame();
  if (f < SCENES.cities.from || f > SCENES.cities.to + 10) return null;
  return (
    <>
      <Kicker inFrame={SCENES.cities.from + 6} outFrame={SCENES.cities.to + 6} y={262} accent={AU_COLORS.light} color={AU_COLORS.text}>
        WHERE 27 MILLION PEOPLE LIVE
      </Kicker>
      <Headline inFrame={CUES.allCoast - 16} outFrame={SCENES.cities.to + 6} y={370} size={112} enter="stamp" color={AU_COLORS.light} glow={AU_COLORS.light}>
        ALL FIVE ON THE COAST
      </Headline>
      <Footnote inFrame={CUES.city.sydney + 6} outFrame={SCENES.capitals.to} y={1452}>
        Circle area ∝ population · ABS, capital city areas, June 2024
      </Footnote>
    </>
  );
};

/** 3 · Capital cities' share, with a split bar. */
export const CapitalsScreen: React.FC = () => {
  const f = useCurrentFrame();
  const {from, to} = SCENES.capitals;
  if (f < from || f > to + 10) return null;
  const at = CUES.twoInThree - 10;
  const fill = count(f, at, 30) * CAPITALS_SHARE;
  const o = window(f, from + 2, to + 4, 8);
  const barX = 120;
  const barW = 840;
  return (
    <>
      <Kicker inFrame={from + 2} outFrame={to + 4} y={262} accent={AU_COLORS.light} color={AU_COLORS.text}>
        THE 8 CAPITAL CITIES
      </Kicker>
      {f >= at && (
        <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', opacity: o, textShadow: shadow}}>
          <Odometer value={Math.round(CAPITALS_SHARE * 100 * count(f, at, 30))} decimals={0} size={168} color={AU_COLORS.light} suffix={<span style={{fontFamily: FONTS.headline, fontSize: 110, marginLeft: 6, marginTop: 46}}>%</span>} />
          <div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: AU_COLORS.text, marginTop: 10}}>OF AUSTRALIANS</div>
        </div>
      )}
      <div style={{position: 'absolute', left: barX, width: barW, top: 600, height: 26, borderRadius: 13, background: 'rgba(244,241,234,0.14)', overflow: 'hidden', opacity: o, boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>
        <div style={{width: `${fill * 100}%`, height: '100%', background: `linear-gradient(90deg, ${AU_COLORS.strip}, ${AU_COLORS.light})`}} />
      </div>
      <div style={{position: 'absolute', left: barX, width: barW, top: 640, display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, letterSpacing: 1.5, opacity: o * ramp(f, at + 20, at + 32), textShadow: shadow}}>
        <span style={{color: AU_COLORS.light}}>{`${(AU.capitalsTotal.value / 1e6).toFixed(1)}M in capital cities`}</span>
        <span style={{color: AU_COLORS.muted}}>{`${((AU.population2024.value - AU.capitalsTotal.value) / 1e6).toFixed(1)}M elsewhere`}</span>
      </div>
    </>
  );
};

/** 4 · The 50 km strip: people vs land. */
export const StripScreen: React.FC = () => {
  const f = useCurrentFrame();
  const {from, to} = SCENES.strip;
  if (f < from || f > to + 10) return null;
  return (
    <>
      <Kicker inFrame={CUES.stripDraw - 6} outFrame={to + 4} y={262} accent={AU_COLORS.strip} color={AU_COLORS.text}>
        WITHIN 50 KM OF THE SEA
      </Kicker>
      <Stat x={300} value={AU.coastal50kmShare2001.value * 100} at={CUES.eightyFive - 6} outFrame={to + 4} color={AU_COLORS.strip} caption="OF PEOPLE" sub="ABS, 2001" />
      <Stat x={780} value={AU.coastalStripLandShare.value * 100} at={CUES.eleven - 6} outFrame={to + 4} color={AU_COLORS.text} caption="OF THE LAND" sub="measured, 1:50m coast" />
    </>
  );
};

/** 5 · The interior. */
export const InteriorScreen: React.FC = () => {
  const f = useCurrentFrame();
  const {from, to} = SCENES.interior;
  if (f < from || f > to + 10) return null;
  return (
    <>
      <Kicker inFrame={from + 4} outFrame={to + 4} y={262} accent={AU_COLORS.desert} color={AU_COLORS.text}>
        THE INTERIOR
      </Kicker>
      <Stat x={300} value={AU.aridShare.value * 100} at={CUES.seventy + 4} outFrame={to + 4} color="#F0905A" caption="ARID OR SEMI-ARID" sub="ABS Year Book 2006" />
      <Stat x={780} value={AU.remoteShare2021.value * 100} at={CUES.twoPercent - 8} outFrame={to + 4} color={AU_COLORS.text} caption="LIVE IN REMOTE AREAS" sub="AIHW, 2021" />
    </>
  );
};

/** 6 · Closing headline and sources. */
export const CloseScreen: React.FC = () => {
  const f = useCurrentFrame();
  const {from} = SCENES.close;
  if (f < from) return null;
  return (
    <>
      <Kicker inFrame={from + 6} y={262} accent={AU_COLORS.strip} color={AU_COLORS.text}>
        WHY AUSTRALIANS LIVE BY THE COAST
      </Kicker>
      <Headline inFrame={CUES.finalHeadline - 16} y={410} size={124} enter="reveal" stagger={0.5} color={AU_COLORS.text} glow={AU_COLORS.strip}>
        {'A NATION\nON THE EDGE'}
      </Headline>
      <Footnote inFrame={from + 10} outFrame={sec(36)}>
        Sources: ABS · AIHW · Geoscience Australia · Natural Earth
      </Footnote>
    </>
  );
};
