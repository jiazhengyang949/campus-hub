import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';

// 一套 Vue 3 源码双端编译：H5 / 微信小程序
// H5 下 /api 走 vite 代理；小程序下走 manifest.json 配置的绝对地址。
export default defineConfig({
  plugins: [uni()],
  server: {
    port: 5174,
    proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } }
  }
});
