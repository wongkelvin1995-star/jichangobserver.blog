// 机场官网入口可访问性检测。只请求站点根路径（不带推广码），不使用任何账号或订阅链接。
// 结果追加到 src/data/status/checks/<北京日期>.json。对照站点全部失败时整轮记为无效（缺测），不计为机场故障。
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = join(root, 'src/data/status/checks');
const CONTROLS = ['https://www.baidu.com/', 'https://www.qq.com/'];
const TIMEOUT = 15000;
const ENVIRONMENT = process.env.PROBE_ENVIRONMENT || '站长本机网络（中国时区，运营商未注明，单一观测点）';
const dry = process.argv.includes('--dry');

const reason = (e) => {
  const code = e?.cause?.code ?? e?.code ?? e?.name ?? '';
  if (e?.name === 'TimeoutError' || /TIMEOUT/i.test(code)) return '连接超时';
  if (/ENOTFOUND|EAI_AGAIN/.test(code)) return '域名解析失败';
  if (/CERT|TLS|SSL/i.test(code)) return `证书或 TLS 错误（${code}）`;
  if (/ECONNREFUSED/.test(code)) return '连接被拒绝';
  if (/ECONNRESET|UND_ERR_SOCKET/.test(code)) return '连接被重置';
  return `请求失败（${code || '未知'}）`;
};

async function once(url) {
  const start = performance.now();
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT), headers: { 'User-Agent': 'StatusCheck/1.0' } });
    const ms = Math.round(performance.now() - start);
    await res.body?.cancel();
    // 5xx 视为异常；4xx 表示服务器有响应（常见于防护拦截页），记为可访问并保留状态码
    return { ok: res.status < 500, http: res.status, ms, error: res.status < 500 ? null : `服务器返回 ${res.status}` };
  } catch (e) {
    return { ok: false, http: null, ms: null, error: reason(e) };
  }
}

/** 失败时间隔后复测一次，降低偶发抖动造成的误判 */
async function check(url) {
  const first = await once(url);
  if (first.ok) return first;
  await new Promise((r) => setTimeout(r, 5000));
  return once(url);
}

const airports = readdirSync(join(root, 'src/data/airports')).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(root, 'src/data/airports', f), 'utf8'))).sort((a, b) => a.order - b.order);
const targets = airports.map((a) => ({ brand: a.slug, url: `${new URL(a.officialSite ?? a.promoUrl).origin}/` }));

const control = await Promise.all(CONTROLS.map(async (url) => ({ url, ok: (await check(url)).ok })));
const valid = control.some((c) => c.ok);
const results = [];
for (let i = 0; i < targets.length; i += 5) {
  const batch = await Promise.all(targets.slice(i, i + 5).map(async (t) => ({ brand: t.brand, host: new URL(t.url).host, ...(await check(t.url)) })));
  results.push(...batch);
}
const local = new Date(Date.now() + 8 * 3600000).toISOString();
const date = local.slice(0, 10);
const run = { time: `${local.slice(0, 19)}+08:00`, valid, ...(valid ? {} : { note: '对照站点均无法访问，本轮视为缺测' }), control, results };

for (const r of results) console.log(`${r.ok ? '可访问' : '异常  '} ${r.brand.padEnd(12)} ${r.host.padEnd(34)} ${r.http ?? '-'} ${r.ms ?? '-'}ms ${r.error ?? ''}`);
console.log(`对照站点：${control.map((c) => `${new URL(c.url).host}=${c.ok ? '通' : '不通'}`).join('，')}；本轮${valid ? '有效' : '无效'}`);
if (!dry) {
  mkdirSync(outDir, { recursive: true });
  const file = join(outDir, `${date}.json`);
  const data = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { date, environment: ENVIRONMENT, runs: [] };
  data.runs.push(run);
  writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
  console.log(`已写入 ${date}.json（当日第 ${data.runs.length} 轮）`);
}
