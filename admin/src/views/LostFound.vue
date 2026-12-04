<template>
  <div class="page">
    <div class="page-header"><h2>失物招领管理</h2></div>
    <div class="card">
      <el-form :inline="true" :model="query">
        <el-form-item label="类型">
          <el-select v-model="query.type" clearable placeholder="全部" style="width:120px">
            <el-option label="失物" value="lost" /><el-option label="招领" value="found" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" clearable placeholder="全部" style="width:120px">
            <el-option label="待认领" value="open" /><el-option label="已认领" value="claimed" /><el-option label="已下架" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词"><el-input v-model="query.keyword" placeholder="标题/地点" clearable /></el-form-item>
        <el-form-item><el-button type="primary" @click="load(1)">查询</el-button></el-form-item>
      </el-form>
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="title" label="标题" min-width="160" />
        <el-table-column prop="type" label="类型" width="90" :formatter="r => r.type === 'lost' ? '失物' : '招领'" />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column prop="location" label="地点" width="140" />
        <el-table-column prop="contact" label="联系方式" width="140" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'open' ? 'warning' : row.status === 'claimed' ? 'success' : 'info'">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="changeStatus(row, 'open')" :disabled="row.status==='open'">上架</el-button>
            <el-button link type="warning" @click="changeStatus(row, 'closed')" :disabled="row.status==='closed'">下架</el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" layout="total,prev,pager,next" :total="total" :page-size="query.limit" v-model:current-page="query.page" @current-change="load" />
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { lostFoundApi } from '../api';

const list = ref([]); const total = ref(0); const loading = ref(false);
const query = reactive({ page: 1, limit: 10, type: '', status: '', keyword: '' });
const statusText = s => ({ open: '待认领', claimed: '已认领', closed: '已下架' }[s] || s);

async function load(page = query.page) {
  query.page = page; loading.value = true;
  try { const d = await lostFoundApi.list({ ...query }); list.value = d.list; total.value = d.total; }
  catch (_) { /* 拦截器已提示 */ }
  finally { loading.value = false; }
}
async function changeStatus(row, status) {
  try { await lostFoundApi.update(row.id, { status }); ElMessage.success('状态已更新'); load(); }
  catch (_) { /* 拦截器已提示 */ }
}
async function remove(row) {
  try {
    await ElMessageBox.confirm(`确认删除「${row.title}」？`, '提示', { type: 'warning' });
    await lostFoundApi.remove(row.id); ElMessage.success('已删除'); load();
  } catch (_) { /* 用户取消或请求失败 */ }
}
onMounted(() => load());
</script>
