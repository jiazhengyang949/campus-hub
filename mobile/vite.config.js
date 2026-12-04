import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// H5 运行配置；uni-app 工程结构（pages.json / manifest.json）保留，
// HBuilderX 可直接发行到微信小程序。两端共用 /api 后端接口。
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5174,
    proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } }
  },
  preview: {
    port: 4174,
    proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } }
  }
});
