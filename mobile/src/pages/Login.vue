<template>
  <view class="page">
    <view class="card" style="text-align:center;padding:48rpx 24rpx">
      <image src="/static/logo.webp" mode="aspectFit" style="width:128rpx;height:128rpx;border-radius:28rpx" />
      <view class="title" style="margin-top:20rpx">CampusHub</view>
      <view class="muted">智慧校园服务平台 · 小程序端</view>
    </view>
    <view class="card">
      <input class="input" v-model="username" placeholder="账号" />
      <input class="input" v-model="password" password placeholder="密码" confirm-type="done" @confirm="doLogin" />
      <view class="btn" @click="doLogin">{{ loading ? '登录中…' : '登录' }}</view>
      <view class="muted" style="text-align:center;margin-top:20rpx">演示账号：student / 123456</view>
      <view class="btn btn-ghost" style="margin-top:16rpx" @click="doRegister">注册新账号</view>
    </view>
    <view v-if="error" style="color:#dc2626;text-align:center;font-size:26rpx">{{ error }}</view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { api } from '../api/request';

const username = ref('student');
const password = ref('123456');
const loading = ref(false);
const error = ref('');

async function doLogin() {
  if (loading.value) return;
  loading.value = true;
  error.value = '';
  try {
    const d = await api.login({ username: username.value, password: password.value });
    uni.setStorageSync('token', d.token);
    uni.setStorageSync('user', JSON.stringify(d.user));
    uni.switchTab({ url: '/pages/Home' });
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}

async function doRegister() {
  if (loading.value) return;
  loading.value = true;
  error.value = '';
  try {
    await api.register({ username: username.value, password: password.value, nickname: username.value });
    await doLogin();
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
</script>
