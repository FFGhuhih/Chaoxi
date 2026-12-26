import { createRenderer } from '../holographic-card/examples/holographic-card/renderer';
import type { CardIdentity } from '../holographic-card/examples/holographic-card/scene';

export function mountHolographicCard(canvas: HTMLCanvasElement, identity: CardIdentity) {
  return createRenderer(canvas, identity);
}
