import type {Feature, FeatureCollection, LineString, MultiLineString, MultiPolygon, Polygon} from 'geojson';
import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';

export type CountryProps = {id: string; name: string; continent: string};
export type Country = Feature<Polygon | MultiPolygon, CountryProps>;
export type Outline = Feature<Polygon | MultiPolygon, {id: string}>;

export type GeoData = {
  countries: Country[];
  /** Dissolved outlines (no internal borders): AFRICA, RUS, CAN, IND. */
  outlines: Record<'AFRICA' | 'RUS' | 'CAN' | 'IND', Outline>;
  /** Major rivers and lakes (Natural Earth 1:50m), for map detail. */
  rivers: FeatureCollection<LineString | MultiLineString>;
  lakes: FeatureCollection<Polygon | MultiPolygon>;
  /** Every landmass except Antarctica (shadow, terrain). */
  land: FeatureCollection<Polygon | MultiPolygon>;
  /** Grouped collections ready to draw. */
  groups: {
    africa: FeatureCollection<Polygon | MultiPolygon>;
    russia: FeatureCollection<Polygon | MultiPolygon>;
    rest: FeatureCollection<Polygon | MultiPolygon>;
  };
};

let cache: Promise<GeoData> | null = null;

const fetchJson = <T,>(file: string): Promise<T> =>
  fetch(staticFile(file)).then((r) => {
    if (!r.ok) throw new Error(`Could not load ${file}: ${r.status}`);
    return r.json() as Promise<T>;
  });

export const loadGeoData = (): Promise<GeoData> => {
  cache ??= Promise.all([
    fetchJson<FeatureCollection<Polygon | MultiPolygon, CountryProps>>('geo/countries-50m.json'),
    fetchJson<FeatureCollection<Polygon | MultiPolygon, {id: string}>>('geo/outlines-50m.json'),
    fetchJson<FeatureCollection<LineString | MultiLineString>>('geo/rivers-50m.json'),
    fetchJson<FeatureCollection<Polygon | MultiPolygon>>('geo/lakes-50m.json'),
  ]).then(([countriesFc, outlinesFc, rivers, lakes]) => {
    const countries = countriesFc.features as Country[];
    const outlines = Object.fromEntries(outlinesFc.features.map((f) => [f.properties.id, f])) as GeoData['outlines'];
    const fc = (features: Country[]): FeatureCollection<Polygon | MultiPolygon> => ({type: 'FeatureCollection', features});
    return {
      countries,
      outlines,
      rivers,
      lakes,
      land: fc(countries.filter((c) => c.properties.continent !== 'Antarctica')),
      groups: {
        africa: fc(countries.filter((c) => c.properties.continent === 'Africa')),
        russia: fc(countries.filter((c) => c.properties.id === 'RUS')),
        rest: fc(
          countries.filter(
            (c) => c.properties.continent !== 'Africa' && c.properties.id !== 'RUS' && c.properties.continent !== 'Antarctica',
          ),
        ),
      },
    };
  });
  return cache;
};

/** Loads the local Natural Earth data; holds the render until it is ready. */
export const useGeoData = (): GeoData | null => {
  const [data, setData] = useState<GeoData | null>(null);
  const [handle] = useState(() => delayRender('Loading Natural Earth data'));
  useEffect(() => {
    loadGeoData()
      .then((d) => {
        setData(d);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return data;
};
