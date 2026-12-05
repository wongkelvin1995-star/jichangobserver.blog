// 核对品牌卡片「官方网站入口」：链接来自本品牌资料、域名不重复，并读取目标站点根路径的页面标题（不带推广码）。
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const airports = readdirSync(join(root, 'src/data/airports')).map((f) => JSON.parse(readFileSync(join(root, 'src/data/airports', f), 'utf8'))).sort((a, b) => a.order - b.order);
const md = readdirSync(join(root, 'imports/airport-md')).map((f) => readFileSync(join(root, 'imports/airport-md', f), 'utf8')).join('\n');
const page = readFileSync(join(root, 'dist/brands/index.html'), 'utf8');

const rows = await Promise.all(airports.map(async (a) => {
  const url = a.officialSite ?? a.promoUrl;
  const inSource = md.includes(url);
  const onPage = page.includes(`href="${url.replace(/&/g, '&amp;')}"`);
  let http;
  let title = '';
  try {
    const res = await fetch(`${new URL(url).origin}/`, { signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'StatusCheck/1.0' } });
    http = res.status;
    title = ((await res.text()).match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
  } catch (e) { http = e.cause?.code ?? e.name; }
  const keys = [a.name.replace(/（.*）/, ''), a.nameEn, ...a.aliases].filter(Boolean).map((k) => k.toLowerCase().replace(/\s/g, ''));
  const match = keys.some((k) => title.toLowerCase().replace(/\s/g, '').includes(k));
  return { name: a.name, url, host: new URL(url).host, kind: a.officialSite ? '资料所列官网' : '推广链接', inSource, onPage, http, title, match };
}));
const hosts = rows.map((r) => r.host);
const dup = hosts.filter((h, i) => hosts.indexOf(h) !== i);
const md2 = `# 官方网站入口检查（${new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 16).replace('T', ' ')} 北京时间）\n\n| 品牌 | 类型 | 域名 | 与资料一致 | 页面已输出 | HTTP | 页面标题 | 标题含品牌名 |\n|---|---|---|---|---|---|---|---|\n${rows.map((r) => `| ${r.name} | ${r.kind} | ${r.host} | ${r.inSource ? '是' : '否'} | ${r.onPage ? '是' : '否'} | ${r.http} | ${r.title.replace(/\|/g, '｜') || '（无）'} | ${r.match ? '是' : '需人工确认'} |`).join('\n')}\n\n重复域名：${dup.join('、') || '无'}。标题匹配只是辅助判断，不能证明站点归属。多数推广域名是“线路检测”跳转页，标记为“需人工确认”的链接请在浏览器中点开核对最终进入的站点。\n`;
const manual = '\n## 人工核对\n\n2026-12-04 站长反馈：标记为“需人工确认”的 12 个推广链接（微风网络、飞猫云、无忧连接、Firefly、全球云、灵猫网络、闪跃、跨界云、唯兔云、U1S1、光速云、星岛梦）均能打开。反馈未单独说明跳转后的站点归属。\n';
writeFileSync(join(root, 'docs/OFFICIAL-LINK-CHECK.md'), md2 + manual);
for (const r of rows) console.log(`${r.inSource && r.onPage ? 'OK ' : 'ERR'} ${r.name} | ${r.host} | ${r.http} | ${r.title} | ${r.match ? '匹配' : '?'}`);
console.log(`重复域名：${dup.join(',') || '无'}`);
