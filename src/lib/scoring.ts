import rules from '../data/methodology/scoring-rules.json';
import type { Airport } from '../types';
import { periodicPlans, unitPrice } from './pricing';

export type DimensionKey = 'stability' | 'performance' | 'value' | 'resources' | 'compatibility' | 'service' | 'transparency';
export type Scores = Record<DimensionKey, number | null>;

const round = (n: number) => Math.round(n * 10) / 10;

/** 单价线性插值：≤0.07 元/GB 满分，≥0.25 元/GB 零分 */
export function unitScore(price: number, full: number): number {
  const ratio = Math.min(1, Math.max(0, (0.25 - price) / (0.25 - 0.07)));
  return full * ratio;
}

export function valueScore(a: Airport): number | null {
  const units = periodicPlans(a)
    .map((p) => ({ month: p.prices.month, unit: unitPrice(p) }))
    .filter((x): x is { month: number; unit: number } => x.month !== undefined && x.unit !== null)
    .sort((x, y) => x.month - y.month);
  const entry = units[0];
  if (!entry) return null;
  const best = Math.min(...units.map((u) => u.unit));
  return round(unitScore(entry.unit, 8) + unitScore(best, 7));
}

export function resourceScore(a: Airport): number {
  const n = a.network;
  let s = 0;
  if (n.nodeCount !== null) s += n.nodeCount >= 60 ? 4 : n.nodeCount >= 50 ? 3 : 2;
  const r = n.regions.length;
  if (r > 0) s += r >= 10 ? 4 : r >= 6 ? 3.5 : r >= 5 ? 3 : 2;
  if (n.lineTypes.length) s += 2;
  return round(s);
}

export function compatibilityScore(a: Airport): number {
  const p = a.network.protocols.length;
  let s = p >= 3 ? 4 : p === 2 ? 3 : p === 1 ? 2 : 0;
  s += ['Windows', 'macOS', 'Android', 'iOS'].filter((x) => a.clients.platforms.includes(x)).length;
  s += a.thirdParty === 'supported' ? 2 : a.thirdParty === 'apply' ? 1 : 0;
  return round(s);
}

export function refundCategory(text: string | null): 'path' | 'discretion' | 'none' | 'unstated' {
  if (!text) return 'unstated';
  if (/不支持退款/.test(text) && !/特殊商品/.test(text)) return 'none';
  if (/(可申请|支持|提供退款|需联系客服|工单申请|可通过工单)/.test(text)) return 'path';
  return 'discretion';
}

export function serviceScore(a: Airport): number {
  const s = a.support;
  let v = 0;
  if (s.channels) v += 3;
  if (s.hours) v += 2;
  v += { path: 3, discretion: 1.5, none: 1, unstated: 0 }[refundCategory(s.refund)];
  if (s.payment) v += 2;
  return round(v);
}

export function transparencyItems(a: Airport): { label: string; ok: boolean }[] {
  return [
    { label: '成立时间', ok: Boolean(a.founded) },
    { label: '各地区节点数', ok: a.network.regionCounts.length > 0 || a.network.lineTypes.some((l) => /x\d+节点/.test(l)) },
    { label: '线路类型', ok: a.network.lineTypes.length > 0 },
    { label: '协议', ok: a.network.protocols.length > 0 },
    { label: '套餐价格', ok: a.plans.length > 0 },
    { label: '流量重置规则', ok: a.trafficRules.some((r) => /(重置|刷新|结转|每月流量)/.test(r)) },
    { label: '设备数规则', ok: Boolean(a.clients.devices) },
    { label: '退款说明', ok: Boolean(a.support.refund) },
    { label: '试用说明', ok: Boolean(a.support.trial) },
    { label: '支付方式', ok: Boolean(a.support.payment) },
  ];
}

export function dimensionScores(a: Airport): Scores {
  return {
    // 当前样本未达到证据门槛（见 scoring-rules.json 的 gate），一律不打分
    stability: null,
    performance: null,
    value: valueScore(a),
    resources: resourceScore(a),
    compatibility: compatibilityScore(a),
    service: serviceScore(a),
    transparency: transparencyItems(a).filter((i) => i.ok).length,
  };
}

/** 仅当全部维度有值时返回综合分，否则返回 null */
export function compositeScore(scores: Partial<Record<DimensionKey, number | null>>): number | null {
  let total = 0;
  for (const d of rules.dimensions) {
    const v = scores[d.key as DimensionKey];
    if (v === null || v === undefined || Number.isNaN(v) || v < 0 || v > d.weight) return null;
    total += v;
  }
  return round(total);
}

export const dimensions = rules.dimensions;
