// 将 imports/benchmark-images 中的原图转为 WebP（剥离元数据），并写出实测记录 JSON。
// 发布前请人工检查原图：不得包含本机 IP、账号、订阅链接或 Token。
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { BROADBAND, STATION } from './records.mjs';
import { BRANDS } from '../import-airports/brand-map.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const imgOut = join(root, 'public/images/benchmarks');
const dataOut = join(root, 'src/data/benchmarks');
mkdirSync(imgOut, { recursive: true });
mkdirSync(dataOut, { recursive: true });
const nameOf = (slug) => BRANDS.find((b) => b.slug === slug)?.name ?? slug;

for (const record of BROADBAND) {
  const { image, ...rest } = record;
  const src = join(root, 'imports/benchmark-images', image);
  if (!existsSync(src)) throw new Error(`缺少原图：${image}`);
  const images = {};
  for (const [key, width] of [['full', 1600], ['small', 720]]) {
    const file = `${record.id}-${width}.webp`;
    const info = await sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality: key === 'full' ? 82 : 76 }).toFile(join(imgOut, file));
    images[key] = { src: `/images/benchmarks/${file}`, width: info.width, height: info.height };
  }
  const title = `${nameOf(record.brand)} 节点延迟记录（北京时间 ${record.timeFrom}–${record.timeTo}）`;
  writeFileSync(join(dataOut, `${record.id}.json`), JSON.stringify({ ...rest, title, images }, null, 2) + '\n');
}
for (const record of STATION) {
  const label = record.kind === 'brand-connectivity' ? '品牌方连通性检测' : '站长实测';
  const title = `${nameOf(record.brand)} ${label}（${record.date} ${record.time}）`;
  writeFileSync(join(dataOut, `${record.id}.json`), JSON.stringify({ ...record, title }, null, 2) + '\n');
}
console.log(`已写出 ${BROADBAND.length} 条节点延迟记录与 ${STATION.length} 条单次实测记录`);
