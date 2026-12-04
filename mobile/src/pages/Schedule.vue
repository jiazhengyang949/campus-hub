<template>
  <view class="page">
    <view class="title">我的课表</view>
    <view class="card">
      <view class="row" style="justify-content:space-between"><view class="muted">学期</view><view style="font-weight:700">2026-2027-1</view></view>
    </view>
    <view v-for="day in days" :key="day.n" class="card">
      <view class="subtitle">周{{ day.label }}</view>
      <view v-for="c in courses.filter(x => x.weekday === day.n)" :key="c.id" class="course">
        <view class="period">第{{ c.start_period }}-{{ c.end_period }}节</view>
        <view style="flex:1">
          <view style="font-weight:600">{{ c.course_name }}</view>
          <view class="muted">{{ c.teacher }} · {{ c.location }} · 第{{ c.week_start }}-{{ c.week_end }}周</view>
        </view>
      </view>
      <view v-if="!courses.some(x => x.weekday === day.n)" class="muted">今天没有课程</view>
    </view>
    <view v-if="msg" class="muted" style="text-align:center">{{ msg }}</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api/request';

const courses = ref([]);
const msg = ref('');
const days = [
  { n: 1, label: '一' }, { n: 2, label: '二' }, { n: 3, label: '三' }, { n: 4, label: '四' },
  { n: 5, label: '五' }, { n: 6, label: '六' }, { n: 7, label: '日' }
];
onMounted(async () => {
  try { courses.value = await api.schedules(); } catch (e) { msg.value = e.message; }
});
</script>

<style scoped>
.course { display: flex; gap: 20rpx; align-items: center; padding: 16rpx 0; border-bottom: 2rpx solid #f1f2f6; }
.period { background: #eef2ff; color: #4f46e5; border-radius: 14rpx; padding: 10rpx 14rpx; font-size: 24rpx; white-space: nowrap; }
</style>
