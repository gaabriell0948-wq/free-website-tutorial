import '@fontsource/bebas-neue/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';

const FACES = ['400 100px "Bebas Neue"', '500 40px "Inter"', '600 40px "Inter"', '700 40px "Inter"', '800 40px "Inter"'];

/** Blocks rendering until the locally bundled fonts are loaded. */
export const useFonts = () => {
  const [handle] = useState(() => delayRender('Loading fonts'));
  useEffect(() => {
    Promise.all(FACES.map((f) => document.fonts.load(f)))
      .then(() => continueRender(handle))
      .catch((e) => cancelRender(e));
  }, [handle]);
};
