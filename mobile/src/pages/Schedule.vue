<template>
  <div class="page">
    <h2>我的课表</h2>
    <div class="card">
      <div class="row" style="justify-content:space-between"><span class="muted">学期</span><b>2026-2027-1</b></div>
    </div>
    <div class="card" v-for="day in days" :key="day.n">
      <h3>周{{ day.label }}</h3>
      <div v-for="c in courses.filter(x=>x.weekday===day.n)" :key="c.id" class="course">
        <span class="period">第{{ c.start_period }}-{{ c.end_period }}节</span>
        <div><b>{{ c.course_name }}</b><div class="muted">{{ c.teacher }} · {{ c.location }} · 第{{ c.week_start }}-{{ c.week_end }}周</div></div>
      </div>
      <p v-if="!courses.some(x=>x.weekday===day.n)" class="muted">今天没有课程</p>
    </div>
    <p v-if="msg" class="muted" style="text-align:center">{{ msg }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '../api/request';
const courses = ref([]); const msg = ref('');
const days = [{n:1,label:'一'},{n:2,label:'二'},{n:3,label:'三'},{n:4,label:'四'},{n:5,label:'五'},{n:6,label:'六'},{n:7,label:'日'}];
onMounted(async () => { try { courses.value = await api.schedules(); } catch(e) { msg.value=e.message; } });
</script>

<style scoped>
.course { display:flex; gap:12px; align-items:center; padding:10px 0; border-bottom:1px solid #f1f2f6; }
.period { background:#eef2ff; color:var(--brand); border-radius:8px; padding:6px 8px; font-size:12px; white-space:nowrap; }
</style>
