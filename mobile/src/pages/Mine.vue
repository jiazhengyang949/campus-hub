<template>
  <view class="page">
    <view class="card" style="text-align:center">
      <image src="/static/logo.webp" mode="aspectFit" style="width:120rpx;height:120rpx;border-radius:50%" />
      <view style="margin:18rpx 0 6rpx;font-size:32rpx;font-weight:700">{{ profile.nickname || profile.username }}</view>
      <view class="muted">{{ profile.role === 'admin' ? '管理员' : '学生' }} · {{ profile.phone }}</view>
    </view>
    <view class="card">
      <view class="subtitle">消息通知</view>
      <view v-for="n in notices" :key="n.id" class="notice">
        <view class="row" style="justify-content:space-between">
          <view style="font-weight:600">{{ n.title }}</view>
          <view v-if="!n.is_read" class="tag">未读</view>
        </view>
        <view class="muted">{{ n.content }}</view>
        <view v-if="!n.is_read" class="btn btn-ghost" style="margin-top:12rpx" @click="read(n)">标记已读</view>
      </view>
      <view v-if="!notices.length" class="muted">暂无通知</view>
    </view>
    <view class="card">
      <view class="subtitle">关于</view>
      <view class="muted">CampusHub v1.0 · 网页前端技术综合大作业</view>
      <view class="muted">技术栈：uni-app + Vue 3 / Express + MySQL</view>
      <view class="muted">界面插图由 AIGC 生成，已作可见标识。</view>
    </view>
    <view class="btn btn-ghost" @click="logout">退出登录</view>
    <view v-if="msg" class="muted" style="text-align:center;margin-top:16rpx">{{ msg }}</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api/request';

const profile = ref({});
const notices = ref([]);
const msg = ref('');

async function load() {
  try {
    profile.value = await api.profile();
    notices.value = await api.notifications();
  } catch (e) { msg.value = e.message; }
}
async function read(n) {
  try { await api.markRead(n.id); await load(); } catch (e) { msg.value = e.message; }
}
function logout() {
  uni.clearStorageSync();
  uni.reLaunch({ url: '/pages/Login' });
}
onMounted(() => load());
</script>

<style scoped>
.notice { padding: 16rpx 0; border-bottom: 2rpx solid #f1f2f6; }
</style>
