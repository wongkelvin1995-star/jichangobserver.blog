import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const nullable = z.string().nullable();

const airports = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/data/airports' }),
  schema: z.object({
    id: z.string(),
    order: z.number().int().positive(),
    slug: z.string(),
    name: z.string(),
    nameEn: nullable,
    founded: nullable,
    promoUrl: z.url().nullable(),
    officialSite: z.url().nullable(),
    aliases: z.array(z.string()),
    positioning: nullable,
    highlights: z.array(z.string()),
    audiences: z.array(z.string()),
    network: z.object({
      regions: z.array(z.string()),
      nodeCount: z.number().nullable(),
      nodeCountApprox: z.boolean(),
      nodeText: nullable,
      regionCounts: z.array(z.object({ region: z.string(), count: z.number() })),
      regionCountNote: nullable,
      lineTypes: z.array(z.string()),
      protocols: z.array(z.string()),
      protocolText: nullable,
      multiplier: nullable,
    }),
    plans: z.array(
      z.object({
        category: z.enum(['periodic', 'yearly-mini', 'traffic-pack', 'dedicated']),
        name: z.string(),
        trafficGB: z.number().nullable(),
        trafficPeriod: z.enum(['month', 'total', 'custom']),
        prices: z.record(z.string(), z.number()),
        note: nullable,
        raw: z.string(),
      }),
    ),
    longTermNotes: z.array(z.string()),
    trafficRules: z.array(z.string()),
    clients: z.object({
      devices: nullable,
      platforms: z.array(z.string()),
      platformText: nullable,
      usage: nullable,
      subscription: nullable,
      thirdPartyText: nullable,
      note: nullable,
      download: nullable,
      other: nullable,
    }),
    thirdParty: z.enum(['supported', 'apply', 'discouraged', 'unsupported']),
    media: z.object({ streaming: z.array(z.string()), ai: z.array(z.string()), crossBorder: nullable, ipNote: nullable, checks: z.array(z.string()) }),
    coupon: z.object({ code: z.string(), discount: nullable, applies: nullable, excludes: nullable, limit: nullable }).nullable(),
    support: z.object({ channels: nullable, hours: nullable, refund: nullable, trial: nullable, payment: nullable, antiFraud: nullable }),
    source: z.object({ type: z.literal('station'), label: z.string(), file: z.string(), verifiedAt: z.string() }),
  }),
});

const benchmarks = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/data/benchmarks' }),
  schema: z.object({
    id: z.string(),
    brand: z.string(),
    title: z.string(),
    kind: z.enum(['latency-broadband', 'brand-speedtest', 'station-speed', 'brand-connectivity']),
    source: z.enum(['station', 'brand']),
    tool: z.string(),
    location: z.string().nullable(),
    protocol: z.string().nullable().optional(),
    device: z.string().nullable().optional(),
    date: z.string().nullable(),
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
    time: z.string().optional(),
    timeFrom: z.string().optional(),
    timeTo: z.string().optional(),
    node: z.string().optional(),
    totalNodes: z.number().nullable().optional(),
    summary: z.object({ nodes: z.number(), responded: z.number(), timeout: z.number(), avg: z.number(), min: z.number(), max: z.number() }).optional(),
    regions: z.array(
      z.object({
        region: z.string(),
        nodes: z.number(),
        responded: z.number().optional(),
        avg: z.number().nullable().optional(),
        min: z.number().nullable().optional(),
        max: z.number().nullable().optional(),
        speedMBps: z.number().optional(),
        speedMbps: z.number().optional(),
        tlsMs: z.number().optional(),
      }),
    ),
    nodes: z.array(z.object({ name: z.string(), region: z.string(), ms: z.number() })).optional(),
    timeouts: z.array(z.string()).optional(),
    anomalies: z.string().nullable().optional(),
    auxiliary: z.string().nullable().optional(),
    metrics: z.array(z.tuple([z.string(), z.string()])).optional(),
    notes: z.array(z.string()),
    images: z
      .object({
        full: z.object({ src: z.string(), width: z.number(), height: z.number() }),
        small: z.object({ src: z.string(), width: z.number(), height: z.number() }),
      })
      .optional(),
  }),
});

const doc = z.object({
  title: z.string(),
  seoTitle: z.string(),
  description: z.string().min(40).max(200),
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  author: z.string().default('机场观察编辑部'),
  sources: z.array(z.string()).min(1),
  related: z.array(z.string()).default([]),
  faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  draft: z.boolean().default(false),
});

const articles = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/articles' }),
  schema: doc.extend({ number: z.number(), category: z.enum(['测评方法', '网络性能', '套餐与价格', '客户端与协议', '服务与风险', '长期观察']) }),
});
const risk = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/risk' }), schema: doc });
const reports = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/reports' }),
  schema: doc.extend({ type: z.enum(['专项研究', '月度观察', '季度观察', '年度观察']), period: z.string(), version: z.string() }),
});
const observations = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/observations' }), schema: doc });
const reviews = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/reviews' }),
  schema: z.object({
    brand: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
    summary: z.string(),
    stability: z.string(),
    speed: z.string(),
    pros: z.array(z.string()).min(2),
    limits: z.array(z.string()).min(2),
    suitable: z.array(z.string()),
    unsuitable: z.array(z.string()),
    conclusion: z.string(),
    faq: z.array(z.object({ q: z.string(), a: z.string() })),
    revisions: z.array(z.object({ date: z.coerce.date(), note: z.string() })),
  }),
});
const protocols = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/protocols' }),
  schema: z.object({ title: z.string(), order: z.number() }),
});

export const collections = { airports, benchmarks, articles, risk, reports, observations, reviews, protocols };
