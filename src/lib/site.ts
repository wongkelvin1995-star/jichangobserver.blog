export const SITE = {
  name: '机场观察',
  nameEn: 'Airport Observatory',
  slogan: '持续观察 · 深度测评 · 理性选择',
  homeTitle: '机场观察 - 2027机场测评、品牌质量分析与长期观察',
  homeDescription:
    '机场观察专注于机场测评、品牌质量研究、网络性能实测、套餐合理性分析及长期服务观察，提供机场评测报告、品牌档案、真实测试记录与消费选购指南，帮助用户全面了解不同机场的实际服务表现。',
  author: '机场观察编辑部',
  dataDate: '2026-12-03',
};

export const NAV = [
  { href: '/reviews/', label: '机场测评' },
  { href: '/brands/', label: '品牌档案' },
  { href: '/status/', label: '连接观察' },
  { href: '/benchmarks/', label: '实测研究' },
  { href: '/rankings/', label: '榜单' },
  { href: '/observatory/', label: '长期观察' },
  { href: '/pricing-research/', label: '套餐研究' },
  { href: '/risk/', label: '消费风险' },
  { href: '/tools/', label: '工具' },
  { href: '/articles/', label: '文章' },
  { href: '/methodology/', label: '测评标准' },
];

export const FOOTER = [
  { title: '研究资料', links: [['/reviews/', '机场测评报告'], ['/brands/', '品牌研究档案'], ['/benchmarks/', '网络实测记录'], ['/reports/', '研究报告'], ['/observatory/', '观察中心'], ['/status/', '机场连接观察']] },
  { title: '专题研究', links: [['/network-quality/', '网络质量分析'], ['/pricing-research/', '套餐价格研究'], ['/service-quality/', '服务质量研究'], ['/clients/', '客户端研究'], ['/protocols/', '协议研究']] },
  { title: '分类测评', links: [['/reviews/stability/', '稳定性测评'], ['/reviews/value/', '性价比测评'], ['/reviews/budget/', '便宜机场测评'], ['/reviews/premium/', '高端机场测评'], ['/reviews/dedicated/', '专线机场测评'], ['/reviews/established/', '老牌机场测评'], ['/reviews/high-traffic/', '大流量机场测评']] },
  { title: '关于本站', links: [['/about/', '关于机场观察'], ['/methodology/', '测评标准'], ['/editorial-policy/', '编辑与商业合作'], ['/corrections/', '纠错与修订记录'], ['/faq/', '常见问题'], ['/contact/', '联系与纠错'], ['/privacy/', '隐私政策'], ['/terms/', '使用条款']] },
] as const;

export const EVIDENCE_LABEL = {
  official: '官方公开信息',
  station: '站长提供',
  measured: '实测数据',
  feedback: '公开用户反馈',
  editorial: '编辑分析',
  brand: '品牌方提供',
  computed: '本站计算',
} as const;

export const THIRD_PARTY_LABEL = {
  supported: '资料写明可导入',
  apply: '需向客服确认',
  discouraged: '官方不推荐',
  unsupported: '不支持',
} as const;

export const fmtDate = (d: Date) => d.toISOString().slice(0, 10);
