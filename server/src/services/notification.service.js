const db = require('../db');
const { BizError } = require('../utils/response');

async function list(user) {
  return db.notifications.listByUser(user.id);
}

async function markRead(id, user) {
  const rows = await db.notifications.listByUser(user.id);
  if (!rows.some(n => n.id === Number(id))) throw new BizError(404, '通知不存在');
  await db.notifications.markRead(Number(id), user.id);
  return { id: Number(id), is_read: 1 };
}

module.exports = { list, markRead };
