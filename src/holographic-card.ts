import { createRenderer } from '../holographic-card/examples/holographic-card/renderer';

export function mountHolographicCard(canvas: HTMLCanvasElement) {
  return createRenderer(canvas);
}
