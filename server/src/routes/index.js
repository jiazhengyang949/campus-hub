const express = require('express');
const { ok, fail } = require('../utils/response');
const { apiLimiter, loginLimiter } = require('../middleware/rateLimit');
const { auth, adminOnly, optionalAuth } = require('../middleware/auth');
const { wrap } = require('../middleware/validate');
const db = require('../db');

const authSvc = require('../services/auth.service');
const lfSvc = require('../services/lostFound.service');
const actSvc = require('../services/activity.service');
const schedSvc = require('../services/schedule.service');
const noticeSvc = require('../services/notification.service');
const adminSvc = require('../services/admin.service');

const router = express.Router();

router.use(apiLimiter);

router.get('/health', async (req, res, next) => wrap(async () => {
  await db.ping();
  ok(res, { status: 'up', driver: require('../config').dbDriver, time: new Date().toISOString() });
})(req, res, next));

// ---------- 认证 ----------
router.post('/auth/register', wrap(async (req, res) => ok(res, await authSvc.register(req.body), '注册成功')));
router.post('/auth/login', loginLimiter, wrap(async (req, res) => ok(res, await authSvc.login(req.body), '登录成功')));
router.get('/auth/profile', auth, wrap(async (req, res) => ok(res, await authSvc.profile(req.user.id))));
router.put('/auth/profile', auth, wrap(async (req, res) => ok(res, await authSvc.updateProfile(req.user.id, req.body), '资料已更新')));

// ---------- 失物招领 ----------
router.get('/lost-found', optionalAuth, wrap(async (req, res) => ok(res, await lfSvc.list(req.query, req.user))));
router.get('/lost-found/:id', optionalAuth, wrap(async (req, res) => ok(res, await lfSvc.detail(req.params.id, req.user))));
router.post('/lost-found', auth, wrap(async (req, res) => ok(res, await lfSvc.create(req.body, req.user), '发布成功')));
router.put('/lost-found/:id', auth, wrap(async (req, res) => ok(res, await lfSvc.update(req.params.id, req.body, req.user), '更新成功')));
router.delete('/lost-found/:id', auth, wrap(async (req, res) => ok(res, await lfSvc.remove(req.params.id, req.user), '删除成功')));
router.post('/lost-found/:id/claim', auth, wrap(async (req, res) => ok(res, await lfSvc.claim(req.params.id, req.user), '认领成功')));

// ---------- 活动 ----------
router.get('/activities', wrap(async (req, res) => ok(res, await actSvc.list(req.query))));
router.get('/activities/my/signups', auth, wrap(async (req, res) => ok(res, await actSvc.mySignups(req.user))));
router.get('/activities/:id', wrap(async (req, res) => ok(res, await actSvc.detail(req.params.id))));
router.post('/activities', auth, adminOnly, wrap(async (req, res) => ok(res, await actSvc.create(req.body, req.user), '活动已创建')));
router.put('/activities/:id', auth, adminOnly, wrap(async (req, res) => ok(res, await actSvc.update(req.params.id, req.body), '活动已更新')));
router.delete('/activities/:id', auth, adminOnly, wrap(async (req, res) => ok(res, await actSvc.remove(req.params.id), '活动已删除')));
router.post('/activities/:id/signup', auth, wrap(async (req, res) => ok(res, await actSvc.signup(req.params.id, req.user), '报名成功')));
router.delete('/activities/:id/signup', auth, wrap(async (req, res) => ok(res, await actSvc.cancelSignup(req.params.id, req.user), '已取消报名')));
router.get('/activities/:id/signups', auth, adminOnly, wrap(async (req, res) => ok(res, await actSvc.listSignups(req.params.id))));

// ---------- 课表 ----------
router.get('/schedules', auth, wrap(async (req, res) => ok(res, await schedSvc.list(req.user))));
router.post('/schedules', auth, wrap(async (req, res) => ok(res, await schedSvc.create(req.body, req.user), '课程已添加')));
router.put('/schedules/:id', auth, wrap(async (req, res) => ok(res, await schedSvc.update(req.params.id, req.body, req.user), '课程已更新')));
router.delete('/schedules/:id', auth, wrap(async (req, res) => ok(res, await schedSvc.remove(req.params.id, req.user), '课程已删除')));

// ---------- 通知 ----------
router.get('/notifications', auth, wrap(async (req, res) => ok(res, await noticeSvc.list(req.user))));
router.post('/notifications/:id/read', auth, wrap(async (req, res) => ok(res, await noticeSvc.markRead(req.params.id, req.user), '已标记为已读')));

// ---------- 管理端 ----------
router.get('/admin/users', auth, adminOnly, wrap(async (req, res) => ok(res, await adminSvc.listUsers(req.query))));
router.put('/admin/users/:id/status', auth, adminOnly, wrap(async (req, res) => ok(res, await adminSvc.setUserStatus(req.params.id, req.body.status), '状态已更新')));
router.get('/admin/stats', auth, adminOnly, wrap(async (req, res) => ok(res, await adminSvc.stats())));

// 404
router.use((req, res) => fail(res, 404, '接口不存在', 404));

module.exports = router;
