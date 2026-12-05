export function mean(v: number[]): number | null {
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

export function median(v: number[]): number | null {
  if (!v.length) return null;
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

export function stdev(v: number[]): number | null {
  const m = mean(v);
  if (m === null || v.length < 2) return null;
  return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1));
}

export interface LatencyLine { name: string; ms: number | null }

/** 解析「节点名 延迟」文本；timeout / 超时 记为无读数 */
export function parseLatencyText(text: string): LatencyLine[] {
  const out: LatencyLine[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const to = line.match(/^(.*?)[\s,，:：]*(timeout|超时)$/i);
    if (to) {
      out.push({ name: to[1]!.trim() || `节点${out.length + 1}`, ms: null });
      continue;
    }
    const m = line.match(/^(.*?)[\s,，:：]*(\d+(?:\.\d+)?)\s*(?:ms|毫秒)?$/i);
    if (m) out.push({ name: m[1]!.trim() || `节点${out.length + 1}`, ms: Number(m[2]) });
  }
  return out;
}

export function parseNumbers(text: string): number[] {
  return text.split(/[\s,，;；]+/).map((x) => x.replace(/ms$/i, '')).filter((x) => /^\d+(\.\d+)?$/.test(x)).map(Number);
}

export const BUCKETS = [
  { label: '< 50 ms', max: 50 },
  { label: '50–99 ms', max: 100 },
  { label: '100–199 ms', max: 200 },
  { label: '≥ 200 ms', max: Infinity },
];
export function distribution(v: number[]) {
  let low = 0;
  return BUCKETS.map((b) => {
    const count = v.filter((x) => x >= low && x < b.max).length;
    low = b.max;
    return { label: b.label, count };
  });
}

/** 本站统计分组（北京时间），不代表所有运营商在该时段必然拥堵 */
export const TIME_SLOTS = [
  { from: 0, to: 6, label: '深夜观察' },
  { from: 6, to: 9, label: '清晨观察' },
  { from: 9, to: 12, label: '上午观察' },
  { from: 12, to: 14, label: '午间观察' },
  { from: 14, to: 18, label: '下午观察' },
  { from: 18, to: 20, label: '晚间观察' },
  { from: 20, to: 23, label: '晚高峰重点观察' },
  { from: 23, to: 24, label: '夜间观察' },
] as const;

export function timeSlot(hhmm: string): string {
  const h = Number(hhmm.slice(0, 2));
  return TIME_SLOTS.find((s) => h >= s.from && h < s.to)?.label ?? '未分组';
}
