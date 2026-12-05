import type { CollectionEntry } from 'astro:content';

export type Airport = CollectionEntry<'airports'>['data'];
export type Plan = Airport['plans'][number];
export type Benchmark = CollectionEntry<'benchmarks'>['data'];

export type EvidenceType = 'official' | 'station' | 'measured' | 'feedback' | 'editorial' | 'brand';

export interface HistoryRecord {
  id: string;
  date: string;
  precision: 'day' | 'month';
  brand: string;
  type: string;
  before: string | null;
  after: string;
  source: string;
  impact: string;
  status: '待核查' | '资料记录' | '已核查';
}
