# 机场观察 Airport Observatory

持续观察 · 深度测评 · 理性选择。Astro + TypeScript + Tailwind CSS 静态站点。

## 本地使用
```powershell
npm install
```
```powershell
npm run build
```
```powershell
npm run preview
```
站内搜索依赖构建生成的 Pagefind 索引，开发模式（`npm run dev`）下不可用。

## 命令
| 命令 | 作用 |
|---|---|
| `npm run import:airports` | 从 `imports/airport-md/` 重新生成品牌与品牌方测速数据 |
| `npm run import:benchmarks` | 转换测试图并写出实测记录 |
| `npm run validate` | 数据与内容校验（构建时自动执行） |
| `npm run check` / `lint` / `test` | 类型检查、ESLint、Vitest |
| `npm run build` | 校验 → 静态构建 → 搜索索引 → sitemap |
| `npm run audit:seo` | 审计 dist，写 `docs/SEO-AUDIT.md` |
| `npm run docs:keywords` | 写关键词地图与 URL 地图 |
| `npm run indexnow` | IndexNow 提交（默认仅预览） |

## 域名与配置
正式域名 `https://jichangobserver.blog` 写在 `.env.production`。联系邮箱、验证值与 IndexNow 密钥参照 `.env.example` 写入 `.env` 或托管平台。Cloudflare Pages 的非 main 分支自动输出 `noindex`。

## 文档
见 `docs/`，从 `PROJECT-REPORT.md` 开始。
