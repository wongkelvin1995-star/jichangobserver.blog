// IndexNow 提交：默认仅预览。只提交显式给出的新增 / 更新 / 删除 URL。
// 用法：npm run indexnow -- /reviews/lingdong/ /brands/lingdong/ [--submit]
import { loadEnv } from 'vite';

const env = loadEnv('production', process.cwd(), '');
const site = (env.SITE_URL || '').trim().replace(/\/+$/, '');
const key = env.INDEXNOW_KEY || '';
const args = process.argv.slice(2);
const paths = args.filter((a) => a.startsWith('/'));
if (!site || !/^https:\/\//.test(site) || /localhost|\.pages\.dev|127\.0\.0\.1/.test(site)) {
  console.error('拒绝执行：SITE_URL 未设置为正式 https 域名（预览域名不得提交）。');
  process.exit(1);
}
if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) { console.error('拒绝执行：INDEXNOW_KEY 未设置或格式错误。'); process.exit(1); }
if (!paths.length) { console.error('请列出要通知的路径，例如 /reviews/lingdong/'); process.exit(1); }
const payload = { host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList: paths.map((p) => site + p) };
if (!args.includes('--submit')) {
  console.log('预览模式（加 --submit 才会发送）：\n' + JSON.stringify(payload, null, 2));
} else {
  const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(payload) });
  console.log(`IndexNow 响应：${res.status} ${res.statusText}`);
  process.exit(res.ok ? 0 : 1);
}
