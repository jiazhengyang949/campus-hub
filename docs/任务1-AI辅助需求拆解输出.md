# 任务1 步骤1：通义灵码提示词原始输出（四表 + 人工确认标注）

> 对应考核文档任务1步骤1的【通义灵码提示词】，按要求「用表格输出，并标注哪些部分需要人工确认」。
> 本文档保留提示词要求 AI 产出的四类表格，并逐行标注「需人工确认」项与最终人工决策；
> 人工定稿版见《需求与设计说明书》，两者差异即「人工修改说明」，可作为学术诚信的过程证据。

**提示词原文（题目给定模板，已填入选题）：**

> 我们小组要做一个校园服务小程序项目，技术栈为 Vue 3 + Element Plus（PC管理端）、uni-app（移动端）、Express + MySQL（后端）。请帮我：
> 1. 拆解功能模块并给出优先级（P0 必须做 / P1 应该做 / P2 可选）；
> 2. 设计数据库表结构（表名、字段、类型、主外键、索引），给出建表 SQL；
> 3. 设计 RESTful 接口清单（方法、路径、请求参数、响应结构、错误码）；
> 4. 指出该选题的合规风险点（如涉及用户隐私数据、医疗健康建议、内容审核）并给出应对建议。
> 请用表格输出，并标注哪些部分需要人工确认。

---

## 表1　功能模块拆解与优先级

| 编号 | 模块 | 功能 | AI 建议优先级 | 是否需人工确认 | 人工决策与理由 |
| --- | --- | --- | --- | --- | --- |
| F01 | 用户 | 注册 / 登录（JWT） | P0 | 否 | 采纳 |
| F02 | 用户 | 个人资料查看与修改 | P1 | **是** | 上调为 **P0**：登录后立即需要展示与修改资料 |
| F03 | 失物招领 | 列表（分类/状态筛选 + 分页） | P0 | 否 | 采纳 |
| F04 | 失物招领 | 发布失物 / 招领（含图片） | P0 | 否 | 采纳 |
| F05 | 失物招领 | 详情查看与认领操作 | P0 | 否 | 采纳 |
| F06 | 失物招领 | 我的发布管理 | P1 | 否 | 采纳 |
| F07 | 活动 | 活动列表与详情 | P0 | 否 | 采纳 |
| F08 | 活动 | 活动报名 / 取消报名 | P0 | **是** | 采纳并补充「容量校验 + 重复报名拦截」业务规则 |
| F09 | 活动 | 我的报名记录 | P1 | 否 | 采纳 |
| F10 | 课表 | 周课表查询（按学期周次） | P0 | 否 | 采纳 |
| F11 | 管理端 | 失物信息审核（下架违规内容） | P1 | 否 | 采纳 |
| F12 | 管理端 | 活动发布 / 编辑 / 下架 | P0 | 否 | 采纳 |
| F13 | 管理端 | 用户管理（启用 / 禁用） | P1 | 否 | 采纳 |
| F14 | 管理端 | 数据概览（统计卡片） | P2 | 否 | 采纳 |
| F15 | 系统 | 消息通知（报名成功 / 认领成功） | **P0** | **是** | 下调为 **P2**：核心流程不依赖通知，先保主链路 |
| F16 | 合规 | AIGC 素材可见标识、敏感字段脱敏、限流 | P1 | **是** | 上调为 **P0**：合规为课程硬性检查项 |

**人工确认汇总（表1）**：选题方向（推荐之一）、单人承担全部角色、F02/F15/F16 优先级调整、F08 容量与重复报名规则。

---

## 表2　数据库表结构（表名 / 字段 / 类型 / 主外键 / 索引）

