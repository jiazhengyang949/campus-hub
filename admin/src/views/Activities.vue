<template>
  <div class="page">
    <div class="page-header"><h2>活动管理</h2><el-button type="primary" @click="openDialog()">新建活动</el-button></div>
    <div class="card">
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="title" label="活动名称" min-width="180" />
        <el-table-column prop="location" label="地点" width="140" />
        <el-table-column label="开始时间" width="180"><template #default="{row}">{{ format(row.start_time) }}</template></el-table-column>
        <el-table-column prop="capacity" label="名额" width="90" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{row}"><el-tag :type="row.status==='open'?'success':'info'">{{ row.status==='open'?'报名中':'已关闭' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{row}">
            <el-button link type="primary" @click="showSignups(row)">报名名单</el-button>
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination style="margin-top:16px;justify-content:flex-end" layout="total,prev,pager,next" :total="total" :page-size="query.limit" v-model:current-page="query.page" @current-change="load" />
    </div>

    <el-dialog v-model="dialog" :title="form.id ? '编辑活动' : '新建活动'" width="560px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="活动名称"><el-input v-model="form.title" maxlength="100" /></el-form-item>
        <el-form-item label="封面图"><el-input v-model="form.cover_url" placeholder="/assets/activity-aigc.webp" /></el-form-item>
        <el-form-item label="简介"><el-input v-model="form.description" type="textarea" :rows="3" maxlength="500" /></el-form-item>
        <el-form-item label="地点"><el-input v-model="form.location" /></el-form-item>
        <el-form-item label="开始时间"><el-date-picker v-model="form.start_time" type="datetime" placeholder="选择时间" value-format="YYYY-MM-DDTHH:mm:ss" style="width:100%" /></el-form-item>
        <el-form-item label="名额"><el-input-number v-model="form.capacity" :min="0" :max="10000" /></el-form-item>
        <el-form-item label="状态"><el-select v-model="form.status" style="width:100%"><el-option label="报名中" value="open" /><el-option label="已关闭" value="closed" /></el-select></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialog=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template>
    </el-dialog>

    <el-dialog v-model="signupDialog" title="报名名单" width="520px">
      <el-table :data="signups" size="small"><el-table-column prop="nickname" label="昵称" /><el-table-column prop="username" label="账号" /><el-table-column label="报名时间"><template #default="{row}">{{ format(row.created_at) }}</template></el-table-column></el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { activityApi } from '../api';

const list = ref([]); const total = ref(0); const loading = ref(false);
const query = reactive({ page: 1, limit: 10 });
const dialog = ref(false); const signupDialog = ref(false); const signups = ref([]);
const empty = () => ({ id: null, title: '', cover_url: '', description: '', location: '', start_time: '', capacity: 50, status: 'open' });
const form = reactive(empty());
const format = v => v ? new Date(v).toLocaleString('zh-CN', { hour12: false }) : '';

async function load() {
  loading.value = true;
  try { const d = await activityApi.list(query); list.value = d.list; total.value = d.total; }
  catch (_) { /* 拦截器已提示 */ }
  finally { loading.value = false; }
}
function openDialog(row) {
  // el-date-picker 的 value-format 为 YYYY-MM-DDTHH:mm:ss，回显时必须用 T 分隔（UTC 显示与本地一致）
  const start = row ? new Date(row.start_time) : null;
  Object.assign(form, row
    ? { ...row, start_time: Number.isNaN(start.getTime()) ? '' : new Date(start.getTime() - start.getTimezoneOffset() * 60000).toISOString().slice(0, 19) }
    : empty());
  dialog.value = true;
}
async function save() {
  if (!form.title) return ElMessage.warning('请填写活动名称');
  try {
    if (form.id) await activityApi.update(form.id, form);
    else await activityApi.create(form);
    ElMessage.success('保存成功'); dialog.value = false; load();
  } catch (_) { /* 拦截器已提示 */ }
}
async function remove(row) {
  try {
    await ElMessageBox.confirm(`确认删除「${row.title}」？`, '提示', { type: 'warning' });
    await activityApi.remove(row.id); ElMessage.success('已删除'); load();
  } catch (_) { /* 用户取消或请求失败，拦截器已提示 */ }
}
async function showSignups(row) { try { signups.value = await activityApi.signups(row.id); signupDialog.value = true; } catch (_) {} }
onMounted(() => load());
</script>
