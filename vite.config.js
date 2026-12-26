import { defineConfig } from 'vite';
import wgslVitePlugin from '@vgpu/wgsl/loader-vite';

export default defineConfig({
  plugins: [wgslVitePlugin()],
  build: {
    outDir: 'dist',
    codeSplitting: false,
    lib: {
      entry: {
        'ocean-background': 'src/ocean-background.ts',
        'holographic-card': 'src/holographic-card.ts',
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.bundle.js`,
    },
  },
});
