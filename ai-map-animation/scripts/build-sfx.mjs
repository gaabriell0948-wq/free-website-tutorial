// Synthesises the music bed and every sound effect as WAV files in
// public/audio/sfx. Pure DSP with a seeded random generator, so the output is
// deterministic, license-free and needs no downloads. Placement and mixing
// happen in src/audio/Soundtrack.tsx, from the same cues as the visuals.
// Run with: npm run sfx
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'public/audio/sfx');
const SR = 48000;
const TAU = Math.PI * 2;

// ---------- helpers ----------------------------------------------------------
const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const buf = (sec) => new Float32Array(Math.round(sec * SR));
const noise = (n, seed) => {
  const r = mulberry32(seed);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = r() * 2 - 1;
  return b;
};
/** One-pole low-pass with a (possibly time-varying) cutoff in Hz. */
const lowpass = (x, cutoff) => {
  const y = new Float32Array(x.length);
  let z = 0;
  for (let i = 0; i < x.length; i++) {
    const fc = typeof cutoff === 'function' ? cutoff(i / SR) : cutoff;
    const a = 1 - Math.exp((-TAU * fc) / SR);
    z += a * (x[i] - z);
    y[i] = z;
  }
  return y;
};
const highpass = (x, cutoff) => {
  const lp = lowpass(x, cutoff);
  return x.map((v, i) => v - lp[i]);
};
/** RBJ band-pass biquad with a time-varying centre frequency. */
const bandpass = (x, centre, q = 2) => {
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const f = typeof centre === 'function' ? centre(i / SR) : centre;
    const w = (TAU * Math.min(f, SR * 0.45)) / SR;
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    const b0 = alpha / a0, b2 = -alpha / a0, a1 = (-2 * Math.cos(w)) / a0, a2 = (1 - alpha) / a0;
    const v = b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v;
    y[i] = v;
  }
  return y;
};
/** Sine oscillator with a frequency function (Hz over time). */
const osc = (sec, freq, shape = 'sine') => {
  const b = buf(sec);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const f = typeof freq === 'function' ? freq(i / SR) : freq;
    ph += (TAU * f) / SR;
    const p = (ph / TAU) % 1;
    b[i] = shape === 'sine' ? Math.sin(ph) : shape === 'saw' ? 2 * p - 1 : shape === 'square' ? (p < 0.5 ? 1 : -1) : 1 - 4 * Math.abs(p - 0.5);
  }
  return b;
};
const env = (x, fn) => x.map((v, i) => v * fn(i / SR, x.length / SR));
const expDecay = (k) => (t) => Math.exp(-t * k);
const attackDecay = (a, k) => (t) => (t < a ? t / a : Math.exp(-(t - a) * k));
const add = (a, b, gain = 1, offsetSec = 0) => {
  const o = Math.round(offsetSec * SR);
  for (let i = 0; i < b.length && i + o < a.length; i++) if (i + o >= 0) a[i + o] += b[i] * gain;
  return a;
};
const fadeEdges = (x, inSec = 0.005, outSec = 0.02) => {
  const ni = Math.round(inSec * SR), no = Math.round(outSec * SR);
  for (let i = 0; i < ni && i < x.length; i++) x[i] *= i / ni;
  for (let i = 0; i < no && i < x.length; i++) x[x.length - 1 - i] *= i / no;
  return x;
};
/** Small Schroeder reverb (mono in, returns wet signal). */
const reverb = (x, sec = 1.6, mixLen = 2) => {
  const out = new Float32Array(x.length + Math.round(sec * mixLen * SR));
  const combs = [1557, 1617, 1491, 1422, 1277, 1356].map((d) => Math.round((d * SR) / 44100));
  const g = Math.pow(10, (-3 * 1557) / 44100 / sec);
  for (const d of combs) {
    const line = new Float32Array(d);
    let idx = 0, lp = 0;
    for (let i = 0; i < out.length; i++) {
      const inp = i < x.length ? x[i] : 0;
      const yv = line[idx];
      lp = lp * 0.3 + yv * 0.7;
      line[idx] = inp + lp * g;
      idx = (idx + 1) % d;
      out[i] += yv / combs.length;
    }
  }
  for (const d of [225, 556, 441].map((v) => Math.round((v * SR) / 44100))) {
    const line = new Float32Array(d);
    let idx = 0;
    for (let i = 0; i < out.length; i++) {
      const bv = line[idx];
      const v = -0.5 * out[i] + bv;
      line[idx] = out[i] + 0.5 * bv;
      idx = (idx + 1) % d;
      out[i] = v;
    }
  }
  return out;
};
const withReverb = (dry, sec, wet) => {
  const r = reverb(dry, sec);
  return add(r.map((v) => v * wet), dry, 1);
};
const softClip = (x, drive = 1.5) => x.map((v) => Math.tanh(v * drive) / Math.tanh(drive));

