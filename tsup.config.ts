import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  minify: false,
  sourcemap: true,
  // cheerio stays external — installed as a real dependency
  // avoids CJS/ESM interop issues when bundling native Node.js modules
})
