export const COLORS = {
  ocean: '#0A1626',
  oceanDeep: '#050B14',
  oceanLit: '#10233A',
  land: '#272D36',
  border: '#48525F',
  africa: '#F2BE45', // golden yellow
  russia: '#E86A2E', // warm orange
  canada: '#4FA3D8',
  india: '#A78BE6',
  text: '#F4F1EA',
  muted: '#9AA6B8',
  guide: '#FFFFFF',
  sepia: '#C9A36B',
  ink: '#3B2A17',
} as const;

/** Old-map (1569) palette used while the sepia treatment is active. */
export const PARCHMENT = {
  paper: '#E9D9B6',
  land: '#B89865',
  border: '#6B4E2E',
  ink: '#3B2A17',
  highlight: '#A8783A',
} as const;

/** Linear mix of two #RRGGBB colours (t = 0 → a, t = 1 → b). */
export const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

export const FONTS = {
  headline: '"Bebas Neue", "Inter", "Arial Narrow", sans-serif',
  body: '"Inter", "Helvetica Neue", Arial, sans-serif',
} as const;
