# 内容导入指南

## 品牌资料
1. 把 MD 放入 `imports/airport-md/`。格式：`<名称> 品牌资料` 标题行 + `=====`，之后按「一、基本信息 … 十、节点测速与实测」分节。
2. 新品牌须在 `scripts/import-airports/brand-map.mjs` 登记顺序、slug、第三方客户端归类。同名品牌出现在多个文件时，按文件名读取顺序后者覆盖前者。
3. 运行 `npm run import:airports`，再 `npm run validate`。
4. 更新 `brand-map.mjs` 里的 `PROFILE_VERIFIED_AT`。

**价格或政策发生变化时**：先在 `src/data/history/records.json` 追加变化记录（含变化前内容），再导入新资料。导入会覆盖品牌 JSON，历史只靠记录文件保存。校验脚本目前要求品牌数为 20，增减品牌时同步修改。

## 文章与报告
在 `src/content/<类型>/` 新建 Markdown，frontmatter 见 `CONTENT-STRATEGY.md`。测评档案在 `src/content/reviews/`，仅在有站长实测记录时新建。
