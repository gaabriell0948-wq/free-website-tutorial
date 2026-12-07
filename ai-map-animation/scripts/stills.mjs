// Renders key storyboard frames as PNG stills (bundles once).
// Usage: node scripts/stills.mjs [frame ...]   → out/stills/frame-XXXX.png
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = process.env.REMOTION_BROWSER ?? ['/opt/pw-browsers/chromium_headless_shell'].find((p) => fs.existsSync(p));
const frames = process.argv.slice(2).map(Number);
const list = frames.length ? frames : [30, 75, 180, 270, 345, 450, 600, 670, 780, 830, 900, 1000, 1049];
const id = process.env.COMPOSITION ?? 'AfricaTrueSize-Preview';

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const composition = await selectComposition({serveUrl, id, browserExecutable: browser});
fs.mkdirSync(path.join(root, 'out/stills'), {recursive: true});
for (const frame of list) {
  const output = path.join(root, 'out/stills', `frame-${String(frame).padStart(4, '0')}.png`);
  await renderStill({composition, serveUrl, frame, output, browserExecutable: browser, scale: Number(process.env.SCALE ?? 0.5)});
  console.log('wrote', path.relative(root, output));
}
