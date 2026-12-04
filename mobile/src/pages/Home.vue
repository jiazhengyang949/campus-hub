<template>
  <div class="page">
    <div class="card" style="background:linear-gradient(135deg,#4f46e5,#7c3aed);color:#fff">
      <h2>你好，{{ user.nickname || '同学' }} 👋</h2>
      <p style="opacity:.85;margin:6px 0 0">欢迎回到智慧校园服务平台</p>
    </div>
    <div class="card">
      <h3>快捷入口</h3>
      <div class="grid">
        <button @click="$emit('navigate','lost')"><span>🔎</span>失物招领</button>
        <button @click="$emit('navigate','activities')"><span>📅</span>活动报名</button>
        <button @click="$emit('navigate','schedule')"><span>📚</span>我的课表</button>
        <button @click="$emit('navigate','mine')"><span>👤</span>个人中心</button>
      </div>
    </div>
    <div class="card">
      <div class="row" style="justify-content:space-between"><h3>最新失物招领</h3><span class="muted" @click="$emit('navigate','lost')">更多 ›</span></div>
      <div v-for="i in latest" :key="i.id" class="list-item" @click="$emit('navigate','lost')">
        <img :src="i.image_url" alt="AI 生成素材" />
        <div><b>{{ i.title }}</b><div class="muted">{{ i.location }} · {{ i.type === 'lost' ? '失物' : '招领' }}</div></div>
      </div>
    </div>
    <div class="card">
      <h3>校园公告</h3>
      <p class="muted">欢迎使用 CampusHub。本平台所有插图均由 AIGC 工具生成，详情见素材授权清单。</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api/request';
const user = ref(JSON.parse(localStorage.getItem('user') || '{}'));
const latest = ref([]);
defineEmits(['navigate']);
onMounted(async () => { try { latest.value = (await api.lostList({ limit: 3 })).list; } catch (_) {} });
</script>

<style scoped>
.grid { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; }
.grid button { border:0; background:#f7f8fc; border-radius:10px; padding:12px 4px; font-size:12px; color:var(--text); display:flex; flex-direction:column; align-items:center; gap:6px; }
.grid span { font-size:24px; }
.list-item { display:flex; gap:10px; align-items:center; padding:10px 0; border-bottom:1px solid #f1f2f6; }
.list-item img { width:48px; height:48px; border-radius:8px; object-fit:cover; background:#eef2ff; }
</style>
