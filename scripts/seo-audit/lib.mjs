import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const strip = (s) => decode(s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());

// 搜索页、404 与记录过少的实测页即使配置域名也保持 noindex
const ALWAYS_NOINDEX = /\/(search|benchmarks\/lingdong-connectivity-20261130|benchmarks\/lingdong-evening-20261028|status\/daily\/\d{4}-\d{2}-\d{2})\/$/;

export function pageInfo(html) {
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? '';
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '');
  const h1 = [...body.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => strip(m[1]));
  const path = canonical ? new URL(canonical).pathname : '';
  return { title, description, canonical, path, h1, noindex: /<meta name="robots" content="noindex/.test(html), noindexAlways: ALWAYS_NOINDEX.test(path) };
}
