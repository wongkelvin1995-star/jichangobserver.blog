export const TOOLS = [
  { slug: 'score', name: '机场综合质量评分计算器', desc: '按七维度权重录入分数，缺任何一项就不给综合分。' },
  { slug: 'compare', name: '多品牌测评比较工具', desc: '并排比较 2–4 个品牌的套餐、协议、客户端与售后资料。' },
  { slug: 'per-gb', name: '每 GB 流量成本计算器', desc: '按套餐价格和实际用量计算单位流量成本。' },
  { slug: 'cycle', name: '月付与年付成本比较工具', desc: '比较长周期与逐月支付的差额和回本月数。' },
  { slug: 'latency', name: '节点延迟数据分析工具', desc: '粘贴节点与延迟，按区间和超时情况汇总。' },
  { slug: 'median', name: '延迟均值及中位数计算工具', desc: '计算均值、中位数、极值与标准差。' },
  { slug: 'history', name: '历史网络表现查询工具', desc: '按品牌、地区、日期与时段筛选实测记录。' },
  { slug: 'price-history', name: '品牌价格变化查询工具', desc: '查询各版本价格快照；目前只有首个基准版本。' },
  { slug: 'clients', name: '客户端兼容性查询工具', desc: '按客户端类型与系统筛选品牌资料政策。' },
  { slug: 'fit', name: '套餐适用性评估工具', desc: '按月用量、预算和客户端需求筛选套餐。' },
  { slug: 'risk-check', name: '消费风险自查清单', desc: '付款前逐项确认，列出尚未核对的风险点。' },
  { slug: 'credibility', name: '测评报告可信度检查工具', desc: '对照要素清单判断一份测评能支持多强的结论。' },
] as const;
