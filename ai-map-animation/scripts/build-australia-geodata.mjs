// Builds the Australia datasets for the "Why Most Australians Live Near the
// Coast" composition, from Natural Earth 1:50m (public domain):
//
//   public/geo/australia/outline-50m.json   Australia (mainland + islands)
//   public/geo/australia/borders-50m.json   state and territory borders
//   public/geo/australia/inland-50km.json   land more than 50 km from the sea
//   public/geo/australia/coast-stats.json   areas measured here (see below)
//
// The 50 km strip is measured, not drawn by eye: the coastline is
// rasterised at 1 km in the Australian Albers equal-area projection
// (GDA94 / EPSG:3577 parameters: standard parallels 18°S and 36°S, central
// meridian 132°E), an exact Euclidean distance transform gives every land
// cell its distance to the sea, and the 50 km contour becomes the inland
// polygon. The coastal strip is the land outside it.
//
// Run with: npm run data:australia
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {geoArea, geoConicEqualArea} from 'd3-geo';
import {contours} from 'd3-contour';
import {topology} from 'topojson-server';
import {mesh} from 'topojson-client';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'public/geo/australia');
const R = 6371.0088; // km, IUGG mean Earth radius
const RES = 1; // km per raster cell
const BAND_KM = 50;
const PRECISION = 3;

const round = (v) => Math.round(v * 10 ** PRECISION) / 10 ** PRECISION;
const roundCoords = (c) => (typeof c[0] === 'number' ? [round(c[0]), round(c[1])] : c.map(roundCoords));
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(root, 'data/raw', f), 'utf8'));
const write = (name, data) => {
  fs.writeFileSync(path.join(OUT, name), JSON.stringify(data));
  console.log(`wrote public/geo/australia/${name} (${(fs.statSync(path.join(OUT, name)).size / 1024).toFixed(0)} KB)`);
};

// --- Source shapes ---------------------------------------------------------
const country = readJson('ne_50m_admin_0_countries.geojson').features.find((f) => f.properties.ADM0_A3 === 'AUS');
const states = readJson('ne_50m_admin_1_states_provinces.geojson').features.filter((f) => f.properties.adm0_a3 === 'AUS');

// Australian Albers, in kilometres (scale = Earth radius → units of km).
const albers = geoConicEqualArea().parallels([-18, -36]).rotate([-132, 0]).center([0, 0]).scale(R).translate([0, 0]);

// --- Rasterise the land (even-odd scanline fill of every ring) -------------
const rings = country.geometry.coordinates.flat(1).map((ring) => ring.map((p) => albers(p)));
let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
for (const ring of rings)
  for (const [x, y] of ring) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
const MARGIN = BAND_KM + 20;
x0 -= MARGIN;
y0 -= MARGIN;
const W = Math.ceil((x1 + MARGIN - x0) / RES);
const H = Math.ceil((y1 + MARGIN - y0) / RES);
const land = new Uint8Array(W * H);
for (let j = 0; j < H; j++) {
  const y = y0 + (j + 0.5) * RES;
  const xs = [];
  for (const ring of rings)
    for (let k = 0, n = ring.length; k < n - 1; k++) {
      const [ax, ay] = ring[k];
      const [bx, by] = ring[k + 1];
      if (ay <= y !== by <= y) xs.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
    }
  xs.sort((a, b) => a - b);
  for (let k = 0; k + 1 < xs.length; k += 2) {
    const from = Math.max(0, Math.ceil((xs[k] - x0) / RES - 0.5));
    const to = Math.min(W - 1, Math.floor((xs[k + 1] - x0) / RES - 0.5));
    for (let i = from; i <= to; i++) land[j * W + i] = 1;
  }
}

// --- Exact Euclidean distance transform (Felzenszwalb & Huttenlocher) ------
const INF = 1e20;
const edt1d = (f, n) => {
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  let k = 0;
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  for (let q = 1; q < n; q++) {
    let s;
    do {
      const p = v[k];
      s = (f[q] + q * q - (f[p] + p * p)) / (2 * q - 2 * p);
    } while (s <= z[k] && --k >= 0);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) ** 2 + f[v[k]];
  }
  return d;
};
const dist2 = new Float64Array(W * H);
for (let i = 0; i < W * H; i++) dist2[i] = land[i] ? INF : 0;
for (let i = 0; i < W; i++) {
  const col = new Float64Array(H);
  for (let j = 0; j < H; j++) col[j] = dist2[j * W + i];
  const d = edt1d(col, H);
  for (let j = 0; j < H; j++) dist2[j * W + i] = d[j];
}
for (let j = 0; j < H; j++) {
  const d = edt1d(dist2.subarray(j * W, (j + 1) * W), W);
  dist2.set(d, j * W);
}
// Distance from a land cell centre to the nearest sea cell centre, minus
// half a cell: the distance to the coastline itself.
const distKm = (i) => Math.max(0, Math.sqrt(dist2[i]) * RES - RES / 2);