// ---------- WAV output ---------------------------------------------------------
const normalize = (chs, peakDb) => {
  let peak = 0;
  for (const c of chs) for (const v of c) peak = Math.max(peak, Math.abs(v));
  const g = peak > 0 ? Math.pow(10, peakDb / 20) / peak : 1;
  return chs.map((c) => c.map((v) => v * g));
};
/** Drops the inaudible tail (below -66 dBFS) left by decays and reverbs. */
const trimTail = (chs) => {
  const floor = Math.pow(10, -66 / 20);
  let last = 0;
  for (const c of chs) for (let i = c.length - 1; i > last; i--) if (Math.abs(c[i]) > floor) { last = i; break; }
  const n = Math.min(chs[0].length, last + Math.round(0.05 * SR));
  return chs.map((c) => fadeEdges(c.slice(0, n), 0, 0.03));
};
const writeWav = (name, channels, peakDb = -1) => {
  const chs = trimTail(normalize(Array.isArray(channels) ? channels : [channels], peakDb));
  const n = chs[0].length, nc = chs.length;
  const data = Buffer.alloc(n * nc * 2);
  for (let i = 0; i < n; i++)
    for (let c = 0; c < nc; c++) data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(chs[c][i] * 32767))), (i * nc + c) * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(nc, 22); h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * nc * 2, 28); h.writeUInt16LE(nc * 2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(OUT, `${name}.wav`), Buffer.concat([h, data]));
  console.log(`sfx/${name}.wav  ${(n / SR).toFixed(2)}s  ${nc === 2 ? 'stereo' : 'mono'}`);
};
/** Mono → stereo with a slow pan sweep (-1 left … 1 right). */
const panSweep = (x, from, to) => {
  const L = new Float32Array(x.length), R = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const p = from + (to - from) * (i / x.length);
    const a = ((p + 1) * Math.PI) / 4;
    L[i] = x[i] * Math.cos(a); R[i] = x[i] * Math.sin(a);
  }
  return [L, R];
};

fs.mkdirSync(OUT, {recursive: true});

// ---------- music bed: 36 s A-minor drone with a slow pulse -----------------------
{
  const sec = 36;
  const L = buf(sec), R = buf(sec);
  const voices = [
    [55, 0.5], [82.41, 0.32], [110, 0.26], [164.81, 0.14], [220, 0.08], [261.63, 0.05], [329.63, 0.035],
  ];
  voices.forEach(([f, a], k) => {
    const lfo = (t) => 0.75 + 0.25 * Math.sin(TAU * (0.05 + k * 0.013) * t + k);
    const l = env(lowpass(osc(sec, f * 0.9985, k < 2 ? 'sine' : 'saw'), 900), (t) => lfo(t));
    const r = env(lowpass(osc(sec, f * 1.0015, k < 2 ? 'sine' : 'saw'), 900), (t) => lfo(t + 3));
    add(L, l, a); add(R, r, a);
  });
  // Airy texture.
  add(L, lowpass(highpass(noise(L.length, 3), 300), 2500), 0.02);
  add(R, lowpass(highpass(noise(R.length, 4), 300), 2500), 0.02);
  // Soft low pulse every 0.6 s (100 bpm).
  for (let t = 0; t < sec; t += 0.6) {
    const p = env(osc(0.5, (u) => 70 - 30 * u), attackDecay(0.005, 9));
    add(L, p, 0.35, t); add(R, p, 0.35, t);
  }
  writeWav('music-bed', [fadeEdges(L, 0.4, 0.3), fadeEdges(R, 0.4, 0.3)], -6);
}

