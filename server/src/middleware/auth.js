const jwt = require('jsonwebtoken');
const config = require('../config');
const { fail } = require('../utils/response');

/** JWT 鉴权：Bearer <token> */
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return fail(res, 401, '请先登录', 401);
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = { id: payload.id, username: payload.username, role: payload.role };
    next();
  } catch (e) {
    return fail(res, 401, '登录已过期，请重新登录', 401);
  }
}

/** 可选鉴权：无 token 也放行（公开接口用于决定脱敏程度） */
function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = { id: payload.id, username: payload.username, role: payload.role };
  } catch (_) { /* 忽略无效 token，按访客处理 */ }
  next();
}

/** RBAC：仅管理员可访问 */
function adminOnly(req, res, next) {
  if (!req.user) return fail(res, 401, '请先登录', 401);
  if (req.user.role !== 'admin') return fail(res, 403, '无权限访问', 403);
  next();
}

module.exports = { auth, optionalAuth, adminOnly };
