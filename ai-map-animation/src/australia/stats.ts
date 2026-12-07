/**
 * Every figure shown in "Why Most Australians Live Near the Coast", with its
 * source. See docs/australia-storyboard.md for the full table and notes.
 */
// Measured values are copied from public/geo/australia/coast-stats.json
// (regenerate with `npm run data:australia`).
const coast = {coastalStripShareOfLand: 0.111, distanceToCoastKm: {Canberra: 113}} as const;

export type Sourced = {value: number; source: string};

const ABS_REGIONAL_2024 = 'ABS, Regional population 2023–24 (Greater Capital City Statistical Areas, 30 June 2024)';

export const AU = {
  areaKm2: {value: 7_688_287, source: 'Geoscience Australia, Area of Australia – States and Territories'},
  population2024: {value: 27_200_000, source: 'ABS, National, state and territory population, June 2024 (27.2 million)'},
  capitalsTotal: {value: 18_422_809, source: ABS_REGIONAL_2024},
  coastal50kmShare2001: {value: 0.847, source: 'ABS, Year Book Australia 2004: 84.7% within 50 km of the coastline at 30 June 2001'},
  aridShare: {value: 0.7, source: 'ABS, Year Book Australia 2006: around 70% of the continent is arid or semi-arid'},
  remoteShare2021: {value: 0.02, source: 'AIHW, Rural and remote health: 1.2% Remote + 0.8% Very remote, 30 June 2021'},
  /** Measured in this project by scripts/build-australia-geodata.mjs. */
  coastalStripLandShare: {value: coast.coastalStripShareOfLand, source: 'Measured: Natural Earth 1:50m coastline, 1 km raster, Australian Albers'},
} satisfies Record<string, Sourced>;

export type City = {id: string; name: string; lon: number; lat: number; population: number; major: boolean};

/** City-centre coordinates; populations are ABS Greater Capital City areas, 30 June 2024. */
export const CITIES: City[] = [
  {id: 'sydney', name: 'SYDNEY', lon: 151.21, lat: -33.87, population: 5_557_233, major: true},
  {id: 'melbourne', name: 'MELBOURNE', lon: 144.96, lat: -37.81, population: 5_350_705, major: true},
  {id: 'brisbane', name: 'BRISBANE', lon: 153.03, lat: -27.47, population: 2_780_063, major: true},
  {id: 'perth', name: 'PERTH', lon: 115.86, lat: -31.95, population: 2_384_371, major: true},
  {id: 'adelaide', name: 'ADELAIDE', lon: 138.6, lat: -34.93, population: 1_469_163, major: true},
  {id: 'canberra', name: 'CANBERRA', lon: 149.13, lat: -35.28, population: 473_855, major: false},
  {id: 'hobart', name: 'HOBART', lon: 147.33, lat: -42.88, population: 254_930, major: false},
  {id: 'darwin', name: 'DARWIN', lon: 130.84, lat: -12.46, population: 152_489, major: false},
];

export const CAPITALS_SHARE = AU.capitalsTotal.value / AU.population2024.value; // ≈ 0.677
export const CANBERRA_INLAND_KM = coast.distanceToCoastKm.Canberra;
