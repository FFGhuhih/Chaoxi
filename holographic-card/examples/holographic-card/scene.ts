import { effect, sampler, texture, type Gpu, type Target } from 'vgpu';
import { letteringSize } from './lettering';
import fragment from './shader.wgsl';

export type CardIdentity = { name: string; discordId: string; roles: string[] };

function engravedTextPixels(identity: CardIdentity): Uint8Array<ArrayBuffer> {
  const canvas = document.createElement('canvas');
  canvas.width = letteringSize[0];
  canvas.height = letteringSize[1];
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Unable to create the identity engraving mask.');

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#fff';
  context.textBaseline = 'top';
  context.textAlign = 'left';
  const drawFitted = (text: string, x: number, y: number, maxWidth: number, startSize: number, minSize: number) => {
    let size = startSize;
    do {
      context.font = `600 ${size}px "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
      if (context.measureText(text).width <= maxWidth || size <= minSize) break;
      size -= 2;
    } while (size >= minSize);
    context.fillText(text, x, y, maxWidth);
  };

  context.font = '500 27px Arial, sans-serif';
  context.fillText('CHAOXI STUDIO / IDENTITY', 120, 128, 760);
  context.textAlign = 'right';
  context.font = '500 24px Arial, sans-serif';
  context.fillText('MEMBER CARD', 904, 132, 350);
  context.textAlign = 'left';
  context.font = '500 25px Arial, sans-serif';
  context.fillText('CARD HOLDER', 120, 1000, 720);
  drawFitted(identity.name || 'Discord 使用者', 120, 1043, 784, 76, 38);
  drawFitted((identity.roles.length ? identity.roles : ['訪客']).join('  ·  '), 120, 1153, 784, 37, 22);
  context.font = '400 24px Arial, sans-serif';
  context.fillText(`DISCORD ID  /  ${identity.discordId}`, 120, 1230, 784);

  const rgba = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const mask = new Uint8Array(canvas.width * canvas.height);
  for (let pixel = 0; pixel < mask.length; pixel++) mask[pixel] = rgba[pixel * 4 + 3];
  return mask;
}

/** Shared by the live canvas and deterministic gallery thumbnails. */
export function createScene(gpu: Gpu, output: Target, identity: CardIdentity) {
  const lettering = texture(gpu, {
    kind: '2d', size: letteringSize, format: 'r8unorm',
    usage: ['texture_binding', 'copy_dst'], label: 'identity-card-engraving',
  });
  gpu.gpu.queue.writeTexture(
    { texture: lettering.gpu }, engravedTextPixels(identity),
    { bytesPerRow: letteringSize[0] }, [...letteringSize, 1],
  );
  const shader = effect(gpu, fragment, {
    label: 'holographic-card',
    set: {
      params: { resolution: output.size, tilt: [0, 0], pointer: [0.2, -0.25], hover: 0 },
      lettering,
      linear: sampler(gpu, { minFilter: 'linear', magFilter: 'linear' }),
    },
  });
  return shader;
}
