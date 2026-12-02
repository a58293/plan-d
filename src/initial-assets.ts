import {jingxinHeroImage} from './character-hero-media';
import {requiredImage} from './media-library';

export type InitialAssetTracker = {
  ready: Promise<void>;
  getProgress: () => number;
  subscribe: (listener: (progress: number) => void) => () => void;
};

function firstScreenImages(pathname: string) {
  if(window.matchMedia('(max-width: 700px)').matches)return [requiredImage('brandLogo')];
  const paths = [
    requiredImage('brandLogo'),
    requiredImage('loaderArt'),
    requiredImage('loaderStar'),
  ];
  if (pathname === "/") paths.push('/opening/lotus-2026-09-still-v2.webp', '/opening/lotus-calligraphy-v1.webp');
  if (pathname === "/series/flower-gods") {
    paths.push(requiredImage('jingxinChoice'));
    if (!window.matchMedia('(max-width: 700px)').matches) {
      paths.push(requiredImage('flowerCloudSea'), requiredImage('flowerColumns'), requiredImage('jingxinForeground'));
    }
    // The unpublished seat isn't visible initially; do not block the opening on it.
  }
  if (pathname === "/series/flower-gods/jingxin") paths.push(jingxinHeroImage);

  return [...new Set(paths)];
}

// Track only visible first-screen images. The large custom font loads in the
// background with font-display: swap, so typography never blocks the visitor.
export function trackInitialAssets(pathname: string, pageCode: Promise<unknown> = Promise.resolve()): InitialAssetTracker {
  const paths = firstScreenImages(pathname);
  const listeners = new Set<(progress: number) => void>();
  let completed = 0;
  const getProgress = () => paths.length ? completed / paths.length : 1;
  const report = () => listeners.forEach(listener => listener(getProgress()));
  const load = (src: string) => new Promise<void>(resolve => {
    const image = new Image();
    const finish = () => {
      image.onload = null;
      image.onerror = null;
      completed += 1;
      report();
      resolve();
    };
    image.onload = () => {
      if (typeof image.decode === "function") void image.decode().then(finish, finish);
      else finish();
    };
    image.onerror = finish;
    image.src = src;
  });

  const ready = Promise.allSettled([...paths.map(load), pageCode]).then(() => undefined);
  return {
    ready,
    getProgress,
    subscribe(listener) {
      listeners.add(listener);
      listener(getProgress());
      return () => listeners.delete(listener);
    },
  };
}

// Kept as a small compatibility helper for checks and future callers.
export async function waitForInitialAssets(pathname: string, _fontsReady?: Promise<unknown>) {
  await trackInitialAssets(pathname).ready;
}
