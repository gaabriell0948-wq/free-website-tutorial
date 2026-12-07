import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Soundtrack} from './audio/Soundtrack';
import {BaseMap, TerrainOverlay} from './components/BaseMap';
import {FilmGrain, OpeningReveal, PaperTexture, Vignette} from './components/Effects';
import {useFonts} from './components/FontGate';
import {HighlightShape} from './components/HighlightShape';
import {MapStage} from './components/MapStage';
import {PreviewGuides} from './components/PreviewGuides';
import {cameraAt} from './config/camera';
import {mapStyleAt} from './config/map-style';
import {COLORS, mix, PARCHMENT} from './config/theme';
import {CUES} from './config/timeline';
import {useGeoData} from './lib/geo-data';
import {ContinentLabelsGeo, HookScreen} from './overlays/S01Hook';
import {NumbersScreen} from './overlays/S02Numbers';
import {GreenlandFlashGeo, QuestionScreen} from './overlays/S03Question';
import {CompassScreen, MercatorTitleScreen, RhumbLineGeo} from './overlays/S04Mercator';
import {EquatorGeo, StretchScreen, TissotGeo} from './overlays/S05Stretch';
import {AfricaScreen, AfricaSpanGeo} from './overlays/S06Africa';
import {RussiaScreen, RussiaSpanGeo, StretchMeterScreen} from './overlays/S07Russia';
import {SixtyGeo, SixtyScreen} from './overlays/S08Sixty';
import {TrueSizeGeo, TrueSizeScreen} from './overlays/S09TrueSize';
import {RevealScreen} from './overlays/S10Reveal';

export type AfricaTrueSizeProps = {
  /** Show safe zones, timecode and the voiceover line (preview only). */
  showGuides: boolean;
  /** Include voiceover, music and sound effects. */
  withAudio?: boolean;
};

/** "Why Africa Is Much Bigger Than You Think" — 35 s, 1080 × 1920. */
export const AfricaTrueSize: React.FC<AfricaTrueSizeProps> = ({showGuides, withAudio = true}) => {
  useFonts();
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const data = useGeoData();
  if (!data) return withAudio ? <Soundtrack /> : null;

  const camera = cameraAt(frame);
  const style = mapStyleAt(frame);
  const africa = (dx = 0, color: string = mix(COLORS.africa, PARCHMENT.highlight, style.sepia)) => (
    <g transform={`translate(${dx} 0)`}>
      <HighlightShape outline={data.outlines.AFRICA} borders={data.groups.africa} color={color} style={style.africa} />
    </g>
  );
  const russia = (dx = 0, color: string = mix(COLORS.russia, PARCHMENT.highlight, style.sepia)) => (
    <g transform={`translate(${dx} 0)`}>
      <HighlightShape outline={data.outlines.RUS} color={color} style={style.russia} dashed={frame > CUES.russiaLift + 10} />
    </g>
  );

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.oceanDeep}}>
      <MapStage
        camera={camera}
        data={data}
        width={width}
        height={height}
        overlay={
          <>
            <PaperTexture opacity={0.4 * style.sepia} />
            {style.dim > 0 && <AbsoluteFill style={{backgroundColor: `rgba(3,7,12,${style.dim})`}} />}
            <HookScreen />
            <NumbersScreen />
            <QuestionScreen />
            <MercatorTitleScreen />
            <CompassScreen />
            <StretchScreen />
            <AfricaScreen />
            <StretchMeterScreen />
            <RussiaScreen />
            <SixtyScreen />
            <TrueSizeScreen />
            <RevealScreen />
          </>
        }
      >
        <BaseMap landOpacity={style.land} graticuleOpacity={style.graticule} sepia={style.sepia} />
        {style.glitch > 0 && (
          <g style={{mixBlendMode: 'screen'}} opacity={0.45}>
            {africa(-16, '#FF2A4F')}
            {russia(16, '#00E5FF')}
          </g>
        )}
        {africa()}
        {russia()}
        <TerrainOverlay opacity={0.2 * (1 - style.sepia)} sepia={style.sepia} />
        <GreenlandFlashGeo />
        <ContinentLabelsGeo />
        <RhumbLineGeo />
        <EquatorGeo />
        <TissotGeo />
        <AfricaSpanGeo />
        <RussiaSpanGeo />
        <SixtyGeo />
        <TrueSizeGeo />
      </MapStage>
      <Vignette />
      <FilmGrain />
      <OpeningReveal />
      {showGuides && <PreviewGuides />}
      {withAudio && <Soundtrack />}
    </AbsoluteFill>
  );
};
