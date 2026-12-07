// Builds the compact geo datasets the composition loads from public/geo,
// using the raw Natural Earth files in data/raw (public domain,
// https://www.naturalearthdata.com). Run with: npm run data
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {geoArea} from 'd3-geo';
import {topology} from 'topojson-server';
import {merge} from 'topojson-client';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'public/geo');
const EARTH_RADIUS_KM = 6371.0088; // IUGG mean Earth radius
const PRECISION = 3; // 0.001° ≈ 110 m, finer than the 1:50m source accuracy

const round = (v) => Math.round(v * 10 ** PRECISION) / 10 ** PRECISION;
const roundCoords = (c) => (typeof c[0] === 'number' ? [round(c[0]), round(c[1])] : c.map(roundCoords));

const load = (scale) => {
  const raw = JSON.parse(fs.readFileSync(path.join(root, 'data/raw', `ne_${scale}_admin_0_countries.geojson`), 'utf8'));
  return {
    type: 'FeatureCollection',
    features: raw.features.map((f) => ({
      type: 'Feature',
      properties: {id: f.properties.ADM0_A3, name: f.properties.NAME, continent: f.properties.CONTINENT},
      geometry: {type: f.geometry.type, coordinates: roundCoords(f.geometry.coordinates)},
    })),
  };
};

const write = (name, data) => {
  fs.writeFileSync(path.join(OUT, name), JSON.stringify(data));
  console.log(`wrote public/geo/${name} (${(fs.statSync(path.join(OUT, name)).size / 1024).toFixed(0)} KB)`);
};

fs.mkdirSync(OUT, {recursive: true});
const countries = load('50m');
write('countries-50m.json', countries);
write('countries-110m.json', load('110m'));

// Dissolved outlines (no internal borders, no antimeridian seam) for glow
// and trace effects. Shared borders are merged through a TopoJSON topology.
const topo = topology({countries}); // no quantization: exact shared vertices
const geoms = topo.objects.countries.geometries;
const dissolve = (name, test) => ({
  type: 'Feature',
  properties: {id: name},
  geometry: merge(topo, geoms.filter((g, i) => test(countries.features[i].properties))),
});
const outlines = {
  type: 'FeatureCollection',
  features: [
    dissolve('AFRICA', (p) => p.continent === 'Africa'),
    dissolve('RUS', (p) => p.id === 'RUS'),
    dissolve('CAN', (p) => p.id === 'CAN'),
    dissolve('IND', (p) => p.id === 'IND'),
  ],
};
write('outlines-50m.json', outlines);

// Rivers (major only) and lakes, for map detail.
const physical = (file, keep) => {
  const raw = JSON.parse(fs.readFileSync(path.join(root, 'data/raw', file), 'utf8'));
  return {
    type: 'FeatureCollection',
    features: raw.features
      .filter((f) => f.geometry && keep(f.properties))
      .map((f) => ({type: 'Feature', properties: {name: f.properties.name}, geometry: {type: f.geometry.type, coordinates: roundCoords(f.geometry.coordinates)}})),
  };
};
write('rivers-50m.json', physical('ne_50m_rivers_lake_centerlines.geojson', (p) => p.scalerank <= 4));
write('lakes-50m.json', physical('ne_50m_lakes.geojson', (p) => p.scalerank <= 3));

// Sanity check: spherical polygon areas computed from the dataset itself.
const km2 = (f) => (geoArea(f) * EARTH_RADIUS_KM ** 2) / 1e6;
for (const f of outlines.features) console.log(`${f.properties.id.padEnd(6)} ${km2(f).toFixed(2)}M km² (polygon area)`);
