import {COLORS} from '../config/theme';

/** The Africa film's palette, extended with the Australian landscape. */
export const AU_COLORS = {
  ...COLORS,
  ochre: '#D07A3E', // daylight land
  desert: '#B4492A', // the dry interior
  night: '#161C26', // land at night
  strip: '#F2BE45', // the coastal strip: the film's signature gold
  light: '#FFD98A', // city lights
  lightCore: '#FFF4DA',
  sea: '#4FA3D8',
} as const;

/** Linear mix of two #RRGGBB colours that returns #RRGGBB, so the result can be mixed again. */
export const mixHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};
