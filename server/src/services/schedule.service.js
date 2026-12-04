const db = require('../db');
const { BizError } = require('../utils/response');
const { clean, required } = require('../middleware/validate');

async function list(user) {
  return db.schedules.listByUser(user.id);
}

async function create(data, user) {
  required(data.course_name, '课程名称');
  const weekday = Number(data.weekday);
  const startPeriod = Number(data.start_period);
  const endPeriod = Number(data.end_period);
  if (!Number.isInteger(weekday) || weekday < 1 || weekday > 7) throw new BizError(400, '星期需在 1-7 之间');
  if (!Number.isInteger(startPeriod) || !Number.isInteger(endPeriod) || startPeriod < 1 || endPeriod > 12 || startPeriod > endPeriod) {
    throw new BizError(400, '节次不合法（1-12，且开始不晚于结束）');
  }
  const id = await db.schedules.create({
    user_id: user.id,
    course_name: clean(data.course_name, '课程名称', 100),
    teacher: clean(data.teacher || '', '教师', 50),
    location: clean(data.location || '', '教室', 50),
    weekday,
    start_period: startPeriod,
    end_period: endPeriod,
    week_start: Number(data.week_start) || 1,
    week_end: Number(data.week_end) || 18,
    semester: clean(data.semester || '2026-2027-1', '学期', 32)
  });
  return (await db.schedules.findById(id));
}

async function update(id, data, user) {
  const s = await db.schedules.findById(Number(id));
  if (!s) throw new BizError(404, '课程不存在');
  if (s.user_id !== user.id && user.role !== 'admin') throw new BizError(403, '只能修改自己的课表');
  const fields = {};
  if (data.course_name !== undefined) fields.course_name = clean(data.course_name, '课程名称', 100);
  for (const k of ['teacher', 'location', 'semester']) if (data[k] !== undefined) fields[k] = clean(data[k], k, 50);
  for (const k of ['weekday', 'start_period', 'end_period', 'week_start', 'week_end']) {
    if (data[k] !== undefined) {
      const n = Number(data[k]);
      if (!Number.isInteger(n)) throw new BizError(400, `${k} 必须是整数`);
      fields[k] = n;
    }
  }
  // 与 create 保持一致的范围校验
  const weekday = fields.weekday ?? s.weekday;
  const sp = fields.start_period ?? s.start_period;
  const ep = fields.end_period ?? s.end_period;
  if (weekday < 1 || weekday > 7) throw new BizError(400, '星期需在 1-7 之间');
  if (sp < 1 || ep > 12 || sp > ep) throw new BizError(400, '节次不合法（1-12，且开始不晚于结束）');
  await db.schedules.update(Number(id), fields);
  return db.schedules.findById(Number(id));
}

async function remove(id, user) {
  const s = await db.schedules.findById(Number(id));
  if (!s) throw new BizError(404, '课程不存在');
  if (s.user_id !== user.id && user.role !== 'admin') throw new BizError(403, '只能删除自己的课表');
  await db.schedules.remove(Number(id));
  return { id: Number(id) };
}

module.exports = { list, create, update, remove };
