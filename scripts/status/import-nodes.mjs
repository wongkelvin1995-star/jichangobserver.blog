// 导入人工节点记录：imports/daily-nodes/<日期>/<品牌slug>_<HHMM>.txt，每行「节点名 延迟」或「节点名 timeout」。
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseLatencyText, median } from '../../src/lib/stats.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const src = join(root, 'imports/daily-nodes');
const out = join(root, 'src/data/status/nodes');
if (!existsSync(src)) { console.log('没有 imports/daily-nodes，跳过节点记录导入'); process.exit(0); }
const slugs = new Set(readdirSync(join(root, 'src/data/airports')).map((f) => f.replace('.json', '')));
mkdirSync(out, { recursive: true });
for (const date of readdirSync(src).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && statSync(join(src, d)).isDirectory())) {
  const records = [];
  for (const file of readdirSync(join(src, date)).filter((f) => f.endsWith('.txt'))) {
    const m = file.match(/^([a-z0-9]+)_(\d{2})(\d{2})\.txt$/);
    if (!m || !slugs.has(m[1])) throw new Error(`文件名应为 <slug>_<HHMM>.txt：${date}/${file}`);
    const text = readFileSync(join(src, date, file), 'utf8');
    if (/:\/\/|token=|subscribe/i.test(text)) throw new Error(`${date}/${file} 疑似含订阅链接或 Token，已拒绝导入`);
    const lines = parseLatencyText(text);
    if (!lines.length) throw new Error(`${date}/${file} 没有可识别的节点行`);
    const ok = lines.filter((l) => l.ms !== null);
    records.push({ brand: m[1], time: `${m[2]}:${m[3]}`, total: lines.length, responded: ok.length, medianMs: median(ok.map((l) => l.ms)), timeouts: lines.filter((l) => l.ms === null).map((l) => l.name) });
  }
  writeFileSync(join(out, `${date}.json`), JSON.stringify({ date, records }, null, 1) + '\n');
  console.log(`${date}：导入 ${records.length} 条节点记录`);
}
