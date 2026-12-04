<template>
  <div class="page">
    <div class="card" style="text-align:center;padding:32px 16px">
      <img src="/assets/logo.webp" alt="logo" style="width:64px;height:64px;border-radius:16px" />
      <h2 style="margin-top:12px">CampusHub</h2>
      <p class="muted">智慧校园服务平台 · 移动端</p>
    </div>
    <div class="card">
      <input class="input" v-model="username" placeholder="账号" />
      <input class="input" v-model="password" type="password" placeholder="密码" @keyup.enter="doLogin" />
      <button class="btn" style="width:100%" :disabled="loading" @click="doLogin">{{ loading ? '登录中…' : '登录' }}</button>
      <p class="muted" style="text-align:center;margin-top:12px">演示账号：student / 123456</p>
      <p class="muted" style="text-align:center">注册请填账号与密码后点“注册”</p>
      <button class="btn btn-ghost" style="width:100%;margin-top:6px" :disabled="loading" @click="doRegister">注册新账号</button>
    </div>
    <p v-if="error" style="color:#dc2626;text-align:center">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { api } from '../api/request';
const emit = defineEmits(['logged']);
const username = ref('student'); const password = ref('123456');
const loading = ref(false); const error = ref('');
async function doLogin() {
  loading.value = true; error.value = '';
  try {
    const d = await api.login({ username: username.value, password: password.value });
    localStorage.setItem('token', d.token);
    localStorage.setItem('user', JSON.stringify(d.user));
    emit('logged');
  } catch (e) { error.value = e.message; } finally { loading.value = false; }
}
async function doRegister() {
  loading.value = true; error.value = '';
  try {
    await api.register({ username: username.value, password: password.value, nickname: username.value });
    await doLogin();
  } catch (e) { error.value = e.message; } finally { loading.value = false; }
}
</script>
