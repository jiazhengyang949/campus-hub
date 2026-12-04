# CampusHub · 智慧校园服务平台

> 网页前端技术综合大作业：AIGC 驱动的跨平台交互应用
> 选题：校园服务小程序（失物招领 / 活动报名 / 课表查询）

## 技术栈

| 端 | 技术 |
| --- | --- |
| PC 管理端 | Vue 3 + Element Plus + Vite |
| 移动端 | uni-app（H5 预览 / 可发行微信小程序）+ Vue 3 |
| 后端 | Express 4 + MySQL（mysql2），支持 memory 驱动免数据库演示 |
| 素材 | ImageGen AIGC 生成，Pillow 转 WebP |

## 一键启动（三终端）

```bash
# 终端1：后端（默认 memory 驱动，无需 MySQL）
cd server && cp .env.example .env && npm install && npm run dev

# 终端2：PC 管理端
cd admin && npm install && npm run dev        # http://localhost:5173

# 终端3：移动端 H5
cd mobile && npm install && npm run dev:h5    # http://localhost:5174
```

演示账号：`admin / 123456`（管理端）、`student / 123456`（移动端）。

## 目录结构

```
campus-service/
├── .lingma/rules              两端共用开发规范
├── assets/                    AIGC 素材（WebP，带“AI生成”水印）
├── docs/
│   ├── 需求与设计说明书.md
│   ├── 接口文档.md
│   ├── 接口自测报告.md
│   ├── 测试报告.md
│   ├── 素材来源与授权清单.md
│   ├── AI使用声明.md
│   ├── 通义灵码使用记录.md
│   ├── prompts.md
│   └── 授权凭证/
├── server/                    Express 分层后端 + 自动化测试
├── admin/                     Vue 3 PC 管理端
├── mobile/                    uni-app 移动端（H5 + 小程序配置）
└── 需求实现对照表.md            按考核文档逐条对照
```

## 后端守护进程（可选）

```bash
cd server
npm install -g pm2
pm2 start app.js --name campus-hub-server
pm2 logs campus-hub-server     # 查看日志
pm2 stop campus-hub-server     # 停止
```

## Git 初始化

```bash
git init
git checkout -b develop
git add . && git commit -m "feat: 初始化 CampusHub 全栈工程"
```

分支规范：`main` / `develop` / `feature-xxx`；提交格式：`feat: 新增商品列表接口`。

## 提交打包

```bash
# 报告包
zip 学号-姓名-综合大作业-doc.zip docs/* README.md
# 源码包
zip -r 学号-姓名-综合大作业-src.zip campus-service/
```
