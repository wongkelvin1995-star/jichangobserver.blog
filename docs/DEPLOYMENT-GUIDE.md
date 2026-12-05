# 部署指南（尚未执行）

以下步骤涉及外部账号，需站长操作或明确授权。

1. GitHub：建仓库并推送。确认 `.env` 未提交。`imports/` 含原始资料与推广链接，公开仓库前自行决定是否保留。
2. Cloudflare Pages：构建命令 `npm run build`，输出目录 `dist`，Node 版本 22.12 以上（本地为 26）。
3. `SITE_URL` 已写在 `.env.production`（`https://jichangobserver.blog`）。按需在平台设置环境变量：`CONTACT_EMAIL`、`BING_SITE_VERIFICATION`、`GOOGLE_SITE_VERIFICATION`、`INDEXNOW_KEY`。
4. 构建配置会把 Cloudflare Pages 的非 `main` 分支视为预览并输出 noindex；生产分支若不叫 `main`，需修改 `astro.config.mjs`。生产部署的 `*.pages.dev` 地址会输出同样页面，其 canonical 指向正式域名。
5. 绑定域名，检查 HTTPS、canonical、`/robots.txt`、`/sitemap.xml`、404。
6. Bing Webmaster Tools 验证（meta 或 `/BingSiteAuth.xml`），提交 sitemap。
7. IndexNow：先预览再发送。
```powershell
npm run indexnow -- /reviews/lingdong/
```
确认列表后在命令末尾加 `--submit`。只提交真实新增、更新或删除的 URL。
8. 线上复跑 Lighthouse。
