// Every number shown on screen, with its source. Do not add figures here
// without a source. Polygon areas measured from the Natural Earth data are
// only used for geometry, never as on-screen statistics.

export const STATS = {
  africaKm2: {
    value: 30_365_000,
    label: '30.4M km²',
    source: 'Encyclopaedia Britannica, "Africa" (about 30,365,000 km²)',
  },
  russiaKm2: {
    value: 17_098_242,
    label: '17.1M km²',
    source: 'CIA World Factbook, "Russia" (17,098,242 km²)',
  },
  canadaKm2: {
    value: 9_984_670,
    label: '10.0M km²',
    source: 'CIA World Factbook, "Canada" (9,984,670 km²)',
  },
  indiaKm2: {
    value: 3_287_263,
    label: '3.3M km²',
    source: 'CIA World Factbook, "India" (3,287,263 km²)',
  },
  mercatorYear: {
    value: 1569,
    source: 'Encyclopaedia Britannica, "Mercator projection"',
  },
} as const;

/**
 * Mercator area scale factor at a latitude: 1 / cos²(φ).
 * Snyder, Map Projections: A Working Manual, USGS Professional Paper 1395.
 */
export const mercatorAreaFactor = (latDeg: number) => 1 / Math.cos((latDeg * Math.PI) / 180) ** 2;

/** Africa minus Russia: 30,365,000 − 17,098,242 ≈ 13.3M km² (≈ Canada + India). */
export const AFRICA_MINUS_RUSSIA_KM2 = STATS.africaKm2.value - STATS.russiaKm2.value;

/** Russia's share of Africa's area: 17.1 / 30.4 ≈ 56 %. */
export const RUSSIA_SHARE_OF_AFRICA = STATS.russiaKm2.value / STATS.africaKm2.value;
