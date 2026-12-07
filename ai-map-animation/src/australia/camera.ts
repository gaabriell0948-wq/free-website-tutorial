import {makeCameraRig, type CameraKey} from '../lib/camera-rig';
import {CUES, SCENES} from './timeline';
import {sec} from '../config/video';

const E = 1; // Equal Earth throughout: an equal-area map, so the strip and the interior keep their true proportions.

/** Australia fills the frame between the top text band and the bottom safe line. */
const HOME = {lon: 134.2, lat: -23.6, scale: 1330};

export const AU_CAMERA_KEYS: CameraKey[] = [
  // 1 · Hook: from the Indian Ocean and the islands to the north, glide in.
  {frame: SCENES.hook.from, lon: 119, lat: -6, scale: 560, roll: -1.2, blend: E},
  {frame: SCENES.hook.to - sec(0.4), lon: HOME.lon, lat: HOME.lat - 0.4, scale: HOME.scale * 0.97, roll: 0, blend: E},
  // 2–3 · Night, cities and capitals: an almost-still, slow push.
  {frame: SCENES.capitals.to, lon: HOME.lon, lat: HOME.lat, scale: HOME.scale * 1.03, roll: 0, blend: E},
  // 4 · Strip: the trace runs at home framing, then dive to the south-east
  //     coast to show what 50 km looks like, then pull back out.
  {frame: CUES.zoomIn - sec(0.6), lon: HOME.lon + 0.6, lat: HOME.lat - 0.3, scale: HOME.scale * 1.06, roll: 0, blend: E},
  {frame: CUES.zoomIn + sec(1.3), lon: 150.25, lat: -34.75, scale: 11000, roll: 0, blend: E},
  {frame: CUES.zoomOut, lon: 150.3, lat: -34.7, scale: 11500, roll: 0, blend: E},
  {frame: CUES.zoomOut + sec(1.5), lon: HOME.lon, lat: HOME.lat, scale: HOME.scale, roll: 0, blend: E},
  // 5 · Interior: a slow push with a slight roll.
  {frame: SCENES.interior.to, lon: HOME.lon, lat: HOME.lat - 0.2, scale: HOME.scale * 1.05, roll: 0.5, blend: E},
  // 6 · Close: pull back to leave room for the headline.
  {frame: SCENES.close.to, lon: HOME.lon, lat: HOME.lat + 0.6, scale: HOME.scale * 0.93, roll: 0, blend: E},
];

export const auCameraAt = makeCameraRig(AU_CAMERA_KEYS);
