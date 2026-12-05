import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parsePlanLine } from '../scripts/import-airports/parse.mjs';
import { mean, median, stdev, parseLatencyText, distribution, timeSlot, parseNumbers } from '../src/lib/stats';
import { unitPrice, cycleSaving } from '../src/lib/pricing';
import { compositeScore, dimensionScores, refundCategory, unitScore, dimensions } from '../src/lib/scoring';
import type { Airport, Benchmark } from '../src/types';

const load = <T>(dir: string): T[] => readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')) as T);
const airports = load<Airport>('src/data/airports');
const bench = load<Benchmark>('src/data/benchmarks');
const by = (s: string) => airports.find((a) => a.slug === s)!;

describe('资料解析', () => {
  it('解析多周期套餐行', () => {
    const p = parsePlanLine('拂风：100 GB/月，月付 ¥20｜季付 ¥57｜半年付 ¥108｜年付 ¥204｜两年付 ¥384｜三年付 ¥540', 'periodic')!;
    expect(p.trafficGB).toBe(100);
    expect(p.prices).toEqual({ month: 20, quarter: 57, half: 108, year: 204, two: 384, three: 540 });
  });
  it('解析年付小包、流量包与 TB', () => {
    expect(parsePlanLine('穿云：70 GB/月，¥99/年（每 30 天刷新）', 'yearly-mini')!.prices).toEqual({ year: 99 });
    expect(parsePlanLine('闲云：150 GB，¥199', 'traffic-pack')!.prices).toEqual({ once: 199 });
    expect(parsePlanLine('商业方案：1.8 TB/月，¥190/月', 'periodic')!.trafficGB).toBe(1800);
  });
  it('抽查关键价格与原资料一致', () => {
    expect(by('lingdong').plans.find((p) => p.name.startsWith('穿云'))!.prices.year).toBe(99);
    expect(by('dalaoyun').plans.find((p) => p.name === '初云·福利版')!.prices.month).toBe(19.99);
    expect(by('onlyrabbit').plans.find((p) => p.name === '普通版')!.prices.year).toBe(191.9);
    expect(by('kuajie').plans.find((p) => p.name.startsWith('无界'))!.trafficGB).toBe(1800);
  });
});

describe('统计与计算器', () => {
  it('均值、中位数、标准差', () => {
    expect(mean([1, 2, 3, 6])).toBe(3);
    expect(median([5, 1, 9])).toBe(5);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(stdev([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.138, 3);
    expect(mean([])).toBeNull();
  });
  it('解析延迟文本与超时', () => {
    expect(parseLatencyText('香港01 26ms\n日本04 timeout\n无效行')).toEqual([{ name: '香港01', ms: 26 }, { name: '日本04', ms: null }]);
    expect(parseNumbers('10, 20 30ms x')).toEqual([10, 20, 30]);
  });
  it('区间分布与时段分组', () => {
    expect(distribution([10, 50, 99, 100, 250]).map((d) => d.count)).toEqual([1, 2, 1, 1]);
    expect(timeSlot('20:00')).toBe('晚高峰重点观察');
    expect(timeSlot('05:59')).toBe('深夜观察');
    expect(timeSlot('23:10')).toBe('夜间观察');
  });
  it('单价与长周期节省', () => {
    expect(unitPrice(by('lingdong').plans[0]!)).toBeCloseTo(0.2);
    expect(cycleSaving(20, 204, 12)).toMatchObject({ byMonth: 240, saving: 36, perMonth: 17 });
  });
});

describe('评分规则', () => {
  it('权重合计 100', () => expect(dimensions.reduce((n, d) => n + d.weight, 0)).toBe(100));
  it('缺任一维度不发布综合分', () => {
    for (const a of airports) {
      const s = dimensionScores(a);
      expect(s.stability).toBeNull();
      expect(compositeScore(s)).toBeNull();
      for (const d of dimensions) { const v = s[d.key as keyof typeof s]; if (v !== null) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(d.weight); } }
    }
  });
  it('完整且合法的输入才求和', () => {
    const full = { stability: 25, performance: 20, value: 15, resources: 10, compatibility: 10, service: 10, transparency: 10 };
    expect(compositeScore(full)).toBe(100);
    expect(compositeScore({ ...full, value: 16 })).toBeNull();
  });
  it('单价插值与退款分类', () => {
    expect(unitScore(0.07, 8)).toBe(8);
    expect(unitScore(0.3, 8)).toBe(0);
    expect(refundCategory('不支持退款')).toBe('none');
    expect(refundCategory(null)).toBe('unstated');
    expect(refundCategory('以客服答复为准')).toBe('discretion');
    expect(refundCategory('需联系客服申请退款')).toBe('path');
  });
});

describe('实测记录一致性', () => {
  it('灵动云逐节点读数与图中汇总一致', () => {
    const b = bench.find((x) => x.id === 'lingdong-latency-2000')!;
    const v = b.nodes!.map((n) => n.ms);
    expect(v).toHaveLength(60);
    expect(Number(mean(v)!.toFixed(1))).toBe(b.summary!.avg);
    expect(Math.min(...v)).toBe(b.summary!.min);
    expect(Math.max(...v)).toBe(b.summary!.max);
    for (const r of b.regions) expect(Number(mean(b.nodes!.filter((n) => n.region === r.region).map((n) => n.ms))!.toFixed(1))).toBe(r.avg);
  });
  it('超时节点数量与汇总一致', () => {
    for (const b of bench.filter((x) => x.summary)) expect(b.timeouts!.length).toBe(b.summary!.timeout);
  });
});
