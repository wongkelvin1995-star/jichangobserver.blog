import { getCollection } from 'astro:content';
import type { Airport, Benchmark, HistoryRecord } from '../types';
import records from '../data/history/records.json';
import conflictList from '../data/evidence/conflicts.json';

export async function getAirports(): Promise<Airport[]> {
  return (await getCollection('airports')).map((e) => e.data).sort((a, b) => a.order - b.order);
}

export const benchmarkDate = (b: Benchmark) => b.date ?? b.dateTo ?? '';
export const benchmarkDateText = (b: Benchmark) => (b.date ? b.date : b.dateFrom ? `${b.dateFrom} 至 ${b.dateTo} 之间` : '日期未注明');
export const benchmarkTimeText = (b: Benchmark) => (b.timeFrom ? `${b.timeFrom}–${b.timeTo}` : (b.time ?? '未注明'));
export const benchmarkStart = (b: Benchmark) => b.timeFrom ?? b.time ?? '';

export const KIND_LABEL: Record<Benchmark['kind'], string> = {
  'latency-broadband': '节点延迟记录',
  'brand-speedtest': '品牌方测速',
  'station-speed': '站长单次实测',
  'brand-connectivity': '连通性检测',
};

export async function getBenchmarks(): Promise<Benchmark[]> {
  return (await getCollection('benchmarks')).map((e) => e.data).sort((a, b) => benchmarkDate(b).localeCompare(benchmarkDate(a)) || a.id.localeCompare(b.id));
}

export const history = records as HistoryRecord[];
export const conflicts = conflictList as { id: string; brand: string | null; topic: string; detail: string; handling: string }[];

export async function getReviews() {
  return getCollection('reviews');
}
export async function getArticles() {
  return (await getCollection('articles', (e) => !e.data.draft)).sort((a, b) => a.data.number - b.data.number);
}
export async function getRisk() {
  return getCollection('risk', (e) => !e.data.draft);
}
export async function getReports() {
  return getCollection('reports', (e) => !e.data.draft);
}
export async function getObservations() {
  return getCollection('observations', (e) => !e.data.draft);
}
