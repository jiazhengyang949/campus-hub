<template>
  <div class="page">
    <h2>校园活动</h2>
    <div v-if="!detail" class="card" v-for="a in list" :key="a.id" @click="open(a)">
      <img :src="a.cover_url" alt="AI 生成素材" style="width:100%;height:120px;object-fit:cover;border-radius:8px;background:#eef2ff" />
      <div class="row" style="justify-content:space-between;margin-top:10px"><b>{{ a.title }}</b><span class="tag">{{ a.status==='open'?'报名中':'已关闭' }}</span></div>
      <div class="muted" style="margin-top:6px">{{ a.location }} · {{ format(a.start_time) }}</div>
      <div class="muted">名额：{{ a.capacity || '不限' }} · 已报名 {{ a.joined ?? '—' }} 人</div>
    </div>

    <div v-if="detail" class="card">
      <button class="btn btn-ghost" @click="detail=null">‹ 返回列表</button>
      <h3 style="margin-top:12px">{{ detail.title }}</h3>
      <img :src="detail.cover_url" alt="AI 生成素材" style="width:100%;height:160px;object-fit:cover;border-radius:8px;background:#eef2ff" />
      <p class="muted">{{ detail.location }} · {{ format(detail.start_time) }}</p>
      <p>{{ detail.description }}</p>
      <p class="muted">剩余名额：{{ detail.remaining === null ? '不限' : detail.remaining }}</p>
      <button v-if="detail.status==='open'" class="btn" style="width:100%" @click="signup">立即报名</button>
      <button class="btn btn-ghost" style="width:100%;margin-top:8px" @click="cancel">取消报名</button>
    </div>

    <div class="card">
      <h3>我的报名</h3>
      <div v-for="s in mine" :key="s.id" class="muted" style="padding:6px 0">• {{ s.title }} · {{ format(s.start_time) }}</div>
      <p v-if="!mine.length" class="muted">暂无报名记录</p>
    </div>
    <p v-if="msg" class="muted" style="text-align:center">{{ msg }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api/request';
const list = ref([]); const mine = ref([]); const detail = ref(null); const msg = ref('');
const format = v => v ? new Date(v).toLocaleString('zh-CN', { hour12:false }) : '';
async function load() {
  try { list.value = (await api.activities({ limit:20 })).list; mine.value = await api.mySignups(); }
  catch(e) { msg.value = e.message; }
}
async function open(a) { try { detail.value = await api.activityDetail(a.id); } catch(e) { msg.value=e.message; } }
async function signup() { try { await api.signup(detail.value.id); msg.value='报名成功'; await open({id:detail.value.id}); await load(); } catch(e) { msg.value=e.message; } }
async function cancel() { try { await api.cancelSignup(detail.value.id); msg.value='已取消报名'; await open({id:detail.value.id}); await load(); } catch(e) { msg.value=e.message; } }
onMounted(() => load());
</script>
