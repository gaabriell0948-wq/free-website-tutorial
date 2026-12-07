export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
  durationInSeconds: 35,
} as const;

export const DURATION_IN_FRAMES = VIDEO.fps * VIDEO.durationInSeconds; // 1050

/** Seconds → frame number at the composition frame rate. */
export const sec = (s: number) => Math.round(s * VIDEO.fps);

/** Area free of TikTok / Reels / Shorts UI. Keep all text inside. */
export const SAFE = {left: 60, right: 960, top: 220, bottom: 1480} as const;