// ---------- hits & impacts -------------------------------------------------------
writeWav('sub-hit', withReverb(env(add(osc(2.2, (t) => 38 + 50 * Math.exp(-t * 6)), env(highpass(noise(4000, 5), 2000), expDecay(80)), 0.4), attackDecay(0.003, 2.2)), 2.2, 0.25));
writeWav('boom', withReverb(softClip(env(add(osc(4, (t) => 32 + 60 * Math.exp(-t * 4)), lowpass(noise(4 * SR, 6), (t) => 1800 * Math.exp(-t * 3) + 80), 0.6), attackDecay(0.004, 0.9)), 1.4), 3.2, 0.45));
writeWav('thunk', env(add(osc(0.35, (t) => 140 * Math.exp(-t * 6) + 60), lowpass(noise(0.35 * SR, 7), 900), 0.3), attackDecay(0.002, 18)));
writeWav('land-thud', withReverb(env(add(osc(1.2, (t) => 45 + 70 * Math.exp(-t * 10)), lowpass(noise(1.2 * SR, 8), 600), 0.5), attackDecay(0.003, 5)), 1.8, 0.35));
writeWav('stamp', withReverb(fadeEdges(add(env(osc(0.4, (t) => 90 + 120 * Math.exp(-t * 30)), attackDecay(0.002, 14)), env(bandpass(noise(0.4 * SR, 9), 1800, 0.8), attackDecay(0.001, 30)), 0.8)), 0.6, 0.2));

// ---------- whooshes --------------------------------------------------------------
const whoosh = (sec, seed, fromHz, toHz, panFrom = -0.6, panTo = 0.6) =>
  panSweep(env(bandpass(noise(sec * SR, seed), (t) => fromHz * Math.pow(toHz / fromHz, Math.sin((Math.PI * t) / sec / 2)), 1.2), (t) => Math.pow(Math.sin((Math.PI * t) / sec), 2)), panFrom, panTo);
writeWav('whoosh-slow', whoosh(1.6, 10, 150, 1400));
writeWav('whoosh', whoosh(0.9, 11, 250, 2600, 0.5, -0.5));
writeWav('whoosh-fast', whoosh(0.5, 12, 400, 4000, -0.3, 0.7));
writeWav('lift', whoosh(0.8, 13, 200, 1800, 0, 0.3));

// ---------- glitch, ticks, pops ---------------------------------------------------
{
  const r = mulberry32(14);
  const g = buf(0.3);
  for (let s = 0; s < g.length; s += Math.round(SR * (0.012 + r() * 0.02))) {
    const len = Math.round(SR * (0.006 + r() * 0.014));
    const f = 200 + r() * 3000;
    for (let i = 0; i < len && s + i < g.length; i++) g[s + i] = (Math.sin((TAU * f * i) / SR) > 0 ? 1 : -1) * (0.4 + r() * 0.6) * (r() < 0.5 ? 1 : 0.6);
  }
  // Bit-crush.
  writeWav('glitch', fadeEdges(g.map((v) => Math.round(v * 6) / 6)), -3);
}
writeWav('tick', env(osc(0.03, 3200), attackDecay(0.0005, 220)), -4);
writeWav('pop', env(osc(0.08, (t) => 900 + 600 * Math.exp(-t * 80)), attackDecay(0.001, 60)), -4);
writeWav('liquid-drain', fadeEdges(env(osc(0.6, (t) => 700 * Math.exp(-t * 3) + 120 + 40 * Math.sin(TAU * 18 * t)), attackDecay(0.02, 5))), -4);

