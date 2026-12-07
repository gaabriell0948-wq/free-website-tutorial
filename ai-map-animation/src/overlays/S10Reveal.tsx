import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Headline} from '../components/Headline';
import {STATS} from '../config/stats';
import {COLORS, FONTS} from '../config/theme';
import {CUES} from '../config/timeline';
import {sec} from '../config/video';
import {ramp, smooth} from '../lib/track';

const BAR = {left: 80, width: 920, top: 1404, height: 44};

/**
 * Equation + stacked area bar. The bar carries the exact comparison, even
 * where the moved shapes overlap or overhang Africa's coastline.
 */
export const RevealScreen: React.FC = () => {
  const f = useCurrentFrame();
  const show = ramp(f, CUES.revealPause + 6, CUES.revealPause + 16);
  if (show <= 0) return null;
  const total = STATS.africaKm2.value;
  const segments = [
    {key: 'russia', value: STATS.russiaKm2.value, color: COLORS.russia, label: STATS.russiaKm2.label, at: CUES.revealPause + 6},
    {key: 'canada', value: STATS.canadaKm2.value, color: COLORS.canada, label: STATS.canadaKm2.label, at: CUES.canada},
    {key: 'india', value: STATS.indiaKm2.value, color: COLORS.india, label: STATS.indiaKm2.label, at: CUES.india},
  ];
  let offset = 0;
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: FONTS.body, opacity: show}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1250, height: 330, background: 'linear-gradient(180deg, rgba(5,11,18,0) 0%, rgba(5,11,18,0.85) 35%, rgba(5,11,18,0.9) 100%)'}} />
      {/* Equation, built term by term */}
      <div style={{position: 'absolute', top: 1318, left: 0, right: 0, textAlign: 'center', fontFamily: FONTS.headline, fontSize: 62, letterSpacing: 1.5, color: COLORS.text, textShadow: '0 4px 20px rgba(0,0,0,0.8)'}}>
        {segments.map((s, i) => (
          <span key={s.key} style={{color: s.color, opacity: ramp(f, s.at, s.at + 8)}}>
            {i > 0 ? ' + ' : ''}
            {s.label.replace(' km²', '')}
          </span>
        ))}
        <span style={{opacity: ramp(f, CUES.india + 8, CUES.india + 16)}}>
          {' ≈ '}
          {STATS.africaKm2.label.replace(' km²', '')}
          <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 36, marginLeft: 6}}>km²</span>
        </span>
      </div>
      {/* Africa outline bar */}
      <div style={{position: 'absolute', left: BAR.left, top: BAR.top, width: BAR.width, height: BAR.height, border: `3px solid ${COLORS.africa}`, borderRadius: 10, boxSizing: 'border-box'}} />
      {segments.map((s) => {
        const w = (BAR.width * s.value) / total;
        const fill = ramp(f, s.at, s.at + sec(0.4), smooth);
        const el = (
          <div
            key={s.key}
            style={{position: 'absolute', left: BAR.left + offset, top: BAR.top, width: w * fill, height: BAR.height, background: s.color, borderRadius: 6, boxShadow: `0 4px 16px rgba(0,0,0,0.5)`}}
          />
        );
        offset += w;
        return el;
      })}
      <div style={{position: 'absolute', left: BAR.left, top: BAR.top + BAR.height + 10, color: COLORS.africa, fontSize: 26, fontWeight: 800, letterSpacing: 4}}>AFRICA {STATS.africaKm2.label}</div>
      <Headline inFrame={CUES.finalHeadline} y={300} size={98} enter="stamp" tracking={3}>
        {'RUSSIA + CANADA + INDIA\n≈ AFRICA'}
      </Headline>
    </div>
  );
};
