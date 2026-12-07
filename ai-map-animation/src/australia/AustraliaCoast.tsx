import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {BaseMap, TerrainOverlay} from '../components/BaseMap';
import {FilmGrain, OpeningReveal, Vignette} from '../components/Effects';
import {useFonts} from '../components/FontGate';
import {MapStage} from '../components/MapStage';
import {PreviewGuides} from '../components/PreviewGuides';
import {auCameraAt} from './camera';
import {useAustraliaData} from './data';
import {AustraliaDefs, AustraliaLand, CityLights, DesertLabels, FiftyKmRuler} from './layers';
import {CapitalsScreen, CitiesScreen, CityLabels, CloseScreen, HookScreen, InteriorScreen, StripScreen} from './screens';
import {AustraliaSoundtrack} from './Soundtrack';
import {auStyleAt} from './style';
import {AU_COLORS} from './theme';
import {SCENES} from './timeline';
import {VO_TIMING} from './voiceover-timing';

export type AustraliaCoastProps = {
  /** Show safe zones, timecode and the voiceover line (preview only). */
  showGuides: boolean;
  withAudio?: boolean;
};

const VOICEOVER = VO_TIMING.segments.map((s) => ({from: s.start, to: s.end, text: s.text}));

/** "Why Most Australians Live Near the Coast" — 35 s, 1080 × 1920. */
export const AustraliaCoast: React.FC<AustraliaCoastProps> = ({showGuides, withAudio = true}) => {
  useFonts();
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const data = useAustraliaData();
  if (!data) return withAudio ? <AustraliaSoundtrack /> : null;

  const camera = auCameraAt(frame);
  const style = auStyleAt(frame);

  return (
    <AbsoluteFill style={{backgroundColor: AU_COLORS.oceanDeep}}>
      <MapStage
        camera={camera}
        data={data}
        width={width}
        height={height}
        overlay={
          <>
            <HookScreen />
            <CitiesScreen />
            <CityLabels />
            <CapitalsScreen />
            <StripScreen />
            <InteriorScreen />
            <CloseScreen />
          </>
        }
      >
        <AustraliaDefs />
        <BaseMap landOpacity={style.land} graticuleOpacity={style.graticule} />
        {/* Night: the sea and the neighbours sink into darkness. */}
        {style.night > 0 && <rect width={width} height={height} fill={AU_COLORS.oceanDeep} opacity={0.45 * style.night} />}
        <AustraliaLand style={style} />
        <TerrainOverlay opacity={0.22 - 0.1 * style.night} />
        <CityLights style={style} />
        <DesertLabels />
        <FiftyKmRuler />
      </MapStage>
      <Vignette />
      <FilmGrain />
      <OpeningReveal />
      {showGuides && <PreviewGuides scenes={SCENES} voiceover={VOICEOVER} />}
      {withAudio && <AustraliaSoundtrack />}
    </AbsoluteFill>
  );
};
