import type { Airport } from '../types';
import { entryMonthly, lowestUnit, maxTraffic, maxMonthly, yuan, perGB } from './pricing';

export interface Category {
  slug: string;
  title: string;
  h1: string;
  description: string;
  rule: string;
  caveat: string;
  select: (a: Airport[]) => Airport[];
  metricLabel: string;
  metric: (a: Airport) => string;
}

const entryPrice = (a: Airport) => entryMonthly(a)?.prices.month ?? Infinity;
const establishedYear = (a: Airport) => Number(a.founded?.match(/\d{4}/)?.[0] ?? 9999);

export const CATEGORIES: Category[] = [
  {
    slug: 'stability',
    title: '机场稳定性测评：现有样本能说明什么 | 机场观察',
    h1: '机场稳定性测评',
    description: '汇总已有节点延迟记录中的响应数与超时节点，说明单次样本为何还不足以给出机场稳定性结论，以及稳定性评分的证据门槛。',
    rule: '列出有节点延迟记录的品牌。按编辑顺序排列，不按响应率排名。',
    caveat: '每个品牌目前只有一个时段的单次样本，且时段互不相同。响应率不等于长期在线率，稳定性维度暂不评分。',
    select: (a) => a.filter((x) => ['lingdong', 'twilight', 'flycat', 'invisible', 'laddercloud', 'flyv'].includes(x.slug)),
    metricLabel: '周期套餐入门价',
    metric: (a) => yuan(entryPrice(a)) + '/月',
  },
  {
    slug: 'value',
    title: '机场性价比测评：按每 GB 标价计算 | 机场观察',
    h1: '机场性价比测评',
    description: '按品牌资料中的周期套餐月付价与月流量计算每 GB 单价，比较 20 个机场品牌的标价性价比，并说明单价无法代表网络质量。',
    rule: '全部品牌按周期套餐月付最低每 GB 单价从低到高排列。',
    caveat: '单价只由标价与标称流量得出，未计优惠码，不反映速度、稳定性或服务质量。',
    select: (a) => [...a].sort((x, y) => (lowestUnit(x) ?? Infinity) - (lowestUnit(y) ?? Infinity)),
    metricLabel: '最低每 GB 单价',
    metric: (a) => perGB(lowestUnit(a)),
  },
  {
    slug: 'budget',
    title: '便宜机场测评：月付 20 元以内的套餐 | 机场观察',
    h1: '便宜机场测评',
    description: '筛选品牌资料中周期套餐入门月付不超过 20 元的机场，对比入门流量、年付小包与购买前需要核对的限制。',
    rule: '周期套餐最低月付 ≤ ¥20，按月付价从低到高排列。',
    caveat: '低价不代表质量低或高。限时开放套餐可能随时下架，以结算页为准。',
    select: (a) => a.filter((x) => entryPrice(x) <= 20).sort((x, y) => entryPrice(x) - entryPrice(y)),
    metricLabel: '入门月付',
    metric: (a) => { const p = entryMonthly(a); return p ? `${yuan(p.prices.month!)} / ${p.trafficGB} GB` : '—'; },
  },
  {
    slug: 'premium',
    title: '高端机场测评：高价档与独享定制方案 | 机场观察',
    h1: '高端机场测评',
    description: '整理提供独享定制线路或高价大流量档位的机场品牌，核对独享带宽、独立 IP 等资料声明与交付说明。',
    rule: '资料列有独享 / 定制方案，或周期套餐最高月付 ≥ ¥180。这里的“高端”仅指价格与方案层级。',
    caveat: '独享带宽与专属 IP 均为资料声明，本站尚无针对定制方案的实测。价格高不能推断网络质量好。',
    select: (a) => a.filter((x) => x.plans.some((p) => p.category === 'dedicated') || maxMonthly(x) >= 180),
    metricLabel: '独享 / 定制起价',
    metric: (a) => { const d = a.plans.filter((p) => p.category === 'dedicated').map((p) => p.prices.month ?? p.prices.once ?? 0); return d.length ? `${yuan(Math.min(...d))}/月` : `最高档 ${yuan(maxMonthly(a))}/月`; },
  },
  {
    slug: 'dedicated',
    title: '专线机场测评：IEPL 与 IPLC 线路资料 | 机场观察',
    h1: '专线机场测评',
    description: '整理品牌资料中声明 IEPL 或 IPLC 专线的机场及其适用套餐，说明节点名称与线路声明为何不能替代独立核验。',
    rule: '线路类型资料中出现 IEPL 或 IPLC。按编辑顺序排列。',
    caveat: '线路类型全部来自资料声明，本站没有做路由或线路层面的独立核验。节点名带 IEPL 字样不构成证据。',
    select: (a) => a.filter((x) => x.network.lineTypes.some((l) => /IEPL|IPLC/.test(l))),
    metricLabel: '资料声明线路',
    metric: (a) => a.network.lineTypes.join('；'),
  },
  {
    slug: 'established',
    title: '老牌机场测评：成立较早的品牌档案 | 机场观察',
    h1: '老牌机场测评',
    description: '按品牌资料写明的成立时间，整理 2024 年及以前成立的机场品牌，并列出评估长期运营所需但尚缺的证据。',
    rule: '资料写明成立时间在 2024 年及以前。未写明成立时间的品牌不纳入。',
    caveat: '成立时间为资料声明，未经工商或存档记录核验。运营时间长不能直接推出当前稳定。',
    select: (a) => a.filter((x) => establishedYear(x) <= 2024).sort((x, y) => establishedYear(x) - establishedYear(y)),
    metricLabel: '资料写明成立时间',
    metric: (a) => a.founded ?? '未写明',
  },
  {
    slug: 'high-traffic',
    title: '大流量机场测评：月流量 1000GB 以上 | 机场观察',
    h1: '大流量机场测评',
    description: '筛选周期套餐最高档月流量达到 1000 GB 的机场品牌，对比最高档流量、价格与每 GB 单价及倍率说明。',
    rule: '周期套餐最高月流量 ≥ 1000 GB，按流量从高到低排列。',
    caveat: '标称流量不代表能在可接受速度下用完；倍率规则以品牌当前说明为准。',
    select: (a) => a.filter((x) => maxTraffic(x) >= 1000).sort((x, y) => maxTraffic(y) - maxTraffic(x)),
    metricLabel: '周期套餐最高月流量',
    metric: (a) => `${maxTraffic(a)} GB`,
  },
];
