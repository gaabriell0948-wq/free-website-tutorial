// Two-pass EBU R128 loudness mastering of a rendered video's soundtrack:
// -14 LUFS integrated, -1.5 dBTP true peak (the usual target for TikTok,
// Reels and YouTube Shorts). The video stream is copied untouched.
// Usage: node scripts/master-audio.mjs <input.mp4> <output.mp4>
import {spawnSync} from 'node:child_process';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('usage: node scripts/master-audio.mjs <input.mp4> <output.mp4>');
  process.exit(1);
}
const TARGET = {I: -14, TP: -1.5, LRA: 11};
// A transparent peak limiter (-5 dBFS) catches effect transients first, so the
// loudness gain is not held back by a few short peaks.
const LIMIT = 'alimiter=limit=0.56:attack=4:release=60:level=false:latency=true';
const base = `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}`;
const probe = (stream) =>
  parseFloat(spawnSync('ffprobe', ['-v', 'error', '-select_streams', stream, '-show_entries', 'stream=duration', '-of', 'csv=p=0', input], {encoding: 'utf8'}).stdout);
const videoDuration = probe('v');
const hasVideo = Number.isFinite(videoDuration);
// Trim the audio to the exact video (or source) length so the file loops cleanly.
const duration = (hasVideo ? videoDuration : probe('a')).toFixed(3);

const ffmpeg = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], {encoding: 'utf8'});
  if (r.status !== 0) throw new Error(`ffmpeg failed:\n${r.stderr}`);
  return r.stderr;
};

// Pass 1: measure.
const log = ffmpeg(['-i', input, '-af', `${LIMIT},${base}:print_format=json`, '-f', 'null', '-']);
const json = JSON.parse(log.slice(log.lastIndexOf('{'), log.lastIndexOf('}') + 1));

// Pass 2: apply a linear (transparent) gain using the measurement.
const filter =
  `${base}:linear=true:measured_I=${json.input_i}:measured_TP=${json.input_tp}` +
  `:measured_LRA=${json.input_lra}:measured_thresh=${json.input_thresh}:offset=${json.target_offset}`;
const audioOut = output.endsWith('.wav') ? ['-c:a', 'pcm_s16le'] : ['-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart'];
const videoMap = hasVideo ? ['-map', '0:v', '-c:v', 'copy'] : [];
ffmpeg(['-y', '-i', input, ...videoMap, '-map', '0:a', '-af', `${LIMIT},${filter},aresample=48000,atrim=0:${duration}`, '-t', duration, ...audioOut, output]);

const check = ffmpeg(['-i', output, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
const I = check.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop();
const P = check.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop();
console.log(`mastered ${output}: input ${json.input_i} LUFS → ${I?.replace(/\s+/g, ' ')}, true ${P?.replace(/\s+/g, ' ')}`);
