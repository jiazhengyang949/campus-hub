<template></template>

<script setup>
import { onLaunch } from '@dcloudio/uni-app';

// 小程序与 H5 共用：未登录时进入登录页（Login 不在 tabBar 中，用 reLaunch）
onLaunch(() => {
  // 401 时由请求封装发出事件，统一回到登录页
  uni.$on('auth:expired', () => {
    setTimeout(() => uni.reLaunch({ url: '/pages/Login' }), 0);
  });
  const token = uni.getStorageSync('token');
  if (!token) {
    setTimeout(() => uni.reLaunch({ url: '/pages/Login' }), 0);
  }
});
</script>

<style>
/* uni-app 全局样式：小程序用 page 节点，H5 亦兼容 */
page {
  background: #f7f8fc;
  color: #1f2937;
  font-size: 28rpx;
  font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.page { padding: 24rpx; }
.card { background: #fff; border-radius: 20rpx; padding: 24rpx; margin-bottom: 20rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,.04); }
.muted { color: #6b7280; font-size: 24rpx; }
.tag { font-size: 22rpx; padding: 4rpx 14rpx; border-radius: 20rpx; background: #eef2ff; color: #4f46e5; }
.row { display: flex; gap: 20rpx; align-items: center; }
.title { margin: 0 0 20rpx; font-size: 36rpx; font-weight: 700; }
.subtitle { margin: 0 0 14rpx; font-size: 30rpx; font-weight: 600; }

.btn {
  display: block; width: 100%; text-align: center; background: #4f46e5; color: #fff;
  border-radius: 16rpx; padding: 20rpx 24rpx; font-size: 28rpx; line-height: 1.4; margin: 0;
}
.btn-ghost { background: #eef2ff; color: #4f46e5; }
.btn[disabled] { opacity: .5; }
.btn::after { border: none; }

.input, .textarea {
  width: 100%; padding: 18rpx 22rpx; border: 2rpx solid #d1d5db; border-radius: 16rpx;
  font-size: 28rpx; margin-bottom: 18rpx; background: #fff; color: #1f2937;
}
.seg { display: flex; flex-wrap: wrap; gap: 14rpx; margin-bottom: 16rpx; }
.seg-item { padding: 12rpx 22rpx; border-radius: 30rpx; background: #f3f4f6; color: #6b7280; font-size: 24rpx; }
.seg-item.on { background: #eef2ff; color: #4f46e5; font-weight: 600; }
.ai-footer { text-align: center; color: #9ca3af; font-size: 22rpx; padding: 16rpx 0 40rpx; }
</style>
