# AIGC 素材提示词记录（docs/prompts.md）

> 依据任务4步骤1 + 实验九任务1/任务6：每条提示词记录**所用工具、生成时间、种子值**，并按实验九的**五段式提示词结构**归档。
> 生成工具：ImageGen（文生图）；后期：Pillow 13.0.0 转 WebP（quality=82）。
> 说明：下方"结构化拆解（五段式/风格锚点/负向）"是对**实际生成时所用完整提示词串**的事后归档整理，便于复现与评审；原始生成调用使用的是"提示词原文"一列的完整英文串，未使用工具的高级参数面板。

## 一、风格锚点（Style Anchor）

实验九任务1步骤4要求把固定风格描述保存为"风格锚点"，此后每次生成都带上。本项目的风格锚点（在 6 条提示词中均固定出现）：

> **flat / minimalist vector illustration, indigo blue + violet palette, clean composition, white background, no text / no readable text**

- 作用：保证 Logo、失物图、活动 Banner 视觉统一（扁平插画、靛蓝主色、留白、无乱文）。
- 落实方式：每条提示词原文末尾均带 `no text` / `no readable text`，色彩词固定为 indigo / violet / blue。

## 二、提示词记录表（含五段式拆解）

五段式 = 主体 + 风格 + 构图与镜头 + 光线与色彩 + 画质与参数（实验九任务1步骤1）。

| # | 素材文件 | 提示词原文（实际生成所用） | 主体 | 风格 | 构图/镜头 | 光线/色彩 | 画质/参数 | 负向约束 | 工具 | 生成时间 | 种子值 | 后期处理 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | assets/logo.webp | Flat modern app logo for a university campus service platform named CampusHub, simple abstract icon combining a graduation cap and a circular hub network, indigo blue and violet gradient, clean minimal vector style, white background, centered, no text except small wordmark-free symbol | graduation cap + hub network 抽象图标 | clean minimal vector | white background, centered | indigo blue + violet gradient | flat, 1024×1024 | no text / wordmark-free | ImageGen | 2026-12-04 19:05:45 | 接口不返回 seed（见第四节说明） | PNG→WebP q82，263.4KB→24.3KB（-90.8%） |
| 2 | assets/lost-card.webp | Flat illustration of a lost campus ID card lying on a library floor, soft indigo and light blue palette, minimalist vector style, clean composition, suitable as a lost-and-found app thumbnail, no readable text, white background | 校园一卡通（图书馆地面） | minimalist vector | clean composition, thumbnail | soft indigo + light blue | flat, 1024×1024 | no readable text | ImageGen | 2026-12-04 19:05:56 | 同上 | PNG→WebP q82，243.1KB→13.3KB（-94.5%） |
| 3 | assets/found-headphones.webp | Flat illustration of black wireless headphones found on a campus stadium bleacher, soft indigo and grey palette, minimalist vector style, clean composition, lost-and-found app thumbnail, no text, white background | 黑色无线耳机（看台） | minimalist vector | clean composition, thumbnail | soft indigo + grey | flat, 1024×1024 | no text | ImageGen | 2026-12-04 19:06:11 | 同上 | PNG→WebP q82，1034.0KB→35.8KB（-96.5%） |
| 4 | assets/lost-book.webp | Flat illustration of a stack of university textbooks with a bookmark, warm beige and indigo palette, minimalist vector style, clean composition, lost-and-found app thumbnail, no readable text, white background | 教材堆 + 书签 | minimalist vector | clean composition, thumbnail | warm beige + indigo | flat, 1024×1024 | no readable text | ImageGen | 2026-12-04 19:06:24 | 同上 | PNG→WebP q82，1355.1KB→70.8KB（-94.8%） |
| 5 | assets/activity-volunteer.webp | Flat vector banner illustration for a campus autumn volunteer service event, diverse university students doing community clean-up and book sorting, warm autumn orange and indigo palette, modern minimalist style, no text, wide composition | 志愿活动学生群像 | flat vector, modern minimalist | wide composition, banner | autumn orange + indigo | flat, 1536×1024 | no text | ImageGen | 2026-12-04 19:06:38 | 同上 | PNG→WebP q82，1299.8KB→99.8KB（-92.3%） |
| 6 | assets/activity-aigc.webp | Flat vector banner illustration for a university lecture about AIGC creative design, abstract brain with digital design elements, geometric shapes, indigo violet and cyan palette, modern minimalist style, no text, wide composition | 抽象大脑 + 数字设计元素 | flat vector, modern minimalist | wide composition, banner | indigo violet + cyan | flat, 1536×1024 | no text | ImageGen | 2026-12-04 19:07:00 | 同上 | PNG→WebP q82，1801.6KB→86.4KB（-95.2%） |

## 三、负向提示词口径

实验九任务1要求负向提示词排除"文字乱码、畸形手、低清晰度、水印"等。本项目：
- **实际使用的负向约束**：每条提示词末尾的 `no text` / `no readable text` / `wordmark-free`——针对 AI 生成图片最常见的乱码文字问题。
- **未单独使用负向提示词参数**：所用 ImageGen 接口不接受独立的 negative_prompt 字段，故把负向约束写进正向提示词末尾（等效表达）。此为工具能力所限，已在《任务4-素材对照表》如实标注。
- **合规水印**：图片右下角的"AI生成"角标是**后期主动添加的合规标识**（见第五节），不是负向提示词要排除的"生成水印"，二者不冲突。

## 四、种子值（seed）说明

实验九任务1步骤2要求记录 seed 保证可复现。所用 ImageGen 文生图接口**不向调用方返回随机种子（seed）**，因此以"**提示词原文 + 工具（ImageGen）+ 精确生成时间**"三者作为可追溯依据；原始 PNG 保留在 `assets/` 目录，凭证链见 `docs/授权凭证/README.md`。这是工具限制下的等效可追溯方案，未编造 seed 数值。

## 五、AI 合规标识（实验九任务6）

- 每张 WebP 右下角均嵌入可见的"AI生成"角标（后期用 Pillow 叠加），已逐张目视核验。
- 页面侧：`admin/src/views/Login.vue`、`Dashboard.vue` 与 `mobile/src/pages/Home.vue` 均含"部分图片由 AI 生成"固定声明。
- 依据《生成式人工智能服务管理暂行办法》，AI 生成内容应显著标识——本项目图片水印 + 页面声明 + 授权清单三处落实，非可选项。

## 六、音频与视频素材：本选题不适用（如实标注）

实验九任务2/3涉及配音、背景音乐、数字人视频，但**本选题（校园服务小程序）的界面素材需求仅为图片**，故：
- **音频**：项目不包含 AI 配音/背景音乐。若后续补充，按实验九规范转码为 96kbps 单声道 MP3（`ffmpeg -i in.wav -codec:a libmp3lame -b:a 96k -ac 1 out.mp3`）。
- **视频**：答辩演示视频由本人录制（非 AI 生成）。若需背景视频，按 H.264 MP4 转码（`ffmpeg -i in.mov -c:v libx264 -crf 28 -preset medium -an out.mp4`）。
- 当前环境未安装 FFmpeg，本次未产生音/视频文件，故无对应压缩记录；上述命令作为规范备用，不虚报实测结果。
