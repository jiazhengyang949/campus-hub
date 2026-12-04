<template>
  <div class="login-page">
    <div class="login-card">
      <div class="logo">
        <img src="/assets/logo.webp" alt="CampusHub" />
        <div>
          <h1>CampusHub</h1>
          <p>智慧校园服务平台 · 管理端</p>
        </div>
      </div>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="0" @keyup.enter="doLogin">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="请输入账号" size="large" prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" size="large" prefix-icon="Lock" show-password />
        </el-form-item>
        <el-button type="primary" size="large" style="width:100%" :loading="loading" @click="doLogin">登 录</el-button>
      </el-form>
      <p class="tip">演示账号：admin / 123456（管理员）</p>
      <p class="ai-badge">部分图片由 AI 生成 · 详见素材来源与授权清单</p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { authApi } from '../api';

const router = useRouter();
const route = useRoute();
const formRef = ref();
const loading = ref(false);
const form = reactive({ username: '', password: '' });
const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
};

async function doLogin() {
  loading.value = true;
  try {
    await formRef.value.validate();
    const data = await authApi.login(form);
    if (data.user.role !== 'admin') { ElMessage.error('仅管理员可登录管理端'); return; }
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    ElMessage.success('登录成功');
    router.push(route.query.redirect || '/dashboard');
  } catch (_) { /* 拦截器已提示 */ } finally { loading.value = false; }
}
</script>

<style scoped>
.login-page { height: 100vh; display: grid; place-items: center; background: linear-gradient(135deg, #eef2ff 0%, #fdf2f8 100%); }
.login-card { width: 400px; background: #fff; border-radius: 16px; padding: 40px; box-shadow: 0 12px 40px rgba(79,70,229,.12); }
.logo { display: flex; align-items: center; gap: 12px; margin-bottom: 32px; }
.logo img { width: 48px; height: 48px; border-radius: 12px; }
.logo h1 { margin: 0; font-size: 22px; }
.logo p { margin: 4px 0 0; color: #6b7280; font-size: 13px; }
.tip { color: #9ca3af; font-size: 12px; text-align: center; margin-top: 16px; }
.ai-badge { text-align: center; margin-top: 8px; }
</style>
