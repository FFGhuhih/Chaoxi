import { clock, frame, frameLoop, init, surface } from 'vgpu';
import type { Frame } from 'vgpu';
import { createRealisticOcean } from '../realistic-ocean/examples/realistic-ocean/realistic-ocean';

declare global {
  interface Window { chaoxiTestMode?: { active?: boolean } | null }
}

let stopped = false;
let disposeCurrent: (() => void) | undefined;

async function start(): Promise<void> {
  if (stopped || !window.chaoxiTestMode?.active || !navigator.gpu) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'test-mode-ocean-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.tabIndex = -1;
  document.body.prepend(canvas);
  document.body.classList.add('chaoxi-test-ocean');
  document.documentElement.classList.add('chaoxi-test-ocean-active');

  let gpu: Awaited<ReturnType<typeof init>> | undefined;
  let ocean: Awaited<ReturnType<typeof createRealisticOcean>> | undefined;
  let stopLoop: (() => void) | undefined;
  let disposeSurface: (() => void) | undefined;
  let removeResize: (() => void) | undefined;
  let disposed = false;

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    stopLoop?.();
    removeResize?.();
    ocean?.dispose();
    disposeSurface?.();
    gpu?.dispose();
    canvas.remove();
    document.body.classList.remove('chaoxi-test-ocean');
    document.documentElement.classList.remove('chaoxi-test-ocean-active');
  };
  disposeCurrent = cleanup;

  try {
    gpu = await init();
    if (stopped || disposed) { gpu.dispose(); cleanup(); return; }
    const output = surface(gpu, canvas, { dpr: [1, 1.25], label: 'chaoxi-test-mode-ocean' });
    disposeSurface = () => output.dispose();
    const size = (): [number, number] => [output.size[0], output.size[1]];
    ocean = await createRealisticOcean(gpu, {
      size: size(),
      sunDirection: [0, Math.sin(2.6 * Math.PI / 180), -Math.cos(2.6 * Math.PI / 180)],
      windSpeed: 4,
      cloudCoverage: 0.77,
      exposure: 1.3,
      bloomIntensity: 0.018,
    });
    if (stopped || disposed) { cleanup(); return; }

    const time = clock(gpu);
    const scene = { position: [0, 8, 0] as const, target: [0, 0, -100] as const, fov: 48 };
    const render = (currentFrame: Frame, seconds: number, deltaSeconds: number) => {
      if (stopped || disposed || !ocean) return;
      ocean.encode(currentFrame, {
        time: seconds,
        deltaSeconds,
        camera: scene,
      }, output);
    };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    removeResize = output.onResize(() => {
      ocean?.resize(size());
      if (reducedMotion) frame(gpu!, (currentFrame) => render(currentFrame, 0, 0));
    });
    if (reducedMotion) frame(gpu, (currentFrame) => render(currentFrame, 0, 0));
    else {
      const loop = frameLoop(gpu, (currentFrame) => {
        if (!document.hidden) render(currentFrame, time.time, Math.min(time.deltaTime, 0.1));
      });
      stopLoop = () => loop.stop();
    }
    void gpu.lost.then(() => cleanup());
  } catch (error) {
    console.warn('測試模式海景背景無法啟動：', error);
    cleanup();
  }
}

void start();

window.addEventListener('pagehide', () => {
  stopped = true;
  disposeCurrent?.();
}, { once: true });
