import { defineConfig } from 'vite';

// H5 静态产物预览专用配置。
// 不使用 uni() 插件，避免 `vite preview` 被 uni CLI 拦截成重新编译。
// 产物由 `npm run build:h5` 生成在 dist/build/h5。
export default defineConfig({
  build: { outDir: 'dist/build/h5' },
  preview: { port: 4174, host: '0.0.0.0' }
});
