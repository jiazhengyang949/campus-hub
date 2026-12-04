# CampusHub 后端（Express + MySQL）

## 快速开始

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

默认使用内存驱动（`DB_DRIVER=memory`），无需安装 MySQL 即可跑通全部接口与测试。
切换到真实 MySQL：

1. 执行 `mysql -u root -p < sql/init.sql`
2. 在 `.env` 中设置 `DB_DRIVER=mysql` 及数据库账号密码
3. `npm run dev`

## 分层结构

```
app.js
src/
  config/        配置
  db/            数据访问（mysql.js / memory.js 同签名）
  middleware/    鉴权、RBAC、限流、参数校验、统一错误处理
  services/      业务逻辑（auth / lostFound / activity / schedule / notification / admin）
  routes/        路由入口（仅做转发，不写业务逻辑）
  utils/         响应封装、脱敏与输入清洗
sql/init.sql     建表与演示账号
tests/           自动化测试
```

## 演示账号

| 账号 | 密码 | 角色 |
| --- | --- | --- |
| admin | 123456 | 管理员 |
| student | 123456 | 学生 |

## 测试

```bash
npm test
```
