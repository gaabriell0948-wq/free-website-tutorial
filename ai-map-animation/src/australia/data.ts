import type {Feature, FeatureCollection, MultiLineString, MultiPolygon, Polygon} from 'geojson';
import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {loadGeoData, type GeoData} from '../lib/geo-data';

export type AustraliaData = GeoData & {
  australia: Feature<Polygon | MultiPolygon>;
  /** Land more than 50 km from the sea (built by scripts/build-australia-geodata.mjs). */
  inland: Feature<Polygon | MultiPolygon>;
  /** State and territory borders. */
  stateBorders: Feature<MultiLineString>;
};

let cache: Promise<AustraliaData> | null = null;

const fetchJson = <T,>(file: string): Promise<T> =>
  fetch(staticFile(file)).then((r) => {
    if (!r.ok) throw new Error(`Could not load ${file}: ${r.status}`);
    return r.json() as Promise<T>;
  });

const load = () => {
  cache ??= Promise.all([
    loadGeoData(),
    fetchJson<Feature<Polygon | MultiPolygon>>('geo/australia/outline-50m.json'),
    fetchJson<Feature<Polygon | MultiPolygon>>('geo/australia/inland-50km.json'),
    fetchJson<Feature<MultiLineString>>('geo/australia/borders-50m.json'),
  ]).then(([base, australia, inland, stateBorders]) => {
    // The shared base map draws `groups.rest` as neutral land: here that is
    // every country except Australia (and Antarctica).
    const rest: FeatureCollection<Polygon | MultiPolygon> = {
      type: 'FeatureCollection',
      features: base.countries.filter((c) => c.properties.id !== 'AUS' && c.properties.continent !== 'Antarctica'),
    };
    return {...base, groups: {...base.groups, rest}, australia, inland, stateBorders};
  });
  return cache;
};

/** Loads the shared Natural Earth data plus the Australia layers. */
export const useAustraliaData = (): AustraliaData | null => {
  const [data, setData] = useState<AustraliaData | null>(null);
  const [handle] = useState(() => delayRender('Loading Australia data'));
  useEffect(() => {
    load()
      .then((d) => {
        setData(d);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return data;
};
