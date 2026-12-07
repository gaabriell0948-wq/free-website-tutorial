// Remotion CLI configuration (studio, still and render commands).
// https://www.remotion.dev/docs/config
import fs from 'node:fs';
import {Config} from '@remotion/cli/config';

Config.setEntryPoint('src/index.ts');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(18);
Config.setPixelFormat('yuv420p');
Config.setOverwriteOutput(true);

// Use a preinstalled Chrome Headless Shell when one is available (for
// example in cloud containers without access to Remotion's download host).
// Set REMOTION_BROWSER to override; otherwise Remotion downloads its own.
const browser =
  process.env.REMOTION_BROWSER ??
  ['/opt/pw-browsers/chromium_headless_shell'].find((p) => fs.existsSync(p));
if (browser) Config.setBrowserExecutable(browser);
