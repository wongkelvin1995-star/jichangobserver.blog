// 连接观察的判定规则（纯函数）。所有结论只来自已写入的检测记录；没有记录就是“缺测”或“尚未开始”。
export const OBSERVATION_START = '2026-12-04';
/** 累计有效检测少于该次数时不计算正常率 */
export const MIN_CHECKS_FOR_RATE = 7;
/** 连续多少个记录日全部无法访问时，提示需要人工核实 */
export const ATTENTION_DAYS = 3;
export const STALE_HOURS = 36;

export interface CheckResult { brand: string; host: string; ok: boolean; http: number | null; ms: number | null; error: string | null }
export interface CheckRun { time: string; valid: boolean; note?: string; control: { url: string; ok: boolean }[]; results: CheckResult[] }
export interface DayFile { date: string; environment: string; runs: CheckRun[] }

export type CellState = 'ok' | 'issue' | 'missing' | 'none';
export const CELL_LABEL: Record<CellState, string> = { ok: '未见异常', issue: '出现过异常', missing: '记录不全或未测到', none: '尚未开始' };

export const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
export const diffDays = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
export const range = (from: string, to: string) => (to < from ? [] : Array.from({ length: diffDays(from, to) + 1 }, (_, i) => addDays(from, i)));
export const todayCN = (now = new Date()) => new Date(now.getTime() + 8 * 3600000).toISOString().slice(0, 10);

export interface Sample extends CheckResult { time: string; date: string }

export function samples(days: DayFile[], brand: string, from = '0000', to = '9999'): Sample[] {
  return days
    .filter((d) => d.date >= from && d.date <= to)
    .flatMap((d) => d.runs.filter((r) => r.valid).flatMap((r) => r.results.filter((x) => x.brand === brand).map((x) => ({ ...x, time: r.time, date: d.date }))))
    .sort((a, b) => a.time.localeCompare(b.time));
}

export function cellState(list: Sample[], date: string, today: string, start = OBSERVATION_START): CellState {
  if (date < start || date > today) return 'none';
  const day = list.filter((s) => s.date === date);
  if (!day.length) return 'missing';
  return day.every((s) => s.ok) ? 'ok' : 'issue';
}

export function strip(list: Sample[], today: string, length = 30, start = OBSERVATION_START) {
  return range(addDays(today, -(length - 1)), today).map((date) => {
    const day = list.filter((s) => s.date === date);
    return { date, state: cellState(list, date, today, start), checks: day.length, failed: day.filter((s) => !s.ok).length };
  });
}

export function summarize(list: Sample[], from: string, to: string) {
  const inRange = list.filter((s) => s.date >= from && s.date <= to);
  const ok = inRange.filter((s) => s.ok);
  const days = range(from, to);
  const recorded = new Set(inRange.map((s) => s.date));
  const times = ok.map((s) => s.ms).filter((x): x is number => x !== null).sort((a, b) => a - b);
  return {
    checks: inRange.length,
    okChecks: ok.length,
    failedChecks: inRange.length - ok.length,
    rate: inRange.length >= MIN_CHECKS_FOR_RATE ? Math.round((ok.length / inRange.length) * 1000) / 10 : null,
    totalDays: days.length,
    recordedDays: recorded.size,
    issueDays: new Set(inRange.filter((s) => !s.ok).map((s) => s.date)).size,
    missingPercent: days.length ? Math.round(((days.length - recorded.size) / days.length) * 1000) / 10 : 0,
    medianMs: times.length ? times[Math.floor((times.length - 1) / 2)]! : null,
  };
}

/** 从最近记录日往前数“当天全部检测均无法访问”的连续记录日数 */
export function downStreak(list: Sample[]) {
  const dates = [...new Set(list.map((s) => s.date))].sort().reverse();
  let n = 0;
  for (const d of dates) {
    if (list.filter((s) => s.date === d).every((s) => !s.ok)) n++;
    else break;
  }
  return n;
}

export type Level = 'nodata' | 'ok' | 'issue' | 'watch';
export function currentStatus(list: Sample[]): { level: Level; label: string; last: Sample | null } {
  const last = list.at(-1) ?? null;
  if (!last) return { level: 'nodata', label: '暂无检测记录', last };
  const streak = downStreak(list);
  if (streak >= ATTENTION_DAYS) return { level: 'watch', label: `连续 ${streak} 个记录日无法访问，待核实`, last };
  return last.ok ? { level: 'ok', label: '官网入口可访问', last } : { level: 'issue', label: '最近一次访问异常', last };
}

export interface Period { id: string; kind: '阶段观察' | '月度观察'; title: string; from: string; to: string; publishFrom: string }

export function stagePeriods(start = OBSERVATION_START): Period[] {
  return ([['day-01-07', 1, 7], ['day-08-14', 8, 14], ['day-15-30', 15, 30]] as const).map(([id, a, b]) => ({
    id, kind: '阶段观察', title: `第 ${a}–${b} 天机场连接观察`, from: addDays(start, a - 1), to: addDays(start, b - 1), publishFrom: addDays(start, b),
  }));
}

export function monthPeriods(today: string, start = OBSERVATION_START): Period[] {
  const out: Period[] = [];
  let [y, m] = [Number(start.slice(0, 4)), Number(start.slice(5, 7))];
  const limit = today.slice(0, 7);
  while (`${y}-${String(m).padStart(2, '0')}` <= limit) {
    const key = `${y}-${String(m).padStart(2, '0')}`;
    const end = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
    const from = `${key}-01` < start ? start : `${key}-01`;
    out.push({ id: `month-${key}`, kind: '月度观察', title: `${y} 年 ${m} 月机场连接观察月报`, from, to: end, publishFrom: addDays(end, 1) });
    m++;
    if (m > 12) { m = 1; y++; }
  }
  return out;
}

/** 周期结束且至少一半日期有记录才发布，否则标记为记录不足 */
export function periodState(p: Period, days: DayFile[], today: string): 'upcoming' | 'running' | 'published' | 'insufficient' {
  if (today < p.from) return 'upcoming';
  if (today < p.publishFrom) return 'running';
  const recorded = days.filter((d) => d.date >= p.from && d.date <= p.to && d.runs.some((r) => r.valid)).length;
  return recorded * 2 >= range(p.from, p.to).length ? 'published' : 'insufficient';
}
