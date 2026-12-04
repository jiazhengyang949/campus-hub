import { createRouter, createWebHistory } from 'vue-router';
import Layout from '../views/Layout.vue';

const routes = [
  { path: '/login', component: () => import('../views/Login.vue'), meta: { public: true } },
  {
    path: '/', component: Layout, redirect: '/dashboard',
    children: [
      { path: 'dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '数据概览' } },
      { path: 'lost-found', component: () => import('../views/LostFound.vue'), meta: { title: '失物招领管理' } },
      { path: 'activities', component: () => import('../views/Activities.vue'), meta: { title: '活动管理' } },
      { path: 'users', component: () => import('../views/Users.vue'), meta: { title: '用户管理' } }
    ]
  }
];

const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  if (!to.meta.public && !token) return next({ path: '/login', query: { redirect: to.fullPath } });
  if (to.path === '/login' && token) return next('/dashboard');
  next();
});

export default router;
