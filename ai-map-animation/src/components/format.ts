/** 30_365_000 → "30.4M" */
export const millions = (v: number, digits = 1) => `${(v / 1e6).toFixed(digits)}M`;

/** Area multiplier label: 1.0 → "×1", 1.33 → "×1.3", 14.9 → "×15". */
export const times = (v: number) => (v < 1.05 ? '×1' : v < 2 ? `×${v.toFixed(1)}` : `×${Math.round(v)}`);
