<template>
  <div class="page">
    <div class="page-header"><h2>数据概览</h2><span class="ai-badge">数据来自统一后端接口 /api/admin/stats</span></div>
    <el-row :gutter="16">
      <el-col :span="6" v-for="c in cards" :key="c.label">
        <el-card class="card" shadow="never">
          <div class="stat">
            <div class="num">{{ stats[c.key] ?? '—' }}</div>
            <div class="label">{{ c.label }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-card class="card" style="margin-top:16px" shadow="never">
      <h3>平台简介</h3>
      <p>CampusHub 面向高校师生提供失物招领、活动报名与课表查询服务。PC 管理端由 Vue 3 + Element Plus 构建，移动端由 uni-app 构建，两端共用同一套 Express RESTful 接口与 .lingma/rules 规范。</p>
      <p class="ai-badge">界面中的插图与 Logo 由 AIGC 工具生成，已添加可见标识并收录于《素材来源与授权清单》。</p>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { adminApi } from '../api';

const stats = reactive({});
const cards = [
  { key: 'users', label: '注册用户' },
  { key: 'lostFound', label: '失物招领信息' },
  { key: 'activities', label: '校园活动' },
  { key: 'signups', label: '报名记录' }
];
onMounted(async () => {
  try { Object.assign(stats, await adminApi.stats()); } catch (e) { ElMessage.error('统计数据加载失败'); }
});
</script>

<style scoped>
.stat { text-align: center; padding: 12px 0; }
.num { font-size: 32px; font-weight: 700; color: var(--brand); }
.label { color: #6b7280; margin-top: 6px; font-size: 14px; }
h3 { margin-top: 0; }
</style>
