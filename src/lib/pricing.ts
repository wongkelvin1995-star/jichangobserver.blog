import type { Airport, Plan } from '../types';

export const CATEGORY_LABEL: Record<Plan['category'], string> = {
  periodic: '周期套餐',
  'yearly-mini': '年付小包',
  'traffic-pack': '不限时流量包',
  dedicated: '独享 / 定制',
};
export const PRICE_LABEL: Record<string, string> = { month: '月付', quarter: '季付', half: '半年付', year: '年付', two: '两年付', three: '三年付', once: '一次性' };
export const CYCLE_MONTHS: Record<string, number> = { month: 1, quarter: 3, half: 6, year: 12, two: 24, three: 36 };

export const periodicPlans = (a: Airport) => a.plans.filter((p) => p.category === 'periodic');

/** 每 GB 单价：周期套餐按月付 ÷ 月流量；年付小包按年付 ÷ 12 个月流量；流量包按一次性价格 ÷ 总流量 */
export function unitPrice(p: Plan): number | null {
  if (!p.trafficGB) return null;
  if (p.trafficPeriod === 'total') return p.prices.once ? p.prices.once / p.trafficGB : null;
  if (p.prices.month !== undefined) return p.prices.month / p.trafficGB;
  if (p.prices.year !== undefined) return p.prices.year / (p.trafficGB * 12);
  return null;
}

export function entryMonthly(a: Airport): Plan | null {
  const list = periodicPlans(a).filter((p) => p.prices.month !== undefined);
  return list.sort((x, y) => (x.prices.month ?? 0) - (y.prices.month ?? 0))[0] ?? null;
}

export function lowestUnit(a: Airport, category: Plan['category'] = 'periodic'): number | null {
  const v = a.plans.filter((p) => p.category === category).map(unitPrice).filter((x): x is number => x !== null);
  return v.length ? Math.min(...v) : null;
}

export const maxTraffic = (a: Airport) => Math.max(0, ...periodicPlans(a).map((p) => p.trafficGB ?? 0));
export const maxMonthly = (a: Airport) => Math.max(0, ...periodicPlans(a).map((p) => p.prices.month ?? 0));

export const yuan = (n: number) => `¥${Number(n.toFixed(2))}`;
export const perGB = (n: number | null) => (n === null ? '—' : `¥${n.toFixed(3)}`);

/** 月付连续支付与长周期一次支付的差额 */
export function cycleSaving(monthly: number, cyclePrice: number, months: number) {
  const byMonth = monthly * months;
  const saving = byMonth - cyclePrice;
  return { byMonth, saving, percent: byMonth > 0 ? (saving / byMonth) * 100 : 0, perMonth: cyclePrice / months };
}
