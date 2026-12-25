import { defineConfig } from 'vite';
import wgslVitePlugin from '@vgpu/wgsl/loader-vite';

export default defineConfig({
  plugins: [wgslVitePlugin()],
  build: {
    outDir: 'dist',
    codeSplitting: false,
    lib: {
      entry: 'src/test-mode-ocean.ts',
      formats: ['es'],
      fileName: () => 'test-mode-ocean.bundle.js',
    },
  },
});
