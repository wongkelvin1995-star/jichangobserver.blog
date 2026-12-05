// 从构建产物读取每个目标 URL 的实际 Title / Description / H1，生成 docs/SEO-KEYWORD-MAP.md 与 docs/URL-MAP.md
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { walk, pageInfo } from './lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const dist = join(root, 'dist');
const groups = JSON.parse(readFileSync(join(root, 'src/data/keywords.json'), 'utf8'));
let md = '# SEO 关键词地图\n\n关键词等级是内容开发优先级，**不是经过核实的搜索量数据**。200 个词按搜索意图归并到现有页面，不一词一页。Title / Description / H1 取自实际构建产物。\n';
groups.forEach((g, i) => {
  const file = join(dist, g.url, 'index.html');
  if (!existsSync(file)) throw new Error(`关键词组指向不存在的页面：${g.url}`);
  const p = pageInfo(readFileSync(file, 'utf8'));
  md += `\n## ${String(i + 1).padStart(2, '0')} · ${g.tier} · ${g.url}\n\n- 关键词（${g.keywords.length}）：${g.keywords.join('、')}\n- 搜索意图：${g.intent}\n- 主要 URL：${g.url}\n- 页面 Title：${p.title}\n- Meta Description：${p.description}\n- H1：${p.h1.join(' / ')}\n- 内容定位：${g.positioning}\n- 内部链接策略：${g.links}\n- 潜在关键词冲突：${g.conflict}\n`;
});
writeFileSync(join(root, 'docs/SEO-KEYWORD-MAP.md'), md);

const pages = walk(dist)
  .filter((f) => f.endsWith('index.html') && !relative(dist, f).startsWith('pagefind'))
  .map((f) => ({ url: '/' + relative(dist, dirname(f)).replace(/\\/g, '/') + (dirname(f) === dist ? '' : '/'), ...pageInfo(readFileSync(f, 'utf8')) }))
  .sort((a, b) => a.url.localeCompare(b.url));
writeFileSync(join(root, 'docs/URL-MAP.md'), `# URL 地图\n\n共 ${pages.length} 个页面（另有 404.html、robots.txt、sitemap.xml）。\n\n| URL | H1 | Title | 索引策略 |\n|---|---|---|---|\n${pages.map((p) => `| ${p.url} | ${p.h1[0] ?? ''} | ${p.title.replace(/\|/g, '｜')} | ${p.noindexAlways ? 'noindex' : '可索引（需 SITE_URL）'} |`).join('\n')}\n`);
console.log(`已生成关键词地图（${groups.length} 组）与 URL 地图（${pages.length} 页）`);
