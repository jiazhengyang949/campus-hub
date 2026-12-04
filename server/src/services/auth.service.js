const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const config = require('../config');
const { BizError } = require('../utils/response');
const { clean, required } = require('../middleware/validate');
const { publicUser } = require('../utils/sanitize');

async function register({ username, password, nickname, phone }) {
  required(username, '账号');
  required(password, '密码');
  const u = clean(username, '账号', 32);
  if (!/^[a-zA-Z0-9_]{3,32}$/.test(u)) throw new BizError(400, '账号需为 3-32 位字母数字下划线');
  if (String(password).length < 6) throw new BizError(400, '密码至少 6 位');
  if (await db.users.findByUsername(u)) throw new BizError(409, '账号已存在');
  const passwordHash = bcrypt.hashSync(String(password), 10);
  const created = await db.users.create({ username: u, passwordHash, nickname: clean(nickname || u, '昵称', 32), phone: clean(phone || '', '手机号', 20), role: 'student' });
  return publicUser(created);
}

async function login({ username, password }) {
  required(username, '账号');
  required(password, '密码');
  const user = await db.users.findByUsername(String(username).trim());
  // 统一错误文案，避免泄露账号是否存在
  if (!user || user.status !== 1 || !bcrypt.compareSync(String(password), user.password_hash)) {
    throw new BizError(401, '账号或密码错误', 401);
  }
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpires });
  return { token, user: publicUser(user) };
}

async function profile(userId) {
  const user = await db.users.findById(userId);
  if (!user) throw new BizError(404, '用户不存在');
  return publicUser(user);
}

async function updateProfile(userId, { nickname, phone }) {
  const data = {};
  if (nickname !== undefined) data.nickname = clean(nickname, '昵称', 32);
  if (phone !== undefined) data.phone = clean(phone, '手机号', 20);
  await db.users.updateProfile(userId, data);
  return profile(userId);
}

module.exports = { register, login, profile, updateProfile };
