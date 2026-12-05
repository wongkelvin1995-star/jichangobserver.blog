import { describe, it, expect } from 'vitest';
import { samples, cellState, strip, summarize, downStreak, currentStatus, stagePeriods, monthPeriods, periodState, addDays, todayCN, type DayFile } from '../src/lib/status-core';

const day = (date: string, ok: boolean[], valid = true): DayFile => ({
  date,
  environment: 't',
  runs: ok.map((o, i) => ({ time: `${date}T${String(9 + i).padStart(2, '0')}:00:00+08:00`, valid, control: [], results: [{ brand: 'x', host: 'x.test', ok: o, http: o ? 200 : null, ms: o ? 100 : null, error: o ? null : '连接超时' }] })),
});

describe('连接观察规则', () => {
  it('单元格：起点前与未来为尚未开始，无记录为缺测', () => {
    const list = samples([day('2026-12-04', [true]), day('2026-12-06', [true, false])], 'x');
    const t = '2026-12-06';
    expect(cellState(list, '2026-12-03', t)).toBe('none');
    expect(cellState(list, '2026-12-04', t)).toBe('ok');
    expect(cellState(list, '2026-12-05', t)).toBe('missing');
    expect(cellState(list, '2026-12-06', t)).toBe('issue');
    expect(cellState(list, '2026-12-07', t)).toBe('none');
    expect(strip(list, t)).toHaveLength(30);
  });
  it('无效轮次不计入任何品牌', () => expect(samples([day('2026-12-04', [false], false)], 'x')).toHaveLength(0));
  it('样本不足不计算正常率', () => {
    const few = summarize(samples([day('2026-12-04', [true, true])], 'x'), '2026-12-04', '2026-12-04');
    expect(few.rate).toBeNull();
    const enough = summarize(samples([day('2026-12-04', [true, true, true, true]), day('2026-12-05', [true, true, true, false])], 'x'), '2026-12-04', '2026-12-07');
    expect(enough.rate).toBe(87.5);
    expect(enough.missingPercent).toBe(50);
    expect(enough.issueDays).toBe(1);
  });
  it('连续三个记录日全部失败才标记待核实', () => {
    const two = samples([day('2026-12-04', [false]), day('2026-12-05', [false])], 'x');
    expect(currentStatus(two).level).toBe('issue');
    const three = samples([day('2026-12-04', [false]), day('2026-12-05', [false]), day('2026-12-07', [false])], 'x');
    expect(downStreak(three)).toBe(3);
    expect(currentStatus(three).level).toBe('watch');
    expect(currentStatus(three).label).not.toContain('跑路');
    expect(currentStatus([]).level).toBe('nodata');
  });
  it('阶段与月度周期日期', () => {
    expect(stagePeriods().map((p) => [p.from, p.to, p.publishFrom])).toEqual([
      ['2026-12-04', '2026-12-10', '2026-12-11'], ['2026-12-11', '2026-12-17', '2026-12-18'], ['2026-12-18', '2027-01-02', '2027-01-03'],
    ]);
    expect(monthPeriods('2027-01-05').map((p) => [p.id, p.from, p.to])).toEqual([['month-2026-12', '2026-12-04', '2026-12-31'], ['month-2027-01', '2027-01-01', '2027-01-31']]);
  });
  it('周期未结束或记录不足时不发布', () => {
    const p = stagePeriods()[0]!;
    const full = Array.from({ length: 7 }, (_, i) => day(addDays('2026-12-04', i), [true]));
    expect(periodState(p, full, '2026-12-10')).toBe('running');
    expect(periodState(p, full, '2026-12-11')).toBe('published');
    expect(periodState(p, full.slice(0, 3), '2026-12-11')).toBe('insufficient');
    expect(periodState(stagePeriods()[1]!, full, '2026-12-10')).toBe('upcoming');
  });
  it('北京日期换算', () => expect(todayCN(new Date('2026-12-04T16:30:00Z'))).toBe('2026-12-05'));
});
