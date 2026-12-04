<template>
  <el-container style="height:100vh">
    <el-aside width="220px" style="background:#111827">
      <div class="brand">
        <img src="/assets/logo.webp" alt="logo" />
        <span>CampusHub 管理端</span>
      </div>
      <el-menu :default-active="route.path" router background-color="#111827" text-color="#cbd5e1" active-text-color="#fff">
        <el-menu-item index="/dashboard"><el-icon><DataAnalysis /></el-icon>数据概览</el-menu-item>
        <el-menu-item index="/lost-found"><el-icon><Document /></el-icon>失物招领管理</el-menu-item>
        <el-menu-item index="/activities"><el-icon><Calendar /></el-icon>活动管理</el-menu-item>
        <el-menu-item index="/users"><el-icon><User /></el-icon>用户管理</el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <el-breadcrumb separator="/"><el-breadcrumb-item>首页</el-breadcrumb-item><el-breadcrumb-item>{{ route.meta.title }}</el-breadcrumb-item></el-breadcrumb>
        <el-dropdown @command="onCommand">
          <span class="user">{{ user.nickname || user.username }} ▾</span>
          <template #dropdown>
            <el-dropdown-menu><el-dropdown-item command="logout">退出登录</el-dropdown-item></el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>
      <el-main style="background:#f5f6fa"><router-view /></el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { DataAnalysis, Document, Calendar, User } from '@element-plus/icons-vue';

const route = useRoute();
const router = useRouter();
const user = computed(() => JSON.parse(localStorage.getItem('user') || '{}'));
function onCommand(cmd) {
  if (cmd === 'logout') { localStorage.clear(); router.push('/login'); }
}
</script>

<style scoped>
.brand { height: 64px; display: flex; align-items: center; gap: 10px; padding: 0 18px; color: #fff; font-weight: 600; border-bottom: 1px solid #1f2937; }
.brand img { width: 32px; height: 32px; border-radius: 8px; }
.header { background: #fff; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 1px 4px rgba(0,0,0,.04); }
.user { cursor: pointer; font-size: 14px; }
</style>