// ---------- 1569: ship, wind, quill -----------------------------------------------
{
  const sec = 3.6;
  const wind = env(bandpass(noise(sec * SR, 15), (t) => 400 + 250 * Math.sin(TAU * 0.4 * t), 0.7), (t) => 0.5 + 0.5 * Math.sin((Math.PI * t) / sec));
  const creak = buf(sec);
  const r = mulberry32(16);
  for (const at of [0.4, 1.5, 2.6]) {
    const len = 0.45 + r() * 0.2;
    // Wood creak: pulse train at a gliding rate, resonated.
    const c = env(bandpass(osc(len, (t) => 35 + 30 * Math.sin((Math.PI * t) / len), 'saw'), 520, 6), (t) => Math.sin((Math.PI * t) / len));
    add(creak, c, 1.2, at);
  }
  const L = add(wind.slice(), creak, 0.8), R = add(highpass(wind, 150), creak, 0.6, 0.01);
  writeWav('ship-wind', [fadeEdges(L, 0.3, 0.5), fadeEdges(R, 0.3, 0.5)], -3);
}
{
  const sec = 2.2;
  const r = mulberry32(17);
  const gate = (t) => (Math.sin(TAU * (7 + 3 * Math.sin(TAU * 0.7 * t)) * t) > 0.2 ? 0.6 + 0.4 * r() : 0.05);
  writeWav('quill', fadeEdges(env(bandpass(highpass(noise(sec * SR, 18), 2500), 5200, 1.5), gate), 0.05, 0.2), -6);
}

// ---------- distortion & morph ----------------------------------------------------
writeWav('stretch', fadeEdges(env(osc(0.55, (t) => 180 * Math.pow(3.2, t / 0.55) * (1 + 0.03 * Math.sin(TAU * 11 * t)), 'tri'), (t) => Math.sin((Math.PI * t) / 0.55)), 0.01, 0.05), -4);
{
  // Riser: rising filtered noise + tone, ends abruptly (cut to silence).
  const sec = 6;
  const n = env(bandpass(noise(sec * SR, 19), (t) => 200 * Math.pow(30, t / sec), 2.5), (t) => Math.pow(t / sec, 2.2));
  const tone = env(osc(sec, (t) => 110 * Math.pow(4, t / sec), 'saw'), (t) => 0.25 * Math.pow(t / sec, 2));
  const m = add(n, lowpass(tone, 2000));
  writeWav('riser', panSweep(fadeEdges(m, 0.2, 0.01), -0.2, 0.2), -2);
}
{
  const sec = 0.9;
  const s = env(bandpass(noise(sec * SR, 20), (t) => 300 * Math.pow(12, t / sec), 1), (t) => Math.pow(t / sec, 3));
  writeWav('reverse-swell', fadeEdges(s, 0.05, 0.01), -3);
}
writeWav('deflate', withReverb(fadeEdges(env(add(osc(1.4, (t) => 90 * Math.exp(-t * 1.6) + 28, 'saw'), lowpass(noise(1.4 * SR, 21), (t) => 900 * Math.exp(-t * 2) + 60), 0.5).map((v) => v * 0.6), attackDecay(0.05, 1.6)), 0.05, 0.2), 1.5, 0.25), -2);
writeWav('swell', fadeEdges(env(add(add(osc(2.4, 220), osc(2.4, 277.18), 0.7), osc(2.4, 329.63), 0.5), (t) => Math.sin((Math.PI * t) / 2.4) ** 2), 0.05, 0.05), -6);

// ---------- chimes (bell: inharmonic partials) --------------------------------------
const bell = (f, sec = 2.4) => {
  const partials = [[1, 1], [2.0, 0.5], [2.76, 0.35], [5.4, 0.2], [8.93, 0.1]];
  const b = buf(sec);
  partials.forEach(([m, a], k) => add(b, env(osc(sec, f * m), attackDecay(0.002, 2.2 + k * 1.3)), a));
  return withReverb(b, 2, 0.3);
};
writeWav('chime-1', bell(880), -3);
writeWav('chime-2', bell(1318.5), -3);
