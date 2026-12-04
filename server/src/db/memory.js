/**
 * 内存数据访问实现：无 MySQL 环境时（DB_DRIVER=memory）跑通全部接口，
 * 用于本地演示与自动化测试。接口签名与 mysql.js 完全一致。
 */
const bcrypt = require('bcryptjs');

const hash = bcrypt.hashSync('123456', 8);
let seq = { users: 2, lostFound: 3, activities: 2, signups: 2, schedules: 5, notifications: 2 };
const store = {
  users: [
    { id: 1, username: 'admin', password_hash: hash, nickname: '管理员', phone: '13800000000', role: 'admin', status: 1, created_at: new Date() },
    { id: 2, username: 'student', password_hash: hash, nickname: '同学', phone: '13900000000', role: 'student', status: 1, created_at: new Date() }
  ],
  lostFound: [
    { id: 1, user_id: 2, type: 'lost', title: '一卡通丢失', category: '证件', description: '在图书馆一楼遗失，求拾到联系', location: '图书馆一楼', image_url: '/assets/lost-card.webp', contact: '13900000000', status: 'open', created_at: new Date() },
    { id: 2, user_id: 2, type: 'found', title: '捡到黑色耳机', category: '电子产品', description: '操场看台捡到，请描述特征认领', location: '操场看台', image_url: '/assets/found-headphones.webp', contact: '13900000000', status: 'open', created_at: new Date() },
    { id: 3, user_id: 2, type: 'lost', title: '高等数学教材', category: '书本', description: '封面有姓名，第三教学楼遗失', location: '三教 302', image_url: '/assets/lost-book.webp', contact: '13900000000', status: 'claimed', created_at: new Date() }
  ],
  activities: [
    { id: 1, title: '校园秋季志愿服务', cover_url: '/assets/activity-volunteer.webp', description: '图书馆整理与校园清洁志愿活动', location: '图书馆门口', start_time: new Date('2026-12-20T09:00:00'), capacity: 30, status: 'open', creator_id: 1, created_at: new Date() },
    { id: 2, title: 'AIGC 创意设计讲座', cover_url: '/assets/activity-aigc.webp', description: '邀请行业讲师分享 AIGC 在设计中的应用', location: '学术报告厅', start_time: new Date('2026-12-25T14:00:00'), capacity: 100, status: 'open', creator_id: 1, created_at: new Date() }
  ],
  signups: [{ id: 1, activity_id: 1, user_id: 2, created_at: new Date() }],
  schedules: [
    { id: 1, user_id: 2, course_name: '计算机图形学', teacher: '李老师', location: '三教 401', weekday: 1, start_period: 1, end_period: 2, week_start: 1, week_end: 18, semester: '2026-2027-1' },
    { id: 2, user_id: 2, course_name: '网页前端技术', teacher: '王老师', location: '信息楼 205', weekday: 2, start_period: 3, end_period: 4, week_start: 1, week_end: 18, semester: '2026-2027-1' },
    { id: 3, user_id: 2, course_name: '数据库原理', teacher: '张老师', location: '三教 308', weekday: 3, start_period: 5, end_period: 6, week_start: 1, week_end: 18, semester: '2026-2027-1' },
    { id: 4, user_id: 2, course_name: '软件工程', teacher: '陈老师', location: '信息楼 302', weekday: 5, start_period: 1, end_period: 2, week_start: 1, week_end: 18, semester: '2026-2027-1' }
  ],
  notifications: [{ id: 1, user_id: 2, title: '报名成功', content: '您已成功报名「校园秋季志愿服务」', is_read: 0, created_at: new Date() }]
};

const clone = (o) => (o ? JSON.parse(JSON.stringify(o)) : null);
const clones = (a) => a.map(clone);
const page = (arr, p, l) => ({ rows: clones(arr.slice((p - 1) * l, p * l)), total: arr.length });
/** ID 归一：路由参数是字符串，内存表用数字，统一转数字避免严格比较失效 */
const nid = (id) => Number(id);

