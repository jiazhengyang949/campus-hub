<template>
  <view class="page">
    <view class="title">失物招领</view>
    <view class="card">
      <view class="muted">类型</view>
      <view class="seg">
        <view v-for="o in types" :key="o.value" :class="['seg-item', type === o.value && 'on']" @click="pick('type', o.value)">{{ o.label }}</view>
      </view>
      <view class="muted">状态</view>
      <view class="seg">
        <view v-for="o in statuses" :key="o.value" :class="['seg-item', status === o.value && 'on']" @click="pick('status', o.value)">{{ o.label }}</view>
      </view>
      <input class="input" v-model="keyword" placeholder="搜索标题或地点" confirm-type="search" @confirm="load" />
      <view class="btn" @click="load">搜索</view>
    </view>

    <template v-if="!detail">
      <view v-for="i in list" :key="i.id" class="card" @click="open(i)">
        <view class="row" style="justify-content:space-between">
          <view style="font-weight:700;font-size:30rpx">{{ i.title }}</view>
          <view class="tag">{{ i.type === 'lost' ? '失物' : '招领' }} · {{ statusText(i.status) }}</view>
        </view>
        <view class="muted" style="margin:12rpx 0">{{ i.category }} · {{ i.location }}</view>
        <image :src="img(i.image_url)" mode="aspectFill" style="width:100%;height:240rpx;border-radius:14rpx;background:#eef2ff" />
        <view class="muted" style="margin-top:14rpx">联系方式：{{ i.contact }} · 点击查看详情</view>
      </view>
      <view v-if="!list.length" class="card muted">暂无信息，试试调整筛选条件</view>
    </template>

    <view v-else class="card">
      <view class="btn btn-ghost" @click="detail = null">‹ 返回列表</view>
      <view class="subtitle" style="margin-top:20rpx">{{ detail.title }}</view>
      <view class="muted">{{ detail.category }} · {{ detail.location }}</view>
      <image :src="img(detail.image_url)" mode="widthFix" style="width:100%;border-radius:14rpx;background:#eef2ff;margin:16rpx 0" />
      <view>{{ detail.description || '暂无描述' }}</view>
      <view style="margin:14rpx 0">联系方式：<text style="font-weight:700">{{ detail.contact }}</text></view>
      <view v-if="detail.status === 'open'" class="btn" @click="claim">我要认领</view>
      <view v-else class="muted">该信息已认领或下架</view>
    </view>

    <view class="card">
      <view class="subtitle">发布失物招领</view>
      <view class="seg">
        <view v-for="o in types" :key="o.value" :class="['seg-item', form.type === o.value && 'on']" @click="form.type = o.value">{{ o.label }}</view>
      </view>
      <input class="input" v-model="form.title" placeholder="标题" />
      <input class="input" v-model="form.category" placeholder="分类（证件/电子产品/书本/其他）" />
      <input class="input" v-model="form.location" placeholder="地点" />
      <input class="input" v-model="form.contact" placeholder="联系方式" />
      <textarea class="textarea" v-model="form.description" placeholder="描述" />
      <view class="btn" @click="create">发布</view>
    </view>
    <view v-if="msg" class="muted" style="text-align:center">{{ msg }}</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api, img } from '../api/request';

const types = [{ value: '', label: '全部' }, { value: 'lost', label: '失物' }, { value: 'found', label: '招领' }];
const statuses = [{ value: '', label: '全部' }, { value: 'open', label: '待认领' }, { value: 'claimed', label: '已认领' }];
const list = ref([]);
const detail = ref(null);
const msg = ref('');
const type = ref('');
const status = ref('');
const keyword = ref('');
const form = ref({ type: 'lost', title: '', category: '', location: '', contact: '', description: '' });

const statusText = s => ({ open: '待认领', claimed: '已认领', closed: '已下架' }[s] || s);
function pick(key, value) { if (key === 'type') type.value = value; else status.value = value; load(); }

async function load() {
  try {
    list.value = (await api.lostList({ type: type.value, status: status.value, keyword: keyword.value, limit: 20 })).list;
  } catch (e) { msg.value = e.message; }
}
async function open(i) {
  try { detail.value = await api.lostDetail(i.id); } catch (e) { msg.value = e.message; }
}
async function claim() {
  try {
    await api.lostClaim(detail.value.id);
    msg.value = '认领成功';
    detail.value = null;
    await load();
  } catch (e) { msg.value = e.message; }
}
async function create() {
  try {
    await api.lostCreate({ ...form.value, image_url: '/assets/lost-card.webp' });
    msg.value = '发布成功';
    form.value = { type: 'lost', title: '', category: '', location: '', contact: '', description: '' };
    await load();
  } catch (e) { msg.value = e.message; }
}
onMounted(() => load());
</script>
