import { getArticles, getRisk, getReports, getObservations } from './data';

/** 站内路径 → 链接文字，用于「延伸阅读」 */
export async function linkTitles(): Promise<Record<string, string>> {
  const map: Record<string, string> = {
    '/methodology/': '机场测评标准与评分规则', '/reviews/': '机场测评报告目录', '/brands/': '机场品牌研究档案', '/benchmarks/': '网络测试研究中心',
    '/network-quality/': '网络质量分析', '/pricing-research/': '套餐价格研究', '/service-quality/': '服务质量研究', '/risk/': '机场消费风险研究中心',
    '/clients/': '客户端研究中心', '/clients/clash/': 'Clash 机场测评', '/clients/v2rayn/': 'v2rayN 机场测评', '/clients/shadowrocket/': '小火箭机场测评',
    '/protocols/': '网络协议研究', '/tools/': '机场观察工具中心', '/faq/': '机场测评常见问题', '/editorial-policy/': '编辑及商业合作说明',
    '/corrections/': '数据纠错与修订记录', '/observatory/': '机场长期观察中心', '/rankings/measured/': '实测记录对照表', '/rankings/cost/': '套餐成本比较榜', '/rankings/quality/': '综合质量测评榜',
  };
  for (const e of await getArticles()) map[`/articles/${e.id}/`] = e.data.title;
  for (const e of await getRisk()) map[`/risk/${e.id}/`] = e.data.title;
  for (const e of await getReports()) map[`/reports/${e.id}/`] = e.data.title;
  for (const e of await getObservations()) map[`/observatory/${e.id}/`] = e.data.title;
  return map;
}
