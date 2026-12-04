# AIGC 素材提示词记录（docs/prompts.md）

> 依据任务4步骤1：每条提示词记录所用工具、生成时间、种子值与后期处理。
> 生成工具：ImageGen（文生图模型）；后期：Pillow 13.0.0 压缩转换。

| 序号 | 素材文件 | 提示词原文 | 工具 | 生成时间 | 种子值 | 后期处理 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | assets/logo.webp | Flat modern app logo for a university campus service platform named CampusHub, simple abstract icon combining a graduation cap and a circular hub network, indigo blue and violet gradient, clean minimal vector style, white background, centered, no text except small wordmark-free symbol | ImageGen | 2026-12-04 19:05:45 | 模型未提供可复现种子值（接口不返回 seed，已记录精确生成时间与提示词原文） | PNG→WebP quality=82，1024×1024，263KB→23KB |
| 2 | assets/lost-card.webp | Flat illustration of a lost campus ID card lying on a library floor, soft indigo and light blue palette, minimalist vector style, clean composition, suitable as a lost-and-found app thumbnail, no readable text, white background | ImageGen | 2026-12-04 19:05:56 | 同上（接口不返回 seed） | PNG→WebP quality=82，1024×1024，243KB→12KB |
| 3 | assets/found-headphones.webp | Flat illustration of black wireless headphones found on a campus stadium bleacher, soft indigo and grey palette, minimalist vector style, clean composition, lost-and-found app thumbnail, no text, white background | ImageGen | 2026-12-04 19:06:11 | 同上（接口不返回 seed） | PNG→WebP quality=82，1024×1024，1034KB→36KB |
| 4 | assets/lost-book.webp | Flat illustration of a stack of university textbooks with a bookmark, warm beige and indigo palette, minimalist vector style, clean composition, lost-and-found app thumbnail, no readable text, white background | ImageGen | 2026-12-04 19:06:24 | 同上（接口不返回 seed） | PNG→WebP quality=82，1024×1024，1355KB→73KB |
| 5 | assets/activity-volunteer.webp | Flat vector banner illustration for a campus autumn volunteer service event, diverse university students doing community clean-up and book sorting, warm autumn orange and indigo palette, modern minimalist style, no text, wide composition | ImageGen | 2026-12-04 19:06:38 | 同上（接口不返回 seed） | PNG→WebP quality=82，1536×1024，1299KB→99KB |
| 6 | assets/activity-aigc.webp | Flat vector banner illustration for a university lecture about AIGC creative design, abstract brain with digital design elements, geometric shapes, indigo violet and cyan palette, modern minimalist style, no text, wide composition | ImageGen | 2026-12-04 19:07:00 | 同上（接口不返回 seed） | PNG→WebP quality=82，1536×1024，1801KB→86KB |

## 说明

- 全部提示词均明确要求 `no text / no readable text`，避免 AI 生成不可控文字造成误导。
- 生成时统一使用 `footnote: AI生成` 参数，图片带可见“AI生成”水印，满足合规检查项“AI素材标识”。
- 本项目音频、视频素材：答辩演示视频由本人录制（非 AI 生成）；项目未使用背景音乐，故无音频素材。
- 种子值说明：所用 ImageGen 接口不向调用方返回随机种子（seed），因此以“提示词原文 + 工具版本 + 精确生成时间”作为可追溯依据，并在界面与清单中如实说明。
