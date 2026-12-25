import { defineConfig } from 'vite';
import wgslVitePlugin from '@vgpu/wgsl/loader-vite';

export default defineConfig({
  plugins: [wgslVitePlugin()],
  build: {
    outDir: 'dist',
    codeSplitting: false,
    lib: {
      entry: 'src/ocean-background.ts',
      formats: ['es'],
      fileName: () => 'ocean-background.bundle.js',
    },
  },
});
