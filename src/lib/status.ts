import type { DayFile } from './status-core';
import { OBSERVATION_START, todayCN } from './status-core';
import signalList from '../data/status/signals.json';

const checkFiles = import.meta.glob<DayFile>('../data/status/checks/*.json', { eager: true, import: 'default' });
export interface NodeRecord { brand: string; time: string; total: number; responded: number; medianMs: number | null; timeouts: string[] }
const nodeFiles = import.meta.glob<{ date: string; records: NodeRecord[] }>('../data/status/nodes/*.json', { eager: true, import: 'default' });

export const days: DayFile[] = Object.values(checkFiles).sort((a, b) => a.date.localeCompare(b.date));
export const nodeDays = Object.values(nodeFiles).sort((a, b) => a.date.localeCompare(b.date));
export const signals = signalList as { date: string; brand: string; type: string; detail: string; source: string; status: string }[];

/** 页面上的“今天”：构建日期（北京时间），且不早于观察起点 */
export const today = todayCN() > OBSERVATION_START ? todayCN() : OBSERVATION_START;
