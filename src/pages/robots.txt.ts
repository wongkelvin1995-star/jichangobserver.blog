import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  // 未配置正式域名时禁止抓取，避免预览站点被收录
  const body = import.meta.env.PUBLIC_HAS_SITE_URL
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
