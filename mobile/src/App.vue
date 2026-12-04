<template>
  <div class="app">
    <div class="content"><component :is="currentComponent" @navigate="go" @logged="onLogged" /></div>
    <nav class="tabbar">
      <button v-for="t in tabs" :key="t.key" :class="{ active: tab === t.key }" @click="go(t.key)">
        <span class="icon">{{ t.icon }}</span><span>{{ t.label }}</span>
      </button>
    </nav>
    <div class="ai-footer">部分图片由 AI 生成 · CampusHub 智慧校园</div>
  </div>
</template>

<script setup>
import { ref, computed, defineAsyncComponent, onMounted, onUnmounted } from 'vue';
import Home from './pages/Home.vue';
import Login from './pages/Login.vue';

const tab = ref(localStorage.getItem('token') ? 'home' : 'login');
const tabs = [
  { key: 'home', label: '首页', icon: '🏠' },
  { key: 'lost', label: '失物', icon: '🔎' },
  { key: 'activities', label: '活动', icon: '📅' },
  { key: 'schedule', label: '课表', icon: '📚' },
  { key: 'mine', label: '我的', icon: '👤' }
];
const pages = {
  home: defineAsyncComponent(() => import('./pages/Home.vue')),
  lost: defineAsyncComponent(() => import('./pages/LostFound.vue')),
  activities: defineAsyncComponent(() => import('./pages/Activities.vue')),
  schedule: defineAsyncComponent(() => import('./pages/Schedule.vue')),
  mine: defineAsyncComponent(() => import('./pages/Mine.vue')),
  login: Login
};
const currentComponent = computed(() => pages[tab.value] || Home);
function go(key) {
  if (key !== 'login' && !localStorage.getItem('token')) { tab.value = 'login'; return; }
  tab.value = key;
}
function onLogged() { tab.value = 'home'; }
function onExpired() { tab.value = 'login'; }
onMounted(() => window.addEventListener('auth:expired', onExpired));
onUnmounted(() => window.removeEventListener('auth:expired', onExpired));
</script>

<style scoped>
.app { max-width: 480px; margin: 0 auto; min-height: 100vh; background: #f7f8fc; position: relative; padding-bottom: 76px; }
.content { min-height: calc(100vh - 120px); }
.tabbar { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 480px; height: 60px; background: #fff; display: flex; box-shadow: 0 -2px 12px rgba(0,0,0,.06); z-index: 10; }
.tabbar button { flex: 1; border: 0; background: none; color: #9ca3af; font-size: 11px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; cursor: pointer; }
.tabbar button.active { color: #4f46e5; font-weight: 600; }
.icon { font-size: 20px; }
.ai-footer { text-align: center; color: #9ca3af; font-size: 11px; padding: 10px 0 14px; }
</style>
