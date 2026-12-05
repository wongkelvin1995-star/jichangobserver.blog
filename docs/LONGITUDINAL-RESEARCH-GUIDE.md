# 长期观察指南

## 追加变化记录
在 `src/data/history/records.json` 追加：`id, date, precision(day|month), brand, type, before, after, source, impact, status(待核查|资料记录|已核查)`。不要修改旧记录；更正时新增一条说明。

## 价格版本
目前只有基准版本。下次资料更新前，把 `src/data/airports/` 复制到 `src/data/pricing/<日期>/`，再导入新资料；有两个版本后再扩展价格变化查询工具（尚未实现版本对比）。

## 报告发布条件
- 月度：完整自然月内的变化与测试记录。
- 季度：连续三个月。
- 年度：完整年度。
- 专项：问题明确、样本可列举。

报告放 `src/content/reports/`，填写 `type, period, version`。首页对没有内容的周期模块不展示；发布首份月度报告后会自动出现在报告模块。