| 表名 | 字段 | 类型 | 主/外键 | 索引 | 是否需人工确认 | 人工决策 |
| --- | --- | --- | --- | --- | --- | --- |
| users | id | INT UNSIGNED AUTO_INCREMENT | PK | — | 否 | 采纳 |
| users | username | VARCHAR(32) UNIQUE | — | UNIQUE | 否 | 采纳 |
| users | password_hash | VARCHAR(255) | — | — | **是** | 明确 bcrypt 哈希，接口永不返回该字段 |
| users | phone | VARCHAR(20) | — | — | **是** | 增加接口层脱敏规则（138****0000） |
| users | role | ENUM('student','admin') | — | — | 否 | 采纳 |
| users | status | TINYINT DEFAULT 1 | — | — | 否 | 采纳 |
| lost_found | id | INT UNSIGNED AUTO_INCREMENT | PK | — | 否 | 采纳 |
| lost_found | user_id | INT UNSIGNED | FK→users.id | idx_user | **是** | 补 `idx_user` 索引（AI 初稿缺失） |
| lost_found | type / status | ENUM(... ) | — | idx_type_status | **是** | 补复合索引 `idx_type_status`（AI 初稿缺失） |
| lost_found | title / category / description / location / image_url / contact | 见 SQL | — | — | 否 | 采纳；`contact` 明确存字符串 |
| activities | id | INT UNSIGNED AUTO_INCREMENT | PK | — | 否 | 采纳 |
| activities | creator_id | INT UNSIGNED | FK→users.id | — | 否 | 采纳 |
| activities | start_time / capacity / status / cover_url 等 | 见 SQL | — | — | **是** | `capacity=0` 定义为「不限」 |
| signups | id | INT UNSIGNED AUTO_INCREMENT | PK | — | 否 | 采纳 |
| signups | activity_id / user_id | INT UNSIGNED | FK→activities/users | uk_activity_user | **是** | 补唯一索引防止重复报名 |
| schedules | id | INT UNSIGNED AUTO_INCREMENT | PK | — | 否 | 采纳 |
| schedules | user_id | INT UNSIGNED | FK→users.id | — | 否 | 采纳 |
| schedules | weekday / start_period / end_period / week_start / week_end / semester | TINYINT / VARCHAR | — | — | **是** | 确定取值范围（周次 1–7、节次 1–12、周 1–18） |
| notifications | id | INT UNSIGNED AUTO_INCREMENT | PK | — | 否 | 采纳 |
| notifications | user_id | INT UNSIGNED | FK→users.id | — | 否 | 采纳 |
| notifications | title / content / is_read / created_at | 见 SQL | — | — | 否 | 采纳 |

**建表 SQL**（人工补索引后的定稿，原文见 `server/sql/init.sql`）：

