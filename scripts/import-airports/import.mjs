import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRANDS, PROFILE_VERIFIED_AT } from './brand-map.mjs';
import { splitBrands, splitSections, parseBasics, parseNetwork, parsePlans, parseClients, parseMedia, parseCoupon, parseSupport, parseMiaoKo } from './parse.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const mdDir = join(root, 'imports/airport-md');
const outDir = join(root, 'src/data/airports');
const benchDir = join(root, 'src/data/benchmarks');
mkdirSync(outDir, { recursive: true });
mkdirSync(benchDir, { recursive: true });

const sources = new Map();
for (const file of readdirSync(mdDir).filter((f) => f.endsWith('.md'))) {
  for (const [name, lines] of splitBrands(readFileSync(join(mdDir, file), 'utf8'))) {
    sources.set(name, { lines, file });
  }
}

const report = [];
for (const brand of BRANDS) {
  const src = sources.get(brand.md);
  if (!src) throw new Error(`未在 imports/airport-md 中找到品牌资料：${brand.md}`);
  const s = splitSections(src.lines);
  const { plans, longTermNotes } = parsePlans(s['套餐与价格']);
  if (plans.length === 0) throw new Error(`${brand.name} 未解析出任何套餐`);
  const trafficRules = (s['流量规则'] ?? []).map((l) => l.trim()).filter(Boolean);
  const airport = {
    id: `AO-${String(brand.order).padStart(3, '0')}`,
    order: brand.order,
    slug: brand.slug,
    name: brand.name,
    nameEn: brand.nameEn || null,
    ...parseBasics(s['基本信息']),
    ...(brand.founded ? { founded: brand.founded } : {}),
    network: parseNetwork(s['线路与节点']),
    plans,
    longTermNotes,
    trafficRules,
    clients: parseClients(s['设备与客户端']),
    thirdParty: brand.thirdParty,
    media: parseMedia(s['流媒体与 AI']),
    coupon: parseCoupon(s['优惠码']),
    support: parseSupport(s['客服与防骗']),
    source: { type: 'station', label: '站长提供的品牌资料', file: src.file, verifiedAt: PROFILE_VERIFIED_AT[brand.slug] ?? PROFILE_VERIFIED_AT.default },
  };
  if (brand.platforms) Object.assign(airport.clients, { platforms: brand.platforms, platformText: `${brand.platforms.join('、')}（见资料品牌概述）` });
  writeFileSync(join(outDir, `${brand.slug}.json`), JSON.stringify(airport, null, 2) + '\n');

  const miaoko = parseMiaoKo(s['节点测速与实测']);
  const miaokoFile = join(benchDir, `${brand.slug}-miaoko.json`);
  rmSync(miaokoFile, { force: true });
  if (miaoko) {
    if (miaoko.regions.length === 0) throw new Error(`${brand.name} 的 MiaoKo 记录未解析出地区数据`);
    const record = {
      id: `${brand.slug}-miaoko`,
      brand: brand.slug,
      kind: 'brand-speedtest',
      source: 'brand',
      title: `${brand.name} 品牌方测速记录（MiaoKo，${miaoko.date}）`,
      date: miaoko.date,
      time: miaoko.time,
      tool: miaoko.tool,
      protocol: miaoko.protocol,
      location: miaoko.line,
      totalNodes: miaoko.totalNodes,
      regions: miaoko.regions,
      anomalies: miaoko.anomalies,
      notes: [miaoko.caveat].filter(Boolean),
    };
    writeFileSync(miaokoFile, JSON.stringify(record, null, 2) + '\n');
  }
  report.push(`${airport.id} ${brand.name}: 套餐 ${plans.length}，地区 ${airport.network.regions.length}，节点 ${airport.network.nodeCount ?? '未写明'}${miaoko ? `，MiaoKo ${miaoko.regions.length} 地区` : ''}`);
}
console.log(report.join('\n'));
console.log(`已导入 ${BRANDS.length} 个品牌`);
