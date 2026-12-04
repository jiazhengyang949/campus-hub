const config = require('../config');

/** 输入清洗：去除 HTML 标签并对尖括号转义，防止存储型 XSS */
function sanitizeText(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/[<>]/g, c => (c === '<' ? '&lt;' : '&gt;'))
    .trim();
}

/** 敏感词过滤，命中返回 true */
function hasBannedWord(input) {
  if (typeof input !== 'string') return false;
  return config.bannedWords.some(w => input.includes(w));
}

/** 手机号脱敏：138****8000 */
function maskPhone(phone) {
  if (phone === null || phone === undefined || phone === '') return '';
  const str = String(phone); // 防御：历史数据中 contact 可能是数字
  if (str.length < 7) return str;
  return `${str.slice(0, 3)}****${str.slice(-4)}`;
}

/** 用户对象输出脱敏：永不返回 password_hash，手机号脱敏 */
function publicUser(user, fullContact = false) {
  if (!user) return null;
  const { password_hash, ...rest } = user;
  return { ...rest, phone: fullContact ? user.phone : maskPhone(user.phone) };
}

/** 失物招领输出：联系方式默认脱敏，仅本人或管理员可见完整值 */
function publicLostFound(item, viewer) {
  if (!item) return null;
  const isOwner = viewer && (viewer.id === item.user_id || viewer.role === 'admin');
  return { ...item, contact: isOwner ? item.contact : maskPhone(item.contact) };
}

module.exports = { sanitizeText, hasBannedWord, maskPhone, publicUser, publicLostFound };
