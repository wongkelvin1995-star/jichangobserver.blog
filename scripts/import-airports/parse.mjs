// 机场资料 MD 解析器。只提取资料中写明的内容；缺失字段保留 null / 空数组，不做补全。

/** 将合并资料库或单品牌 MD 切分为 { 标题名: 正文行[] } */
export function splitBrands(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const out = new Map();
  let current = null;
  for (let i = 0; i < lines.length; i++) {
    const header = lines[i].match(/^(.+?)\s*品牌资料\s*$/);
    if (header && /^=+$/.test((lines[i + 1] ?? '').trim())) {
      current = header[1].trim();
      out.set(current, []);
      i++;
      continue;
    }
    if (/^# 宽带节点实测图/.test(lines[i])) current = null;
    if (current) out.get(current).push(lines[i]);
  }
  return out;
}

/** 按「一、基本信息」类标题分节 */
export function splitSections(lines) {
  const sections = {};
  let key = '概述';
  sections[key] = [];
  for (const line of lines) {
    const m = line.match(/^[一二三四五六七八九十]+、(.+?)\s*$/);
    if (m) {
      key = m[1];
      sections[key] = [];
    } else if (!/^-{5,}$/.test(line.trim())) {
      sections[key].push(line);
    }
  }
  return sections;
}

const nonEmpty = (lines = []) => lines.map((l) => l.trimEnd()).filter((l) => l.trim() !== '');

/** 读取「键：值」，缩进或无冒号的续行归并到上一键 */
export function keyValues(lines = []) {
  const map = new Map();
  let key = null;
  for (const line of nonEmpty(lines)) {
    const m = !/^\s/.test(line) && line.match(/^([^：:]{1,16})[：:]\s*(.*)$/);
    if (m && !/^https?$/.test(m[1])) {
      key = m[1].trim();
      map.set(key, m[2].trim() ? [m[2].trim()] : []);
    } else if (key) {
      map.get(key).push(line.trim());
    }
  }
  return map;
}

const first = (kv, ...names) => {
  for (const n of names) if (kv.get(n)?.length) return kv.get(n).join('；');
  return null;
};

const PRICE_KEYS = { 月付: 'month', 季付: 'quarter', 半年付: 'half', 年付: 'year', 两年付: 'two', 三年付: 'three' };

export function parsePlanLine(line, category) {
  const idx = line.indexOf('：');
  if (idx < 0) return null;
  const name = line.slice(0, idx).trim();
  const body = line.slice(idx + 1).trim();
  const traffic = body.match(/([\d.]+)\s*(GB|TB)\s*(\/\s*月)?/);
  const trafficGB = traffic ? Number(traffic[1]) * (traffic[2] === 'TB' ? 1000 : 1) : null;
  const prices = {};
  for (const m of body.matchAll(/(两年付|三年付|半年付|月付|季付|年付)\s*¥\s*([\d.]+)/g)) prices[PRICE_KEYS[m[1]]] = Number(m[2]);
  for (const m of body.matchAll(/¥\s*([\d.]+)\s*\/\s*(月|年)/g)) prices[m[2] === '月' ? 'month' : 'year'] ??= Number(m[1]);
  if (Object.keys(prices).length === 0) {
    const once = body.match(/¥\s*([\d.]+)/);
    if (once) prices.once = Number(once[1]);
  }
  if (Object.keys(prices).length === 0) return null;
  const note = body.match(/（([^（）]*)）\s*$/)?.[1] ?? null;
  return {
    category,
    name,
    trafficGB,
    trafficPeriod: traffic ? (traffic[3] ? 'month' : 'total') : 'custom',
    prices,
    note,
    raw: body,
  };
}

export function parsePlans(lines = []) {
  const plans = [];
  const notes = [];
  let category = null;
  let isLongTerm = false;
  for (const line of nonEmpty(lines)) {
    if (!/^\s/.test(line)) {
      isLongTerm = line.startsWith('长周期');
      if (line.startsWith('周期套餐')) category = 'periodic';
      else if (/^年付(小包|轻量版)/.test(line)) category = 'yearly-mini';
      else if (line.startsWith('不限时流量包')) category = 'traffic-pack';
      else if (line.startsWith('独享')) category = 'dedicated';
      continue;
    }
    if (isLongTerm) {
      notes.push(line.trim());
      continue;
    }
    const plan = parsePlanLine(line.trim(), category);
    if (plan) plans.push(plan);
  }
  return { plans, longTermNotes: notes };
}

const splitList = (s) =>
  !s ? [] : s.replace(/等$/, '').split(/[、,，]/).map((x) => x.trim().replace(/等$/, '')).filter(Boolean);

function numbered(values = []) {
  const items = values.filter((v) => /^(\d+\.|[①②③④⑤⑥⑦⑧⑨])/.test(v)).map((v) => v.replace(/^(\d+\.|[①②③④⑤⑥⑦⑧⑨])\s*/, ''));
  return items;
}

export function parseBasics(lines = []) {
  // 灵动云资料中「最大优势」「适合人群」为多行编号结构，单独处理
  const text = nonEmpty(lines);
  const kv = keyValues(text);
  const flat = text.map((l) => l.trim());
  const start = flat.findIndex((l) => l.startsWith('最大优势'));
  const mid = flat.findIndex((l, i) => i > start && l.startsWith('适合人群'));
  let highlights;
  let audiences;
  if (start >= 0 && flat[start].replace(/^最大优势[：:]\s*/, '') === '') {
    highlights = numbered(flat.slice(start + 1, mid < 0 ? undefined : mid));
    audiences = mid >= 0 ? numbered(flat.slice(mid + 1)) : [];
  } else {
    const h = first(kv, '最大优势');
    highlights = h ? [h] : [];
    audiences = splitList(first(kv, '适合人群'));
  }
  return {
    founded: first(kv, '成立时间'),
    promoUrl: first(kv, '推广链接'),
    officialSite: first(kv, '官网'),
    aliases: splitList(first(kv, '别名')),
    positioning: first(kv, '品牌定位'),
    highlights,
    audiences,
  };
}

export function parseNetwork(lines = []) {
  const kv = keyValues(lines);
  const regionText = first(kv, '节点地区') ?? '';
  const total = regionText.match(/(?:共\s*(?:\d+\s*个地区，)?(?:约)?\s*)(\d+)(\+)?\s*个节点/);
  const regionPart = regionText.split(/[，,]\s*共/)[0] ?? '';
  const regions = regionPart.replace(/（[^）]*）/g, '').replace(/和欧洲/, '、欧洲').split(/[、,]/).map((x) => x.trim().replace(/等$/, '')).filter(Boolean);
  const perRegionText = first(kv, '各地区节点数');
  const regionCounts = [];
  if (perRegionText) {
    for (const m of perRegionText.replace(/（含直连）/g, '').split('（')[0].matchAll(/([一-龥]+)\s*(\d+)/g))
      regionCounts.push({ region: m[1], count: Number(m[2]) });
  }
  const lineTypes = [...(kv.get('线路类型') ?? [])];
  for (const [k, v] of kv) {
    if (k.startsWith('各地区线路类型') || k.startsWith('线路类型（')) lineTypes.push(...v.filter((x) => !x.startsWith('一共')));
  }
  const protocolText = first(kv, '协议') ?? '';
  const protocols = ['Shadowsocks', 'VLESS', 'REALITY', 'VMess', 'Trojan', 'Hysteria2', 'TUIC'].filter((p) => protocolText.includes(p));
  return {
    regions,
    nodeCount: total ? Number(total[1]) : null,
    nodeCountApprox: Boolean(total?.[2]) || /约\s*\d+\s*个节点/.test(regionText),
    nodeText: regionText || null,
    regionCounts,
    regionCountNote: perRegionText,
    lineTypes,
    protocols,
    protocolText: protocolText || null,
    multiplier: first(kv, '倍率'),
  };
}

export function parseClients(lines = []) {
  const kv = keyValues(lines);
  const sys = first(kv, '支持系统') ?? '';
  const platforms = ['Windows', 'macOS', 'Android', 'iOS', 'Linux', '软路由', '路由器'].filter((p) => sys.includes(p));
  return {
    devices: first(kv, '设备数'),
    platforms: [...new Set(platforms)],
    platformText: sys || null,
    usage: first(kv, '使用方式'),
    subscription: first(kv, '订阅链接'),
    thirdPartyText: first(kv, '第三方客户端'),
    note: first(kv, '说明'),
    download: first(kv, '下载渠道'),
    other: first(kv, '电视盒子、软路由等其他设备'),
  };
}

export function parseMedia(lines = []) {
  const kv = keyValues(lines);
  return {
    streaming: splitList(first(kv, '流媒体')),
    ai: splitList((first(kv, 'AI 工具') ?? '').split('；')[0]),
    crossBorder: first(kv, '跨境 / 社交'),
    ipNote: nonEmpty(lines).map((l) => l.trim()).find((l) => /^(使用原生 IP|全节点使用住宅 IP|原生 IP)/.test(l)) ?? null,
    checks: nonEmpty(lines)
      .map((l) => l.trim())
      .filter((l) => /(品牌方检测|站长实测|图中|节点的 YouTube|香港\d+节点)/.test(l)),
  };
}

export function parseCoupon(lines = []) {
  const kv = keyValues(lines);
  const code = first(kv, '优惠码');
  if (!code) return null;
  return {
    code,
    discount: first(kv, '折扣'),
    applies: first(kv, '适用套餐'),
    excludes: first(kv, '不适用'),
    limit: first(kv, '使用限制'),
  };
}

export function parseSupport(lines = []) {
  const kv = keyValues(lines);
  return {
    channels: first(kv, '客服渠道'),
    hours: first(kv, '客服时间'),
    refund: first(kv, '退款'),
    trial: first(kv, '试用'),
    payment: first(kv, '付款方式'),
    antiFraud: first(kv, '防骗提醒', ),
  };
}

/** 解析品牌方 MiaoKo 测速块 */
export function parseMiaoKo(lines = []) {
  const text = nonEmpty(lines);
  const i = text.findIndex((l) => l.startsWith('【品牌方提供测速】'));
  if (i < 0) return null;
  const when = text[i].match(/(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})/);
  const block = [];
  for (const l of text.slice(i + 1)) {
    if (l.startsWith('【')) break;
    block.push(l);
  }
  const kv = keyValues(block.filter((l) => !/^\s/.test(l)));
  const regions = [];
  for (const l of block) {
    const m = l.match(/^\s+(\S+?)（(\d+) 个节点）：平均速度中位数 ([\d.]+) MB\/s（约 ([\d,]+) Mbps），TLS 延迟中位数 (\d+) ms/);
    if (m) regions.push({ region: m[1], nodes: Number(m[2]), speedMBps: Number(m[3]), speedMbps: Number(m[4].replace(/,/g, '')), tlsMs: Number(m[5]) });
  }
  const protocol = first(kv, '测试工具')?.match(/，(\S+) 协议/)?.[1] ?? null;
  return {
    date: when?.[1] ?? null,
    time: when?.[2] ?? null,
    tool: 'MiaoKo 测速机器人（32 线程）',
    protocol,
    line: first(kv, '测试线路'),
    totalNodes: Number(first(kv, '测试节点')?.match(/\d+/)?.[0] ?? 0) || null,
    regions,
    anomalies: first(kv, '异常节点'),
    caveat: first(kv, '说明'),
  };
}
