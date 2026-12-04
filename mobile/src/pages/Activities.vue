<template>
  <view class="page">
    <view class="title">校园活动</view>
    <template v-if="!detail">
      <view v-for="a in list" :key="a.id" class="card" @click="open(a)">
        <image :src="img(a.cover_url)" mode="aspectFill" style="width:100%;height:220rpx;border-radius:14rpx;background:#eef2ff" />
        <view class="row" style="justify-content:space-between;margin-top:18rpx">
          <view style="font-weight:700;font-size:30rpx">{{ a.title }}</view>
          <view class="tag">{{ a.status === 'open' ? '报名中' : '已关闭' }}</view>
        </view>
        <view class="muted" style="margin-top:10rpx">{{ a.location }} · {{ formatTime(a.start_time) }}</view>
        <view class="muted">名额：{{ a.capacity || '不限' }} · 已报名 {{ a.joined === undefined || a.joined === null ? '—' : a.joined }} 人</view>
      </view>
      <view v-if="!list.length" class="card muted">暂无活动</view>
    </template>

    <view v-else class="card">
      <view class="btn btn-ghost" @click="detail = null">‹ 返回列表</view>
      <view class="subtitle" style="margin-top:20rpx">{{ detail.title }}</view>
      <image :src="img(detail.cover_url)" mode="aspectFill" style="width:100%;height:280rpx;border-radius:14rpx;background:#eef2ff;margin:16rpx 0" />
      <view class="muted">{{ detail.location }} · {{ formatTime(detail.start_time) }}</view>
      <view style="margin:16rpx 0">{{ detail.description }}</view>
      <view class="muted">剩余名额：{{ detail.remaining === null || detail.remaining === undefined ? '不限' : detail.remaining }}</view>
      <view v-if="detail.status === 'open'" class="btn" style="margin-top:20rpx" @click="signup">立即报名</view>
      <view class="btn btn-ghost" style="margin-top:16rpx" @click="cancel">取消报名</view>
    </view>

    <view class="card">
      <view class="subtitle">我的报名</view>
      <view v-for="s in mine" :key="s.id" class="muted" style="padding:10rpx 0">• {{ s.title }} · {{ formatTime(s.start_time) }}</view>
      <view v-if="!mine.length" class="muted">暂无报名记录</view>
    </view>
    <view v-if="msg" class="muted" style="text-align:center">{{ msg }}</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api, img, formatTime } from '../api/request';

const list = ref([]);
const mine = ref([]);
const detail = ref(null);
const msg = ref('');

async function load() {
  try {
    list.value = (await api.activities({ limit: 20 })).list;
    mine.value = await api.mySignups();
  } catch (e) { msg.value = e.message; }
}
async function open(a) {
  try { detail.value = await api.activityDetail(a.id); } catch (e) { msg.value = e.message; }
}
async function signup() {
  try {
    await api.signup(detail.value.id);
    msg.value = '报名成功';
    await open({ id: detail.value.id });
    await load();
  } catch (e) { msg.value = e.message; }
}
async function cancel() {
  try {
    await api.cancelSignup(detail.value.id);
    msg.value = '已取消报名';
    await open({ id: detail.value.id });
    await load();
  } catch (e) { msg.value = e.message; }
}
onMounted(() => load());
</script>
