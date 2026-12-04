const rateLimit = require('express-rate-limit');

/** 基础限流：通用接口 100 次/分钟 */
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { code: 429, message: '请求过于频繁，请稍后再试', data: null }
});

/** 登录接口 stricter：10 次/分钟，防暴力破解 */
const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { code: 429, message: '尝试次数过多，请稍后再试', data: null }
});

module.exports = { apiLimiter, loginLimiter };
