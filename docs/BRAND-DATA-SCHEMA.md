# 品牌数据结构

权威定义：`src/content.config.ts`。文件：`src/data/airports/<slug>.json`。

| 字段 | 含义 |
|---|---|
| id / order / slug | 档案编号、编辑顺序、URL |
| name / nameEn / aliases | 名称 |
| founded / positioning / highlights / audiences | 资料自述 |
| promoUrl / officialSite | 推广链接、官网 |
| network | 地区、节点数、线路、协议、倍率 |
| plans[] | 类别、名称、流量、周期价格、原文 |
| longTermNotes / trafficRules | 长周期与流量规则 |
| clients / thirdParty | 设备、系统、订阅政策与归类 |
| media | 流媒体、AI、检测原文 |
| coupon | 优惠码与限制 |
| support | 客服、退款、试用、支付、防骗 |
| source | 提供方、文件、核查日期 |

相关数据：品牌 LOGO 暂无字段（资料未提供）；测试记录在 `src/data/benchmarks/`；价格与服务变化在 `src/data/history/`；优点、局限、适用人群在 `src/content/reviews/`。缺失值保留 `null` 或空数组，页面显示“未说明”。
