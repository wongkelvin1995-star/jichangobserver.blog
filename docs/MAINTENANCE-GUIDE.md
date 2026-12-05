# 维护指南

## 每次更新后
```powershell
npm run check; npm run lint; npm test; npm run build; npm run audit:seo
```

## 例行事项
- 每天运行连接观察脚本（见 STATUS-OBSERVATION-GUIDE），缺测日期不可补写。
- 核对价格、优惠码与推广链接是否有效，变化先记入历史。
- 仅在内容实际修改时更新 `updatedAt` 与修订记录。
- 处理纠错：改正文、在 `/corrections/` 修订记录表追加。
- 解决冲突项后更新 `conflicts.json`，保留说明。
- 在 Bing Webmaster 中查看实际查询词，再调整关键词地图（改 `scripts/seo-audit/keywords-source.mjs`）。

## 手工维护的汇总数字
`src/content/reports/`、`observations/`、部分文章中的数字是写入时的值，资料更新后需人工复核。榜单、品牌页、工具由数据自动生成。首页“本期案卷”与页脚的资料版本日期来自 `src/lib/site.ts`。

## 禁止
自动改日期、自动生成报告或测试记录、批量门页、与其他站点自动互链。
