# CampusHub · 智慧校园服务平台

> 网页前端技术综合大作业：AIGC 驱动的跨平台交互应用
> 选题：校园服务小程序（失物招领 / 活动报名 / 课表查询）

## 技术栈

| 端 | 技术 |
| --- | --- |
| PC 管理端 | Vue 3 + Element Plus + Vite |
| 移动端 | uni-app + Vue 3，**一套源码编译 H5 与微信小程序**（均已实测构建通过） |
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

## 微信小程序运行

移动端是标准 uni-app Vue 3 CLI 工程，与 H5 共用同一份源码：

```bash
cd mobile
npm run dev:mp-weixin      # 开发模式，输出到 dist/build/mp-weixin
npm run build:mp-weixin    # 生产构建
```

用**微信开发者工具**导入 `mobile/dist/build/mp-weixin` 即可运行（也可用 HBuilderX 导入 `mobile/` 后发行到微信小程序）。

- 开发者工具中需勾选「详情 → 本地设置 → 不校验合法域名」，因为请求地址是 `http://localhost:3000/api`。
- 真机调试时把 `mobile/src/api/request.js` 中的 `BASE_URL` 改为电脑在局域网中的 IP，例如 `http://192.168.1.10:3000/api`。
- 两套命令的产物互不影响：`npm run build:h5` → `dist/build/h5`；`npm run build:mp-weixin` → `dist/build/mp-weixin`。

## 答辩材料

- `docs/答辩讲解稿.md`：2 分钟视频**逐字稿** + 录屏分镜表 + 录制前准备（按考核文档要求顺序）。
- `docs/答辩代码问答手册.md`：26 道代码级追问及回答要点，覆盖后端分层、鉴权、脱敏、小程序双端编译等。

## 目录结构

```
campus-service/
├── .lingma/rules              两端共用开发规范
├── assets/                    AIGC 素材（WebP，带“AI生成”水印）
├── docs/
│   ├── 需求与设计说明书.md
│   ├── 任务1-AI辅助需求拆解输出.md  提示词要求的四表 + 人工确认标注
│   ├── 任务3-双端开发记录.md       实验八/十/十一流程 + AI提示词 + 逐模块验证
│   ├── 任务3-对照表.md            任务3要求逐条对照
│   ├── 任务4-素材对照表.md        实验九素材三步 + 六目标逐条对照
│   ├── 任务5-对照表.md            审查测试三步 + 8项检查逐条对照
│   ├── 任务6-对照表.md            部署发布三步 + 打包/预览/守护逐项对照
│   ├── 验收证据/                  8项检查curl输出 + 任务6打包验证真实存档
│   ├── 接口文档.md
│   ├── 接口自测报告.md
│   ├── 测试报告.md                16用例/16通过 + 8项检查真实证据
│   ├── 素材来源与授权清单.md
│   ├── 素材压缩与体积对比表.md    PNG→WebP 真实体积对比（-94.5%）
│   ├── AI使用声明.md
│   ├── 通义灵码使用记录.md
│   ├── prompts.md                五段式提示词 + 风格锚点 + 种子说明
│   ├── 答辩讲解稿.md           2 分钟视频逐字稿 + 分镜
│   ├── 答辩代码问答手册.md      随机追问准备
│   └── 授权凭证/
├── server/                    Express 分层后端 + 自动化测试
├── admin/                     Vue 3 PC 管理端
├── mobile/                    uni-app 移动端（H5 + 微信小程序双端编译）
└── 需求实现对照表.md            按考核文档逐条对照
```

## 后端守护进程（任务6 步骤1）

考核建议用 **pm2 或 nodemon** 守护运行，二者选其一即可。工程已备好两种方式：

**方式 A：pm2（需全局安装，推荐生产演示）**

```bash
cd server
npm install -g pm2
pm2 start ecosystem.config.cjs --env production   # 用仓库内配置文件启动（含端口/驱动/日志路径）
pm2 logs campus-hub-server     # 查看日志
pm2 stop campus-hub-server     # 停止
```

**方式 B：nodemon（已随项目依赖安装，无需全局安装，本机可直接用）**

```bash
cd server
npm run dev        # 等价于 nodemon app.js，改动自动重启
```

直接前台运行：`cd server && npm start`。默认 `memory` 驱动零配置可跑通全部接口；切真实 MySQL 见 `docs/接口文档.md`。

## 移动端 HBuilderX 发行（任务6 步骤1）

命令行构建与 HBuilderX 发行产出等价，二选一：

- **命令行**：`cd mobile && npm run build:h5`（产物 `dist/build/h5`）、`npm run build:mp-weixin`（产物 `dist/build/mp-weixin`）。
- **HBuilderX 图形界面**：
  1. HBuilderX → 文件 → 导入 → 选择 `mobile/` 目录（识别为 uni-app Vue3 项目）；
  2. 发行 → 网站-H5手机版：填写发行域名后生成，产物在 `unpackage/dist/build/h5`；
  3. 发行 → 微信小程序：填写 AppID（或用测试号），生成产物在 `unpackage/dist/build/mp-weixin`；
  4. 用微信开发者工具导入该产物目录运行；真机/工具内需勾选「不校验合法域名」。

> 两种方式产物结构一致，本项目以命令行构建产物作为验收证据（见 `docs/验收证据/任务6-打包验证.txt`）；若用 HBuilderX 发行，注意产物路径为 `unpackage/dist/build/` 而非 `dist/build/`。

## Git 仓库

本工程已在 `campus-service/` 目录下初始化 Git 仓库，现有 `main`（可发布）与 `develop`（开发主分支）两个分支，当前检出 `develop`。**无需再次执行 `git init`。**

**远程仓库已配置并推送完成**：https://github.com/jiazhengyang949/campus-hub.git （仓库名 `campus-hub`，origin 已绑定，main + develop 均已推送，本地与远端同步）。

如需重新绑定远端，执行：

```bash
cd campus-service
git remote add origin https://github.com/jiazhengyang949/campus-hub.git
git push -u origin main
git push -u origin develop
```

分支规范：`main` / `develop` / `feature-xxx` / `fix-xxx`。日常在 `develop` 上开发，功能改动从 `develop` 切 `feature-xxx`，修复切 `fix-xxx`，验收后合回 `develop`，发布时合并到 `main`。

提交格式：`<type>: <描述>`，如 `feat: 新增商品列表接口`。仓库内已放置提交模板 `.gitmessage`，启用后 `git commit` 会自动提示 type 取值：

```bash
git config commit.template .gitmessage
```

现有提交均遵循该格式（`feat:` / `fix:` / `docs:`）。仓库地址已填入《需求与设计说明书》§九 和《需求实现对照表》§五/§六。

## 提交打包

```bash
# 报告包
zip 学号-姓名-综合大作业-doc.zip docs/* README.md
# 源码包
zip -r 学号-姓名-综合大作业-src.zip campus-service/
```
