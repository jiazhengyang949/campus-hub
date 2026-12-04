const db = require('../db');
const { BizError } = require('../utils/response');
const { clean, required, pagination } = require('../middleware/validate');

async function list(query) {
  const p = pagination(query);
  const status = ['open', 'closed'].includes(query.status) ? query.status : '';
  const { rows, total } = await db.activities.list({ status, ...p });
  return { list: rows, total, page: p.page, limit: p.limit };
}

async function detail(id) {
  const a = await db.activities.findById(Number(id));
  if (!a) throw new BizError(404, '活动不存在');
  const joined = await db.activities.countSignups(a.id);
  return { ...a, joined, remaining: a.capacity === 0 ? null : Math.max(0, a.capacity - joined) };
}

async function create(data, user) {
  required(data.title, '活动名称');
  required(data.start_time, '开始时间');
  const start = new Date(data.start_time);
  if (Number.isNaN(start.getTime())) throw new BizError(400, '开始时间格式不合法');
  const capacity = Number(data.capacity || 0);
  if (!Number.isInteger(capacity) || capacity < 0) throw new BizError(400, '名额必须是非负整数');
  const id = await db.activities.create({
    title: clean(data.title, '活动名称', 100),
    cover_url: String(data.cover_url || '').slice(0, 255),
    description: clean(data.description || '', '活动简介', 500),
    location: clean(data.location || '', '地点', 100),
    start_time: start,
    capacity,
    status: data.status === 'closed' ? 'closed' : 'open',
    creator_id: user.id
  });
  return detail(id);
}

async function update(id, data) {
  const a = await db.activities.findById(Number(id));
  if (!a) throw new BizError(404, '活动不存在');
  const fields = {};
  if (data.title !== undefined) fields.title = clean(data.title, '活动名称', 100);
  if (data.description !== undefined) fields.description = clean(data.description, '活动简介', 500);
  if (data.location !== undefined) fields.location = clean(data.location, '地点', 100);
  if (data.cover_url !== undefined) fields.cover_url = String(data.cover_url).slice(0, 255);
  if (data.capacity !== undefined) {
    const n = Number(data.capacity);
    if (!Number.isInteger(n) || n < 0) throw new BizError(400, '名额必须是非负整数');
    fields.capacity = n;
  }
  if (data.start_time !== undefined) {
    const start = new Date(data.start_time);
    if (Number.isNaN(start.getTime())) throw new BizError(400, '开始时间格式不合法');
    fields.start_time = start;
  }
  if (data.status !== undefined) {
    if (!['open', 'closed'].includes(data.status)) throw new BizError(400, '状态值不合法');
    fields.status = data.status;
  }
  await db.activities.update(Number(id), fields);
  return detail(Number(id));
}

async function remove(id) {
  const a = await db.activities.findById(Number(id));
  if (!a) throw new BizError(404, '活动不存在');
  await db.activities.remove(Number(id));
  return { id: Number(id) };
}

async function signup(id, user) {
  const a = await db.activities.findById(Number(id));
  if (!a) throw new BizError(404, '活动不存在');
  if (a.status !== 'open') throw new BizError(400, '活动已停止报名');
  const joined = await db.activities.countSignups(a.id);
  if (a.capacity > 0 && joined >= a.capacity) throw new BizError(400, '活动名额已满');
  await db.activities.signup(a.id, user.id);
  await db.notifications.create(user.id, '报名成功', `您已成功报名「${a.title}」`);
  return detail(id);
}

async function cancelSignup(id, user) {
  await db.activities.cancelSignup(Number(id), user.id);
  return detail(id);
}

async function mySignups(user) {
  return db.activities.mySignups(user.id);
}

async function listSignups(id) {
  const a = await db.activities.findById(Number(id));
  if (!a) throw new BizError(404, '活动不存在');
  return db.activities.listSignups(a.id);
}

module.exports = { list, detail, create, update, remove, signup, cancelSignup, mySignups, listSignups };
