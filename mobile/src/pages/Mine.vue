<template>
  <div class="page">
    <div class="card" style="text-align:center">
      <img src="/assets/logo.webp" alt="avatar" style="width:64px;height:64px;border-radius:50%" />
      <h3 style="margin:10px 0 2px">{{ profile.nickname || profile.username }}</h3>
      <p class="muted">{{ profile.role === 'admin' ? '管理员' : '学生' }} · {{ profile.phone }}</p>
    </div>
    <div class="card">
      <h3>消息通知</h3>
      <div v-for="n in notices" :key="n.id" class="notice">
        <b>{{ n.title }}</b><span v-if="!n.is_read" class="tag">未读</span>
        <div class="muted">{{ n.content }}</div>
        <button v-if="!n.is_read" class="btn btn-ghost" style="margin-top:6px" @click="read(n)">标记已读</button>
      </div>
      <p v-if="!notices.length" class="muted">暂无通知</p>
    </div>
    <div class="card">
      <h3>关于</h3>
      <p class="muted">CampusHub v1.0 · 网页前端技术综合大作业</p>
      <p class="muted">技术栈：uni-app + Vue 3 / Express + MySQL</p>
      <p class="muted">界面插图由 AIGC 生成，已作可见标识。</p>
    </div>
    <button class="btn btn-ghost" style="width:100%" @click="logout">退出登录</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api/request';
const profile = ref(JSON.parse(localStorage.getItem('user') || '{}'));
const notices = ref([]);
async function load() {
  try { profile.value = await api.profile(); notices.value = await api.notifications(); } catch(_) {}
}
async function read(n) { try { await api.markRead(n.id); await load(); } catch(_) {} }
function logout() { localStorage.clear(); location.reload(); }
onMounted(() => load());
</script>

<style scoped>
.notice { padding:8px 0; border-bottom:1px solid #f1f2f6; }
</style>
