<template>
  <div class="page">
    <div class="page-header"><h2>用户管理</h2></div>
    <div class="card">
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="username" label="账号" width="140" />
        <el-table-column prop="nickname" label="昵称" width="140" />
        <el-table-column prop="phone" label="手机号（脱敏）" width="160" />
        <el-table-column prop="role" label="角色" width="100"><template #default="{row}"><el-tag :type="row.role==='admin'?'danger':''">{{ row.role==='admin'?'管理员':'学生' }}</el-tag></template></el-table-column>
        <el-table-column prop="status" label="状态" width="100"><template #default="{row}"><el-tag :type="row.status===1?'success':'info'">{{ row.status===1?'启用':'禁用' }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{row}"><el-button link :type="row.status===1?'danger':'success'" @click="toggle(row)">{{ row.status===1?'禁用':'启用' }}</el-button></template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" layout="total,prev,pager,next" :total="total" :page-size="query.limit" v-model:current-page="query.page" @current-change="load" />
      <p class="ai-badge">安全说明：接口永不返回 password_hash，手机号统一脱敏展示。</p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { adminApi } from '../api';
const list = ref([]); const total = ref(0); const loading = ref(false);
const query = reactive({ page: 1, limit: 10 });
async function load() { loading.value = true; try { const d = await adminApi.users(query); list.value = d.list; total.value = d.total; } catch (_) { /* 拦截器已提示 */ } finally { loading.value = false; } }
async function toggle(row) { try { await adminApi.setStatus(row.id, row.status === 1 ? 0 : 1); ElMessage.success('状态已更新'); load(); } catch (_) { /* 拦截器已提示 */ } }
onMounted(() => load());
</script>
