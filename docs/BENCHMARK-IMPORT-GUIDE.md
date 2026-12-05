# 测试图导入指南

1. **先检查原图**：遮盖本机 IP、账号、邮箱、订阅链接、Token、二维码、订单号。脚本不会自动识别敏感信息。
2. 原图放入 `imports/benchmark-images/`。
3. 在 `scripts/import-benchmarks/records.mjs` 添加记录：品牌、日期（不确定则写区间）、时间、时区默认北京时间、工具、地点、设备、协议、汇总、分地区与节点读数、超时名单、备注。缺失填 `null`。
4. `npm run import:benchmarks` 生成 WebP（不保留元数据）与 JSON。
5. `npm run validate && npm test` 校验汇总与分项一致。
6. 浪网 22:00–23:00 原图到位后：添加记录，更新其测评档案与冲突 C-13。

支持类型：`latency-broadband`、`station-speed`、`brand-speedtest`、`brand-connectivity`。Speedtest、丢包、抖动、长时间测试可用 `station-speed` 的 `metrics` 字段录入。
