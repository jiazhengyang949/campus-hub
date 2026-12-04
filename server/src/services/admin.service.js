const db = require('../db');
const { BizError } = require('../utils/response');
const { pagination } = require('../middleware/validate');
const { publicUser } = require('../utils/sanitize');

async function listUsers(query) {
  const p = pagination(query);
  const { rows, total } = await db.users.list(p.page, p.limit);
  return { list: rows.map(publicUser), total, page: p.page, limit: p.limit };
}

async function setUserStatus(id, status) {
  const s = Number(status);
  if (s !== 0 && s !== 1) throw new BizError(400, '状态只能是 0 或 1');
  const u = await db.users.findById(Number(id));
  if (!u) throw new BizError(404, '用户不存在');
  await db.users.updateStatus(Number(id), s);
  return publicUser(await db.users.findById(Number(id)));
}

async function stats() {
  return db.stats();
}

module.exports = { listUsers, setUserStatus, stats };
