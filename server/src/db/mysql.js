/**
 * MySQL 数据访问实现：全部 SQL 使用 ? 占位符参数化查询，杜绝 SQL 注入。
 * 本模块只负责数据读写，业务规则在 services 层。
 */
const mysql = require('mysql2/promise');
const config = require('../config');

const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: false
});

const q = (sql, params = []) => pool.execute(sql, params);
const one = async (sql, params = []) => (await q(sql, params))[0][0] || null;
const many = async (sql, params = []) => (await q(sql, params))[0];

module.exports = {
  async ping() { await pool.query('SELECT 1'); },

  users: {
    findByUsername: (username) => one('SELECT * FROM users WHERE username = ?', [username]),
    findById: (id) => one('SELECT * FROM users WHERE id = ?', [id]),
    list: async (page, limit) => {
      const rows = await many('SELECT id, username, nickname, phone, role, status, created_at FROM users ORDER BY id LIMIT ? OFFSET ?', [limit, (page - 1) * limit]);
      const [[{ total }]] = await q('SELECT COUNT(*) AS total FROM users');
      return { rows, total };
    },
    create: async ({ username, passwordHash, nickname, phone, role }) => {
      const [r] = await q('INSERT INTO users (username, password_hash, nickname, phone, role) VALUES (?,?,?,?,?)', [username, passwordHash, nickname, phone, role]);
      return { id: r.insertId, username, nickname, phone, role, status: 1 };
    },
    updateStatus: (id, status) => q('UPDATE users SET status = ? WHERE id = ?', [status, id]),
    updateProfile: (id, { nickname, phone }) => q('UPDATE users SET nickname = ?, phone = ? WHERE id = ?', [nickname, phone, id])
  },

  lostFound: {
    list: async ({ type, status, keyword, page, limit }, viewer) => {
      const where = [];
      const params = [];
      if (type) { where.push('type = ?'); params.push(type); }
      if (status) { where.push('status = ?'); params.push(status); }
      if (keyword) { where.push('(title LIKE ? OR location LIKE ?)'); params.push(`%${keyword}%`, `%${keyword}%`); }
      const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const rows = await many(`SELECT * FROM lost_found ${w} ORDER BY id DESC LIMIT ? OFFSET ?`, [...params, limit, (page - 1) * limit]);
      const total = (await one(`SELECT COUNT(*) AS total FROM lost_found ${w}`, params)).total;
      return { rows, total };
    },
    findById: (id) => one('SELECT * FROM lost_found WHERE id = ?', [id]),
    create: async (d) => {
      const [r] = await q('INSERT INTO lost_found (user_id,type,title,category,description,location,image_url,contact,status) VALUES (?,?,?,?,?,?,?,?,?)',
        [d.user_id, d.type, d.title, d.category, d.description, d.location, d.image_url, d.contact, d.status || 'open']);
      return r.insertId;
    },
    update: (id, fields) => {
      const keys = ['type', 'title', 'category', 'description', 'location', 'image_url', 'contact', 'status'];
      const sets = keys.filter(k => fields[k] !== undefined).map(k => `${k} = ?`);
      const params = keys.filter(k => fields[k] !== undefined).map(k => fields[k]);
      return q(`UPDATE lost_found SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
    },
    remove: (id) => q('DELETE FROM lost_found WHERE id = ?', [id]),
    claim: (id) => q("UPDATE lost_found SET status = 'claimed' WHERE id = ?", [id])
  },

  activities: {
    list: async ({ status, page, limit }) => {
      const w = status ? 'WHERE status = ?' : '';
      const rows = await many(`SELECT * FROM activities ${w} ORDER BY start_time DESC LIMIT ? OFFSET ?`, status ? [status, limit, (page - 1) * limit] : [limit, (page - 1) * limit]);
      const total = (await one(`SELECT COUNT(*) AS total FROM activities ${w}`, status ? [status] : [])).total;
      return { rows, total };
    },
    findById: (id) => one('SELECT * FROM activities WHERE id = ?', [id]),
    create: async (d) => {
      const [r] = await q('INSERT INTO activities (title,cover_url,description,location,start_time,capacity,status,creator_id) VALUES (?,?,?,?,?,?,?,?)',
        [d.title, d.cover_url, d.description, d.location, d.start_time, d.capacity, d.status || 'open', d.creator_id]);
      return r.insertId;
    },
    update: (id, fields) => {
      const keys = ['title', 'cover_url', 'description', 'location', 'start_time', 'capacity', 'status'];
      const sets = keys.filter(k => fields[k] !== undefined).map(k => `${k} = ?`);
      const params = keys.filter(k => fields[k] !== undefined).map(k => fields[k]);
      return q(`UPDATE activities SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
    },
    remove: (id) => q('DELETE FROM activities WHERE id = ?', [id]),
    countSignups: async (activityId) => (await one('SELECT COUNT(*) AS total FROM signups WHERE activity_id = ?', [activityId])).total,
    signup: async (activityId, userId) => {
      await q('INSERT INTO signups (activity_id, user_id) VALUES (?,?)', [activityId, userId]);
    },
    cancelSignup: (activityId, userId) => q('DELETE FROM signups WHERE activity_id = ? AND user_id = ?', [activityId, userId]),
    mySignups: (userId) => many('SELECT s.*, a.title, a.location, a.start_time FROM signups s JOIN activities a ON a.id = s.activity_id WHERE s.user_id = ? ORDER BY s.id DESC', [userId]),
    listSignups: (activityId) => many('SELECT s.id, s.created_at, u.id AS user_id, u.username, u.nickname FROM signups s JOIN users u ON u.id = s.user_id WHERE s.activity_id = ? ORDER BY s.id', [activityId])
  },

  schedules: {
    listByUser: (userId) => many('SELECT * FROM schedules WHERE user_id = ? ORDER BY weekday, start_period', [userId]),
    findById: (id) => one('SELECT * FROM schedules WHERE id = ?', [id]),
    create: async (d) => {
      const [r] = await q('INSERT INTO schedules (user_id,course_name,teacher,location,weekday,start_period,end_period,week_start,week_end,semester) VALUES (?,?,?,?,?,?,?,?,?,?)',
        [d.user_id, d.course_name, d.teacher, d.location, d.weekday, d.start_period, d.end_period, d.week_start, d.week_end, d.semester]);
      return r.insertId;
    },
    update: (id, fields) => {
      const keys = ['course_name', 'teacher', 'location', 'weekday', 'start_period', 'end_period', 'week_start', 'week_end', 'semester'];
      const sets = keys.filter(k => fields[k] !== undefined).map(k => `${k} = ?`);
      const params = keys.filter(k => fields[k] !== undefined).map(k => fields[k]);
      return q(`UPDATE schedules SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
    },
    remove: (id) => q('DELETE FROM schedules WHERE id = ?', [id])
  },

  notifications: {
    listByUser: (userId) => many('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 50', [userId]),
    create: async (userId, title, content) => {
      const [r] = await q('INSERT INTO notifications (user_id,title,content) VALUES (?,?,?)', [userId, title, content]);
      return r.insertId;
    },
    markRead: (id, userId) => q('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [id, userId])
  },

  stats: async () => ({
    users: (await one('SELECT COUNT(*) AS total FROM users')).total,
    lostFound: (await one('SELECT COUNT(*) AS total FROM lost_found')).total,
    activities: (await one('SELECT COUNT(*) AS total FROM activities')).total,
    signups: (await one('SELECT COUNT(*) AS total FROM signups')).total
  })
};
