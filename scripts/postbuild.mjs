// 构建后处理：按实际输出生成 sitemap.xml（仅可索引且 canonical 自指的页面），并写入站长验证文件。
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const env = loadEnv('production', root, '');
const siteUrl = (env.SITE_URL || '').trim().replace(/\/+$/, '');

export function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const urls = [];
for (const file of walk(dist).filter((f) => f.endsWith('index.html') && !relative(dist, f).startsWith('pagefind'))) {
  const html = readFileSync(file, 'utf8');
  if (/<meta name="robots" content="noindex/.test(html)) continue;
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const modified = html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/)?.[1];
  if (canonical) urls.push({ loc: canonical, modified });
}
urls.sort((a, b) => a.loc.localeCompare(b.loc));
// 未配置正式域名时全部页面为 noindex，sitemap 保持为空
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
  .map((u) => `  <url><loc>${u.loc.replace(/&/g, '&amp;')}</loc>${u.modified ? `<lastmod>${u.modified}</lastmod>` : ''}</url>`)
  .join('\n')}\n</urlset>\n`;
writeFileSync(join(dist, 'sitemap.xml'), xml);

if (env.BING_SITE_VERIFICATION) writeFileSync(join(dist, 'BingSiteAuth.xml'), `<?xml version="1.0"?>\n<users>\n  <user>${env.BING_SITE_VERIFICATION}</user>\n</users>\n`);
if (env.INDEXNOW_KEY) writeFileSync(join(dist, `${env.INDEXNOW_KEY}.txt`), env.INDEXNOW_KEY);
console.log(`sitemap.xml: ${urls.length} 个 URL${siteUrl ? '' : '（未设置 SITE_URL，全站 noindex）'}`);