// --- Measure -----------------------------------------------------------------
let landCells = 0;
let bandCells = 0;
const inland = new Float64Array(W * H);
for (let i = 0; i < W * H; i++) {
  if (!land[i]) continue;
  landCells++;
  if (distKm(i) <= BAND_KM) bandCells++;
  inland[i] = distKm(i);
}
const landKm2 = landCells * RES * RES;
const bandKm2 = bandCells * RES * RES;
const vectorKm2 = geoArea(country) * R * R;
const at = (lon, lat) => {
  const [x, y] = albers([lon, lat]);
  const i = Math.floor((x - x0) / RES);
  const j = Math.floor((y - y0) / RES);
  return land[j * W + i] ? Math.round(distKm(j * W + i)) : 0;
};

// --- The 50 km contour → inland polygon (lon/lat) -----------------------------
const [inlandGeom] = contours().size([W, H]).thresholds([BAND_KM]).smooth(true)(inland);
const toLonLat = ([gx, gy]) => albers.invert([x0 + gx * RES, y0 + gy * RES]);

// Douglas–Peucker in raster units, so the polygon stays light to draw.
const simplify = (pts, tol) => {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    let best = -1;
    let idx = -1;
    for (let k = a + 1; k < b; k++) {
      const d = Math.abs((bx - ax) * (ay - pts[k][1]) - (ax - pts[k][0]) * (by - ay)) / len;
      if (d > best) [best, idx] = [d, k];
    }
    if (best > tol) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return pts.filter((_, k) => keep[k]);
};
// A closed ring starts and ends on the same point: split it at the vertex
// farthest from the start and simplify the two open halves.
const simplifyRing = (ring, tol) => {
  const [sx, sy] = ring[0];
  let m = 0;
  ring.forEach(([x, y], k) => {
    if (Math.hypot(x - sx, y - sy) > Math.hypot(ring[m][0] - sx, ring[m][1] - sy)) m = k;
  });
  if (m === 0) return ring;
  return [...simplify(ring.slice(0, m + 1), tol).slice(0, -1), ...simplify(ring.slice(m), tol)];
};
const polys = inlandGeom.coordinates
  .map((poly) => poly.map((ring) => simplifyRing(ring, 0.6 / RES).map(toLonLat)).filter((ring) => ring.length >= 4))
  .filter((poly) => poly.length > 0);
let inlandFeature = {type: 'Feature', properties: {id: 'INLAND_50KM'}, geometry: {type: 'MultiPolygon', coordinates: roundCoords(polys)}};
// d3-geo wants clockwise exterior rings; flip if the winding came out inverted.
if (geoArea(inlandFeature) > 2 * Math.PI) {
  inlandFeature.geometry.coordinates = inlandFeature.geometry.coordinates.map((poly) => poly.map((ring) => [...ring].reverse()));
}
const inlandKm2 = geoArea(inlandFeature) * R * R;

// --- Write -------------------------------------------------------------------
fs.mkdirSync(OUT, {recursive: true});
write('outline-50m.json', {
  type: 'Feature',
  properties: {id: 'AUS', name: 'Australia'},
  geometry: {type: country.geometry.type, coordinates: roundCoords(country.geometry.coordinates)},
});
const statesFc = {
  type: 'FeatureCollection',
  features: states.map((f) => ({type: 'Feature', properties: {name: f.properties.name}, geometry: f.geometry})),
};
const topo = topology({states: statesFc}, 1e5);
const borders = mesh(topo, topo.objects.states, (a, b) => a !== b);
write('borders-50m.json', {type: 'Feature', properties: {}, geometry: {type: borders.type, coordinates: roundCoords(borders.coordinates)}});
write('inland-50km.json', inlandFeature);

const stats = {
  method: `Natural Earth 1:50m coastline, ${RES} km raster in Australian Albers (EPSG:3577 parameters), exact Euclidean distance transform`,
  bandKm: BAND_KM,
  landKm2: Math.round(landKm2),
  landKm2Vector: Math.round(vectorKm2),
  coastalStripKm2: Math.round(bandKm2),
  coastalStripShareOfLand: Math.round((bandKm2 / landKm2) * 1000) / 1000,
  inlandPolygonKm2: Math.round(inlandKm2),
  distanceToCoastKm: {
    Sydney: at(151.21, -33.87),
    Melbourne: at(144.96, -37.81),
    Brisbane: at(153.03, -27.47),
    Perth: at(115.86, -31.95),
    Adelaide: at(138.6, -34.93),
    Hobart: at(147.33, -42.88),
    Darwin: at(130.84, -12.46),
    Canberra: at(149.13, -35.28),
    AliceSprings: at(133.88, -23.7),
  },
};
fs.writeFileSync(path.join(OUT, 'coast-stats.json'), JSON.stringify(stats, null, 2) + '\n');
console.log(stats);
