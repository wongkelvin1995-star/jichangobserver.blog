// 对 dist 做静态 SEO 与链接审计，输出 docs/SEO-AUDIT.md；有错误则以非零退出。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { walk, pageInfo } from './lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const dist = join(root, 'dist');
const files = walk(dist).filter((f) => f.endsWith('.html') && !relative(dist, f).startsWith('pagefind'));
const errors = [];
const warns = [];
const seen = { title: new Map(), description: new Map(), h1: new Map() };
let links = 0, images = 0, jsonld = 0;
const exists = (path) => {
  const clean = decodeURIComponent(path.split('#')[0].split('?')[0]);
  if (!clean) return true;
  const p = join(dist, clean);
  return clean.endsWith('/') ? existsSync(join(p, 'index.html')) : existsSync(p);
};
const ids = new Map();

for (const f of files) {
  const rel = relative(dist, f).replace(/\\/g, '/');
  const html = readFileSync(f, 'utf8');
  const p = pageInfo(html);
  if (!p.title) errors.push(`${rel} 缺少 Title`);
  if (!p.description) errors.push(`${rel} 缺少 Description`);
  else if (p.description.length < 40 || p.description.length > 180) warns.push(`${rel} Description 长度 ${p.description.length}`);
  if (p.title.length > 40) warns.push(`${rel} Title 长度 ${p.title.length}`);
  if (p.h1.length !== 1) errors.push(`${rel} H1 数量 ${p.h1.length}`);
  if (!/<html lang="zh-CN"/.test(html)) errors.push(`${rel} lang 缺失`);
  if (rel !== '404.html') {
    const expect = '/' + rel.replace(/index\.html$/, '');
    if (decodeURIComponent(p.path) !== expect) errors.push(`${rel} canonical 错误：${p.path}`);
    for (const k of ['title', 'description', 'h1']) {
      const v = k === 'h1' ? p.h1[0] : p[k];
      if (seen[k].has(v)) errors.push(`${k} 重复：${rel} 与 ${seen[k].get(v)}`);
      seen[k].set(v, rel);
    }
  }
  if (/�/.test(html)) errors.push(`${rel} 含乱码字符`);
  if (/\b(undefined|NaN|\[object Object\])\b/.test(html.replace(/<(script|style|astro-island)[\s\S]*?(<\/\1>|>)/g, ''))) errors.push(`${rel} 页面含 undefined / NaN`);
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    jsonld++;
    try { const j = JSON.parse(m[1]); if (/AggregateRating|"Review"/.test(m[1])) errors.push(`${rel} 含评价类结构化数据`); if (!j['@type']) errors.push(`${rel} JSON-LD 缺少类型`); } catch { errors.push(`${rel} JSON-LD 无法解析`); }
  }
  ids.set('/' + rel.replace(/index\.html$/, ''), new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    images++;
    if (!/\salt="/.test(m[0])) errors.push(`${rel} 图片缺少 alt`);
    if (!/\swidth=/.test(m[0]) || !/\sheight=/.test(m[0])) warns.push(`${rel} 图片缺少尺寸`);
  }
  for (const m of html.matchAll(/(?:href|src)="(\/[^"/][^"]*|\/)"/g)) {
    links++;
    if (!m[1].startsWith('/pagefind/') && !exists(m[1])) errors.push(`${rel} 无效链接 ${m[1]}`);
  }
  for (const m of html.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]*(aff|code=|\.club)[^"]*)"[^>]*>/g)) if (!/rel="[^"]*sponsored/.test(m[0])) errors.push(`${rel} 推广链接缺少 sponsored：${m[1]}`);
}
// 站内锚点
for (const f of files) {
  const rel = relative(dist, f).replace(/\\/g, '/');
  const self = '/' + rel.replace(/index\.html$/, '');
  for (const m of readFileSync(f, 'utf8').matchAll(/<a\b[^>]*href="([^"]*)#([^"]+)"/g)) {
    const target = m[1] || self;
    if (target.startsWith('/') && ids.has(target) && !ids.get(target).has(decodeURIComponent(m[2]))) errors.push(`${rel} 无效锚点 ${target}#${m[2]}`);
  }
}
if (!existsSync(join(dist, 'pagefind/pagefind-ui.js'))) errors.push('缺少 Pagefind 搜索索引');
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const l of locs) if (!exists(new URL(l).pathname)) errors.push(`sitemap 含无效地址 ${l}`);
const noindex = files.filter((f) => pageInfo(readFileSync(f, 'utf8')).noindex).length;
const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');

const unique = [...new Set(errors)];
const report = `# SEO 审计结果（自动生成）

运行时间：${new Date().toISOString()}
审计对象：本地构建产物 dist/。这不是线上检测，也不代表 Bing 收录或排名。

| 项目 | 结果 |
|---|---|
| HTML 页面 | ${files.length} |
| 检查的站内链接与资源引用 | ${links} |
| 图片 | ${images} |
| JSON-LD 块 | ${jsonld} |
| noindex 页面 | ${noindex} |
| sitemap URL | ${locs.length} |
| robots.txt | ${robots.includes('Disallow: /\n') ? '禁止抓取（未配置 SITE_URL）' : '允许抓取'} |
| 错误 | ${unique.length} |
| 提示 | ${warns.length} |

## 错误
${unique.length ? unique.map((e) => `- ${e}`).join('\n') : '无'}

## 提示
${warns.length ? warns.map((e) => `- ${e}`).join('\n') : '无'}
`;
writeFileSync(join(root, 'docs/SEO-AUDIT.md'), report);
console.log(`页面 ${files.length}，链接 ${links}，错误 ${unique.length}，提示 ${warns.length}`);
if (unique.length) { console.error(unique.slice(0, 40).join('\n')); process.exit(1); }
