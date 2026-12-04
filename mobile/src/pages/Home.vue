<template>
  <view class="page">
    <view class="card" style="background:linear-gradient(135deg,#4f46e5,#7c3aed)">
      <view style="color:#fff;font-size:36rpx;font-weight:700">你好，{{ user.nickname || '同学' }}</view>
      <view style="color:rgba(255,255,255,.85);font-size:24rpx;margin-top:10rpx">欢迎回到智慧校园服务平台</view>
    </view>
    <view class="card">
      <view class="subtitle">快捷入口</view>
      <view class="grid">
        <view class="grid-item" @click="go('/pages/LostFound')"><text class="ico">🔎</text><text>失物招领</text></view>
        <view class="grid-item" @click="go('/pages/Activities')"><text class="ico">📅</text><text>活动报名</text></view>
        <view class="grid-item" @click="go('/pages/Schedule')"><text class="ico">📚</text><text>我的课表</text></view>
        <view class="grid-item" @click="go('/pages/Mine')"><text class="ico">👤</text><text>个人中心</text></view>
      </view>
    </view>
    <view class="card">
      <view class="row" style="justify-content:space-between">
        <view class="subtitle" style="margin:0">最新失物招领</view>
        <view class="muted" @click="go('/pages/LostFound')">更多 ›</view>
      </view>
      <view v-for="i in latest" :key="i.id" class="list-item" @click="go('/pages/LostFound')">
        <image :src="img(i.image_url)" mode="aspectFill" style="width:88rpx;height:88rpx;border-radius:14rpx;background:#eef2ff" />
        <view style="flex:1">
          <view style="font-weight:600;font-size:28rpx">{{ i.title }}</view>
          <view class="muted">{{ i.location }} · {{ i.type === 'lost' ? '失物' : '招领' }}</view>
        </view>
      </view>
      <view v-if="!latest.length" class="muted">暂无最新信息</view>
    </view>
    <view class="card">
      <view class="subtitle">校园公告</view>
      <view class="muted">欢迎使用 CampusHub。本平台所有插图均由 AIGC 工具生成，详情见素材授权清单。</view>
    </view>
    <view class="ai-footer">部分图片由 AI 生成 · CampusHub 智慧校园</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api, img } from '../api/request';

const user = ref({});
const latest = ref([]);

function go(url) { uni.switchTab({ url }); }

onMounted(() => {
  try { user.value = JSON.parse(uni.getStorageSync('user') || '{}'); } catch (_) {}
  api.lostList({ limit: 3 }).then(d => { latest.value = d.list; }).catch(() => {});
});
</script>

<style scoped>
.grid { display: flex; flex-wrap: wrap; }
.grid-item { width: 25%; display: flex; flex-direction: column; align-items: center; gap: 10rpx; font-size: 24rpx; }
.ico { font-size: 44rpx; }
.list-item { display: flex; gap: 18rpx; align-items: center; padding: 16rpx 0; border-bottom: 2rpx solid #f1f2f6; }
</style>
