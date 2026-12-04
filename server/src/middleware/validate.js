const { BizError } = require('../utils/response');
const { sanitizeText, hasBannedWord } = require('../utils/sanitize');
const config = require('../config');

/** 分页参数校验：limit 存在上限，防止一次拉取过多数据 */
function pagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(config.maxLimit, Math.max(1, parseInt(query.limit, 10) || 10));
  return { page, limit };
}

/** 文本字段清洗 + 敏感词检查 + 长度限制 */
function clean(value, field, max = 200) {
  const v = sanitizeText(value ?? '');
  if (v.length > max) throw new BizError(400, `${field} 长度不能超过 ${max}`);
  if (hasBannedWord(v)) throw new BizError(400, `${field} 包含不允许的内容`);
  return v;
}

/** 要求必填 */
function required(value, field) {
  if (value === undefined || value === null || String(value).trim() === '') throw new BizError(400, `${field} 不能为空`);
  return value;
}

/** 异步路由统一捕获，交给 errorHandler */
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { pagination, clean, required, wrap };
