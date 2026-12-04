const db = require('../db');
const { BizError } = require('../utils/response');
const { clean, required, pagination } = require('../middleware/validate');
const { publicLostFound } = require('../utils/sanitize');

async function list(query, viewer) {
  const p = pagination(query);
  const type = ['lost', 'found'].includes(query.type) ? query.type : '';
  const status = ['open', 'claimed', 'closed'].includes(query.status) ? query.status : '';
  const keyword = query.keyword ? String(query.keyword).slice(0, 50) : '';
  const { rows, total } = await db.lostFound.list({ type, status, keyword, ...p }, viewer);
  return { list: rows.map(r => publicLostFound(r, viewer)), total, page: p.page, limit: p.limit };
}

async function detail(id, viewer) {
  const item = await db.lostFound.findById(Number(id));
  if (!item) throw new BizError(404, '信息不存在');
  return publicLostFound(item, viewer);
}

async function create(data, user) {
  required(data.title, '标题');
  if (!['lost', 'found'].includes(data.type)) throw new BizError(400, '类型只能是 lost 或 found');
  const payload = {
    user_id: user.id,
    type: data.type,
    title: clean(data.title, '标题', 100),
    category: clean(data.category || '其他', '分类', 32),
    description: clean(data.description || '', '描述', 500),
    location: clean(data.location || '', '地点', 100),
    image_url: String(data.image_url || '').slice(0, 255),
    contact: String(data.contact || user.id || ''),
    status: 'open'
  };
  const id = await db.lostFound.create(payload);
  await db.notifications.create(user.id, '发布成功', `您发布的「${payload.title}」已上架`);
  return detail(id, user);
}

async function update(id, data, user) {
  const item = await db.lostFound.findById(Number(id));
  if (!item) throw new BizError(404, '信息不存在');
  if (item.user_id !== user.id && user.role !== 'admin') throw new BizError(403, '只能修改自己发布的信息');
  const fields = {};
  for (const key of ['type', 'title', 'category', 'description', 'location', 'image_url', 'contact', 'status']) {
    if (data[key] !== undefined) {
      fields[key] = ['image_url', 'contact'].includes(key) ? String(data[key]).slice(0, 255) : clean(data[key], key, key === 'description' ? 500 : 100);
    }
  }
  if (fields.status && !['open', 'claimed', 'closed'].includes(fields.status)) throw new BizError(400, '状态值不合法');
  if (fields.type !== undefined && !['lost', 'found'].includes(fields.type)) throw new BizError(400, '类型只能是 lost 或 found');
  await db.lostFound.update(Number(id), fields);
  return detail(Number(id), user);
}

async function remove(id, user) {
  const item = await db.lostFound.findById(Number(id));
  if (!item) throw new BizError(404, '信息不存在');
  if (item.user_id !== user.id && user.role !== 'admin') throw new BizError(403, '只能删除自己发布的信息');
  await db.lostFound.remove(Number(id));
  return { id: Number(id) };
}

async function claim(id, user) {
  const item = await db.lostFound.findById(Number(id));
  if (!item) throw new BizError(404, '信息不存在');
  if (item.user_id === user.id) throw new BizError(400, '不能认领自己发布的信息');
  if (item.status !== 'open') throw new BizError(400, '该信息已被认领或下架');
  await db.lostFound.claim(Number(id));
  await db.notifications.create(item.user_id, '认领提醒', `您发布的「${item.title}」已被认领`);
  return detail(id, user);
}

module.exports = { list, detail, create, update, remove, claim };