module.exports = {
  async ping() {},

  users: {
    findByUsername: (u) => clone(store.users.find(x => x.username === u)),
    findById: (id) => clone(store.users.find(x => x.id === nid(id))),
    list: (p, l) => page(store.users, p, l),
    create: (d) => {
      const row = { id: ++seq.users, password_hash: d.passwordHash, nickname: d.nickname, phone: d.phone, role: d.role, status: 1, created_at: new Date(), username: d.username };
      store.users.push(row);
      return clone(row);
    },
    updateStatus: (id, status) => { const u = store.users.find(x => x.id === nid(id)); if (u) u.status = status; },
    updateProfile: (id, d) => { const u = store.users.find(x => x.id === nid(id)); if (u) Object.assign(u, d); }
  },

  lostFound: {
    list: ({ type, status, keyword, page: p, limit: l }) => {
      let rows = store.lostFound.filter(x => (!type || x.type === type) && (!status || x.status === status) && (!keyword || x.title.includes(keyword) || x.location.includes(keyword)));
      rows = rows.slice().sort((a, b) => b.id - a.id);
      return page(rows, p, l);
    },
    findById: (id) => clone(store.lostFound.find(x => x.id === nid(id))),
    create: (d) => { const id = ++seq.lostFound; store.lostFound.push({ id, ...d, created_at: new Date() }); return id; },
    update: (id, fields) => { const r = store.lostFound.find(x => x.id === nid(id)); if (r) Object.assign(r, fields); },
    remove: (id) => { store.lostFound = store.lostFound.filter(x => x.id !== nid(id)); },
    claim: (id) => { const r = store.lostFound.find(x => x.id === nid(id)); if (r) r.status = 'claimed'; }
  },

  activities: {
    list: ({ status, page: p, limit: l }) => page(store.activities.filter(x => !status || x.status === status), p, l),
    findById: (id) => clone(store.activities.find(x => x.id === nid(id))),
    create: (d) => { const id = ++seq.activities; store.activities.push({ id, ...d, created_at: new Date() }); return id; },
    update: (id, fields) => { const r = store.activities.find(x => x.id === nid(id)); if (r) Object.assign(r, fields); },
    remove: (id) => { store.activities = store.activities.filter(x => x.id !== nid(id)); store.signups = store.signups.filter(x => x.activity_id !== nid(id)); },
    countSignups: async (id) => store.signups.filter(x => x.activity_id === id).length,
    signup: async (activityId, userId) => { if (store.signups.some(x => x.activity_id === activityId && x.user_id === userId)) { const e = new Error('DUPLICATE_SIGNUP'); e.code = 'ER_DUP_ENTRY'; throw e; } store.signups.push({ id: ++seq.signups, activity_id: activityId, user_id: userId, created_at: new Date() }); },
    cancelSignup: (activityId, userId) => { store.signups = store.signups.filter(x => !(x.activity_id === activityId && x.user_id === userId)); },
    mySignups: (userId) => clones(store.signups.filter(x => x.user_id === userId).map(s => ({ ...s, title: store.activities.find(a => a.id === s.activity_id)?.title || '', location: store.activities.find(a => a.id === s.activity_id)?.location || '', start_time: store.activities.find(a => a.id === s.activity_id)?.start_time }))),
    listSignups: (activityId) => clones(store.signups.filter(x => x.activity_id === activityId).map(s => ({ ...s, username: store.users.find(u => u.id === s.user_id)?.username, nickname: store.users.find(u => u.id === s.user_id)?.nickname })))
  },

  schedules: {
    listByUser: (userId) => clones(store.schedules.filter(x => x.user_id === userId).sort((a, b) => a.weekday - b.weekday || a.start_period - b.start_period)),
    findById: (id) => clone(store.schedules.find(x => x.id === nid(id))),
    create: (d) => { const id = ++seq.schedules; store.schedules.push({ id, ...d }); return id; },
    update: (id, fields) => { const r = store.schedules.find(x => x.id === nid(id)); if (r) Object.assign(r, fields); },
    remove: (id) => { store.schedules = store.schedules.filter(x => x.id !== nid(id)); }
  },

  notifications: {
    listByUser: (userId) => clones(store.notifications.filter(x => x.user_id === userId).slice(0, 50)),
    create: async (userId, title, content) => { const id = ++seq.notifications; store.notifications.push({ id, user_id: userId, title, content, is_read: 0, created_at: new Date() }); return id; },
    markRead: (id, userId) => { const n = store.notifications.find(x => x.id === nid(id) && x.user_id === userId); if (n) n.is_read = 1; }
  },

  stats: async () => ({ users: store.users.length, lostFound: store.lostFound.length, activities: store.activities.length, signups: store.signups.length })
};