```sql
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(32) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  nickname VARCHAR(32) DEFAULT '',
  phone VARCHAR(20) DEFAULT '',
  role ENUM('student','admin') NOT NULL DEFAULT 'student',
  status TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lost_found (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  type ENUM('lost','found') NOT NULL,
  title VARCHAR(100) NOT NULL,
  category VARCHAR(32) DEFAULT '其他',
  description TEXT,
  location VARCHAR(100) DEFAULT '',
  image_url VARCHAR(255) DEFAULT '',
  contact VARCHAR(50) DEFAULT '',
  status ENUM('open','claimed','closed') NOT NULL DEFAULT 'open',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_type_status (type, status),
  INDEX idx_user (user_id),
  CONSTRAINT fk_lf_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS activities (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  cover_url VARCHAR(255) DEFAULT '',
  description TEXT,
  location VARCHAR(100) DEFAULT '',
  start_time DATETIME NOT NULL,
  capacity INT NOT NULL DEFAULT 0 COMMENT '0表示不限',
  status ENUM('open','closed') NOT NULL DEFAULT 'open',
  creator_id INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_act_user FOREIGN KEY (creator_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS signups (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  activity_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_activity_user (activity_id, user_id),
  CONSTRAINT fk_signup_act FOREIGN KEY (activity_id) REFERENCES activities(id),
  CONSTRAINT fk_signup_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS schedules (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  course_name VARCHAR(100) NOT NULL,
  teacher VARCHAR(50) DEFAULT '',
  location VARCHAR(50) DEFAULT '',
  weekday TINYINT NOT NULL,
  start_period TINYINT NOT NULL,
  end_period TINYINT NOT NULL,
  week_start TINYINT DEFAULT 1,
  week_end TINYINT DEFAULT 18,
  semester VARCHAR(32) DEFAULT '2026-2027-1',
  CONSTRAINT fk_sched_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  title VARCHAR(100) NOT NULL,
  content TEXT,
  is_read TINYINT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notice_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## 表3　RESTful 接口清单（方法 / 路径 / 请求参数 / 响应结构 / 错误码）

> 响应结构统一为 `{ code, message, data }`。错误码：`0` 成功；`400` 参数/内容不合规；`401` 未登录；`403` 无权限；`404` 资源不存在；`409` 冲突；`429` 限流；`500` 服务端错误。
> HTTP 状态：401/403/404/429/500 按语义返回；0/400/409 业务结果用响应体 `code` 区分，HTTP 保持 200。

| # | 方法 | 路径 | 请求参数 | 响应 data | 错误码 | 鉴权 | 是否需人工确认 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | POST | /api/auth/register | username, password, phone? | 用户信息 | 400/409 | 否 | 否 |
| 2 | POST | /api/auth/login | username, password | token, 用户信息 | 400/401 | 否 | **是**：失败文案统一，不泄露账号是否存在 |
| 3 | GET | /api/auth/profile | — | 用户信息 | 401 | 是 | 否 |
| 4 | PUT | /api/auth/profile | nickname?, phone? | 用户信息 | 400/401 | 是 | 否 |
| 5 | GET | /api/lost-found | type?, status?, keyword?, page?, limit? | { list, total, page, limit } | 400 | 否 | **是**：limit 上限 50，列表字段脱敏 |
| 6 | POST | /api/lost-found | type, title, category?, description?, location?, image_url?, contact? | 新条目 | 400/401 | 是 | **是**：联系方式存字符串、敏感词过滤 |
| 7 | GET | /api/lost-found/:id | — | 条目详情 | 404 | 否 | **是**：脱敏（本人可见完整联系方式） |
| 8 | PUT | /api/lost-found/:id | 同发布字段（可选） | 更新后条目 | 400/401/403/404 | 是 | **是**：本人/管理员归属校验；枚举值校验 |
| 9 | DELETE | /api/lost-found/:id | — | { id } | 401/403/404 | 是 | **是**：归属校验 |
| 10 | POST | /api/lost-found/:id/claim | — | 更新后条目 | 400/401/404 | 是 | **是**：不能认领自己发布的、不能重复认领 |
| 11 | GET | /api/activities | page?, limit? | { list, total } | 400 | 否 | 否 |
| 12 | POST | /api/activities | title, start_time, capacity?, location?, description?, cover_url? | 新活动 | 400/403 | 管理员 | **是**：RBAC 管理员限定 |
| 13 | GET | /api/activities/my/signups | — | 报名列表 | 401 | 是 | 否 |
| 14 | GET | /api/activities/:id | — | 活动详情 | 404 | 否 | 否 |
| 15 | PUT | /api/activities/:id | 同创建字段（可选） | 更新后活动 | 400/403/404 | 管理员 | 否 |
| 16 | DELETE | /api/activities/:id | — | { id } | 403/404 | 管理员 | 否 |
| 17 | POST | /api/activities/:id/signup | — | 报名记录 | 400/401/404/409 | 是 | **是**：容量校验 + 唯一性冲突 |
| 18 | DELETE | /api/activities/:id/signup | — | { ok } | 401/404 | 是 | 否 |
| 19 | GET | /api/activities/:id/signups | — | 报名名单 | 403/404 | 管理员 | 否 |
| 20 | GET | /api/schedules | week_start?, semester? | 课程列表 | 401 | 是 | 否 |
| 21 | POST | /api/schedules | course_name, weekday, start_period, end_period, ... | 新课程 | 400/401 | 是 | **是**：节次/周次范围校验 |
| 22 | PUT | /api/schedules/:id | 同新增字段（可选） | 更新后课程 | 400/401/403/404 | 是 | **是**：归属校验 + 范围校验 |
| 23 | DELETE | /api/schedules/:id | — | { id } | 401/403/404 | 是 | **是**：归属校验 |
| 24 | GET | /api/notifications | — | 通知列表 | 401 | 是 | 否 |
| 25 | POST | /api/notifications/:id/read | — | 更新后通知 | 401/404 | 是 | 否 |
| 26 | GET | /api/admin/users | page?, limit? | { list, total } | 401/403 | 管理员 | **是**：手机号脱敏 |
| 27 | PUT | /api/admin/users/:id/status | status | 用户 | 400/401/403/404 | 管理员 | **是**：禁止禁用自己 |
| 28 | GET | /api/admin/stats | — | 统计数据 | 401/403 | 管理员 | 否 |
| 29 | GET | /api/health | — | { status, driver, time } | — | 否 | 否 |

**人工确认汇总（表3）**：接口路径统一复数形式、关键接口鉴权级别、错误码与 HTTP 状态映射、脱敏与归属校验、容量与唯一性冲突规则。完整请求/响应示例见《接口文档》。

---

## 表4　合规风险点与应对建议

| # | 风险点 | AI 给出的应对建议 | 是否需人工确认 | 人工决策与落实 |
| --- | --- | --- | --- | --- |
| 1 | 用户隐私数据（手机号） | 接口返回脱敏，数据库密码哈希 | **是** | 落实 `maskPhone`，密码 bcrypt；LocalStorage 仅存 token |
| 2 | 医疗健康建议 | 本选题不涉及医疗健康内容 | **是** | 确认不适用，说明书中明确记录该判断 |
| 3 | 内容审核（失物描述、活动简介） | 文本长度限制 + 敏感词过滤 + 管理端下架 | **是** | 落实最小敏感词集 + 前端长度限制 + 管理端下架能力 |
| 4 | SQL 注入 | 参数化查询 | 否 | 全部 SQL 用 `?` 占位符 + `pool.execute` |
| 5 | XSS | 输入转义，不渲染原始 HTML | 否 | `sanitize.js` 转义；前端不使用 v-html |
| 6 | 越权访问 | JWT + RBAC + 资源归属校验 | **是** | 补「资源级归属校验」风险点（AI 初稿只有角色级 RBAC） |
| 7 | 接口滥用 / 刷接口 | 基础限流 | **是** | 通用 100 次/分钟，登录 10 次/分钟 |
| 8 | AIGC 素材版权与标识 | 记录提示词、加可见标识、建授权清单 | **是** | 6 张素材逐条记录来源/工具/时间；图片内嵌「AI生成」水印 + 页面脚注 |
| 9 | 分页拖库 | 分页参数设置上限 | **是** | limit 上限 50，超出钳制 |
| 10 | 错误信息外泄 | 统一错误文案，不返回堆栈 | 否 | `errorHandler.js` 只返回通用文案 |

**人工确认汇总（表4）**：风险 2「不涉及医疗健康」是人工判断结论；风险 6、7、8、9 为人工补充或收紧的应对措施。

---

## 与人工定稿的差异说明

| 环节 | AI 初稿 | 人工修改后定稿 |
| --- | --- | --- |
| 优先级 | 通知列为 P0、资料修改 P1 | 通知降为 P2、资料修改升为 P0、合规升为 P0 |
| 索引 | 缺少 `idx_type_status`、`idx_user`、`uk_activity_user` | 全部补齐 |
| 接口路径 | 单复数混用 | 统一复数形式 |
| 业务规则 | 未提容量与重复报名、归属校验 | 补充容量校验、409 冲突、本人/管理员归属校验 |
| 合规 | 仅角色级 RBAC | 增加资源级归属校验、分页上限、错误信息不外泄 |

以上差异即《通义灵码使用记录》任务1行「生成结果评价与人工修改说明」的展开，可用于答辩时说明「AI 辅助、人工决策」。
