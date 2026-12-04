/**
 * 接口自动化测试：使用 Node 内置 test runner，无需额外测试框架。
 * 运行前自动以 memory 驱动启动，覆盖鉴权、CRUD、越权、注入、XSS、分页上限等场景。
 */
process.env.DB_DRIVER = 'memory';
process.env.JWT_SECRET = 'test-secret';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('node:http').request;

const app = require('../app');
let server, base;

function call(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? null : JSON.stringify(body);
    const headers = { 'Content-Type': 'application/json' };
    if (data) headers['Content-Length'] = Buffer.byteLength(data);
    if (token) headers.Authorization = `Bearer ${token}`;
    const req = request(`${base}${path}`, { method, headers }, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => { try { resolve({ status: res.statusCode, json: JSON.parse(raw) }); } catch (e) { reject(e); } });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

before(async () => {
  server = app.listen(0);
  await new Promise(r => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server && server.close());

test('健康检查可用', async () => {
  const r = await call('GET', '/api/health');
  assert.equal(r.json.code, 0);
  assert.equal(r.json.data.status, 'up');
});

test('登录失败不泄露账号是否存在', async () => {
  const a = await call('POST', '/api/auth/login', { username: 'notexist', password: 'wrong' });
  const b = await call('POST', '/api/auth/login', { username: 'student', password: 'wrong' });
  assert.equal(a.json.message, '账号或密码错误');
  assert.equal(b.json.message, '账号或密码错误');
});

test('登录/注册与 JWT 鉴权', async () => {
  const login = await call('POST', '/api/auth/login', { username: 'admin', password: '123456' });
  assert.equal(login.json.code, 0);
  assert.ok(login.json.data.token);
  const noToken = await call('GET', '/api/auth/profile');
  assert.equal(noToken.status, 401);
  const withToken = await call('GET', '/api/auth/profile', undefined, login.json.data.token);
  assert.equal(withToken.json.data.role, 'admin');
  const reg = await call('POST', '/api/auth/register', { username: 'newuser', password: 'abc123', nickname: '新同学' });
  assert.equal(reg.json.code, 0);
  assert.equal(reg.json.data.password_hash, undefined);
});

test('敏感字段脱敏：手机号与联系方式', async () => {
  const pub = await call('GET', '/api/lost-found/1');
  assert.equal(pub.json.data.contact, '139****0000');
  const login = await call('POST', '/api/auth/login', { username: 'student', password: '123456' });
  const owner = await call('GET', '/api/lost-found/1', undefined, login.json.data.token);
  assert.equal(owner.json.data.contact, '13900000000');
  const profile = await call('GET', '/api/auth/profile', undefined, login.json.data.token);
  assert.equal(profile.json.data.phone, '139****0000');
  assert.equal(profile.json.data.password_hash, undefined);
});

test('越权访问：学生不能创建活动、不能删他人信息', async () => {
  const login = await call('POST', '/api/auth/login', { username: 'student', password: '123456' });
  const token = login.json.data.token;
  const createAct = await call('POST', '/api/activities', { title: '越权活动', start_time: '2026-12-30T10:00:00' }, token);
  assert.equal(createAct.status, 403);
  const admin = await call('POST', '/api/auth/login', { username: 'admin', password: '123456' });
  const adminToken = admin.json.data.token;
  const adminItem = await call('POST', '/api/lost-found', { type: 'found', title: '管理员发布测试', contact: '13800000000' }, adminToken);
  assert.equal(adminItem.json.code, 0);
  const rm = await call('DELETE', `/api/lost-found/${adminItem.json.data.id}`, undefined, token);
  assert.equal(rm.json.code, 403);
  const adminRm = await call('DELETE', `/api/lost-found/${adminItem.json.data.id}`, undefined, adminToken);
  assert.equal(adminRm.json.code, 0);
});

test('SQL 注入恶意参数不生效', async () => {
  const r = await call('GET', "/api/lost-found?keyword=%27%20OR%201%3D1%20--%20");
  assert.equal(r.json.code, 0);
  assert.ok(Array.isArray(r.json.data.list));
});

test('XSS 输入被转义', async () => {
  const login = await call('POST', '/api/auth/login', { username: 'student', password: '123456' });
  const r = await call('POST', '/api/lost-found', { type: 'lost', title: '<script>alert(1)</script>测试', contact: '13900000000' }, login.json.data.token);
  assert.equal(r.json.code, 0);
  assert.ok(!r.json.data.title.includes('<script>'));
});

test('分页参数有上限（limit=9999 被压到 50）', async () => {
  const r = await call('GET', '/api/lost-found?page=1&limit=9999');
  assert.equal(r.json.data.limit, 50);
});

test('活动报名：容量校验与重复报名拦截', async () => {
  const admin = await call('POST', '/api/auth/login', { username: 'admin', password: '123456' });
  const student = await call('POST', '/api/auth/login', { username: 'student', password: '123456' });
  const created = await call('POST', '/api/activities', { title: '限名额测试', start_time: '2026-12-31T10:00:00', capacity: 1 }, admin.json.data.token);
  assert.equal(created.json.code, 0);
  const id = created.json.data.id;
  const first = await call('POST', `/api/activities/${id}/signup`, undefined, student.json.data.token);
  assert.equal(first.json.code, 0);
  const dup = await call('POST', `/api/activities/${id}/signup`, undefined, student.json.data.token);
  assert.ok(dup.json.code !== 0);
  const reg = await call('POST', '/api/auth/register', { username: 'student2', password: 'abc123' });
  const login2 = await call('POST', '/api/auth/login', { username: 'student2', password: 'abc123' });
  const full = await call('POST', `/api/activities/${id}/signup`, undefined, login2.json.data.token);
  assert.equal(full.json.message, '活动名额已满');
});

test('课表 CRUD 与归属校验', async () => {
  const login = await call('POST', '/api/auth/login', { username: 'student', password: '123456' });
  const token = login.json.data.token;
  const created = await call('POST', '/api/schedules', { course_name: '测试课程', weekday: 1, start_period: 1, end_period: 2 }, token);
  assert.equal(created.json.code, 0);
  const id = created.json.data.id;
  const updated = await call('PUT', `/api/schedules/${id}`, { course_name: '更新后课程' }, token);
  assert.equal(updated.json.data.course_name, '更新后课程');
  const list = await call('GET', '/api/schedules', undefined, token);
  assert.ok(list.json.data.some(s => s.id === id));
  const removed = await call('DELETE', `/api/schedules/${id}`, undefined, token);
  assert.equal(removed.json.code, 0);
});

test('接口限流生效（登录 10 次/分钟）', async () => {
  let hit = false;
  for (let i = 0; i < 15; i++) {
    const r = await call('POST', '/api/auth/login', { username: 'nobody', password: 'wrong' });
    if (r.json.code === 429) { hit = true; break; }
  }
  assert.equal(hit, true);
});
