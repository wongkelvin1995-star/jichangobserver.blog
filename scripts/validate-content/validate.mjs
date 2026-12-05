// 内容与数据校验：任何错误都会使构建失败。
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const files = (d, ext) => readdirSync(join(root, d)).filter((f) => f.endsWith(ext));
const errors = [];
const warns = [];

const airports = files('src/data/airports', '.json').map((f) => json(`src/data/airports/${f}`));
const slugs = new Set(airports.map((a) => a.slug));
if (airports.length !== 20) errors.push(`品牌数量应为 20，实际 ${airports.length}`);
const orders = airports.map((a) => a.order).sort((a, b) => a - b);
if (orders.some((o, i) => o !== i + 1)) errors.push('品牌编辑顺序不连续');
for (const a of airports) {
  if (!a.source?.verifiedAt) errors.push(`${a.name} 缺少数据来源日期`);
  if (!/^https:\/\//.test(a.promoUrl ?? '')) errors.push(`${a.name} 推广链接无效`);
  for (const p of a.plans) if (Object.values(p.prices).some((v) => !(v > 0))) errors.push(`${a.name} ${p.name} 价格无效`);
}

for (const f of files('src/data/benchmarks', '.json')) {
  const b = json(`src/data/benchmarks/${f}`);
  if (!slugs.has(b.brand)) errors.push(`${f} 引用了不存在的品牌`);
  if (!b.tool || !b.source) errors.push(`${f} 缺少工具或提供方`);
  if (b.images) for (const i of Object.values(b.images)) if (!existsSync(join(root, 'public', i.src))) errors.push(`${f} 图片缺失 ${i.src}`);
  if (b.summary) {
    const sum = (k) => b.regions.reduce((n, r) => n + r[k], 0);
    if (sum('nodes') !== b.summary.nodes || sum('responded') !== b.summary.responded) errors.push(`${f} 节点数与地区合计不一致`);
    const avg = b.regions.reduce((n, r) => n + (r.avg ?? 0) * r.responded, 0) / b.summary.responded;
    if (Math.abs(avg - b.summary.avg) > 0.15) errors.push(`${f} 平均延迟与地区加权值不一致：${avg.toFixed(2)} vs ${b.summary.avg}`);
  }
}

// 品牌介绍
const intros = json('src/data/brand-intros.json');
const seenPara = new Set();
for (const a of airports) {
  const paras = intros[a.slug];
  if (!paras) { errors.push(`${a.name} 缺少品牌介绍`); continue; }
  const text = paras.join('').replace(/\]\([^)]*\)/g, '').replace(/\[/g, '');
  const han = (text.match(/[一-龥]/g) ?? []).length;
  if (paras.length < 2 || paras.length > 3 || han < 180 || han > 280) errors.push(`${a.name} 介绍应为 2–3 段、180–280 汉字（实际 ${paras.length} 段 ${han} 字）`);
  for (const p of paras) { if (seenPara.has(p)) errors.push(`${a.name} 介绍段落重复`); seenPara.add(p); }
  for (const m of text.matchAll(/高速|稳定|优质|专业|高性价比/g)) warns.push(`${a.name} 介绍含营销倾向词：${m[0]}`);
  for (const m of paras.join('').matchAll(/\]\(\/benchmarks\/([^/]+)\/\)/g)) {
    const file = `src/data/benchmarks/${m[1]}.json`;
    if (!existsSync(join(root, file)) || json(file).brand !== a.slug) errors.push(`${a.name} 介绍引用了不属于本品牌的测试记录：${m[1]}`);
  }
}

// 连接观察记录
const checkDir = 'src/data/status/checks';
for (const f of existsSync(join(root, checkDir)) ? files(checkDir, '.json') : []) {
  const d = json(`${checkDir}/${f}`);
  if (`${d.date}.json` !== f) errors.push(`${f} 日期与文件名不一致`);
  for (const r of d.runs) {
    if (!r.time.startsWith(d.date)) errors.push(`${f} 轮次时间不属于当日：${r.time}`);
    if (Date.parse(r.time) > Date.now() + 600000) errors.push(`${f} 含未来时间的记录`);
    for (const x of r.results) if (!slugs.has(x.brand)) errors.push(`${f} 未知品牌 ${x.brand}`);
  }
}

// 文章与文档
const titles = new Map();
const unique = (key, value, file) => {
  const k = `${key}:${value}`;
  if (titles.has(k)) errors.push(`${key} 重复：${file} 与 ${titles.get(k)}`);
  titles.set(k, file);
};
const field = (fm, name) => fm.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1].replace(/^["']|["']$/g, '').trim();
const counts = {};
for (const dir of ['articles', 'risk', 'reports', 'observations']) {
  const list = files(`src/content/${dir}`, '.md');
  counts[dir] = list.length;
  for (const f of list) {
    const text = read(`src/content/${dir}/${f}`);
    const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!m) { errors.push(`${dir}/${f} 缺少 frontmatter`); continue; }
    const [, fm, body] = m;
    unique('seoTitle', field(fm, 'seoTitle'), f);
    unique('description', field(fm, 'description'), f);
    if (/^# /m.test(body)) errors.push(`${dir}/${f} 正文包含 H1`);
    if (!/^sources:/m.test(fm)) errors.push(`${dir}/${f} 缺少 sources`);
    if (/�/.test(text)) errors.push(`${dir}/${f} 含乱码字符`);
    if (/(笔者|本人)(亲测|实测了|使用了)|我们亲测/.test(body)) errors.push(`${dir}/${f} 疑似虚构亲测表述`);
    const han = (body.match(/[一-龥]/g) ?? []).length;
    if (dir === 'articles') {
      if (han < 900) errors.push(`${dir}/${f} 汉字过少（${han}）`);
      else if (han < 1000) warns.push(`${dir}/${f} 汉字 ${han}`);
      if (!/^## .*研究结论/m.test(body) || !/^## .*研究局限/m.test(body)) errors.push(`${dir}/${f} 缺少研究结论或研究局限`);
      if (!/^\|.+\|/m.test(body)) errors.push(`${dir}/${f} 缺少表格`);
    }
  }
}
if (counts.articles !== 30) errors.push(`文章应为 30 篇，实际 ${counts.articles}`);
const faq = json('src/data/faq.json');
if (faq.length !== 40) errors.push(`FAQ 应为 40 条，实际 ${faq.length}`);
if (new Set(faq.map((f) => f.q)).size !== faq.length) errors.push('FAQ 问题重复');

const kw = json('src/data/keywords.json');
const all = kw.flatMap((g) => g.keywords);
if (all.length !== 200 || new Set(all).size !== 200) errors.push(`关键词应为 200 个不重复词，实际 ${all.length} / ${new Set(all).size}`);

for (const w of warns) console.warn('提示：' + w);
if (errors.length) {
  console.error(errors.map((e) => '错误：' + e).join('\n'));
  process.exit(1);
}
console.log(`内容校验通过：品牌 ${airports.length}，文章 ${counts.articles}，风险页 ${counts.risk}，FAQ ${faq.length}，关键词 ${all.length}`);
