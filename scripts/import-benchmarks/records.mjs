// 从站长提供的测试图与资料中人工转录的实测记录。数值与原图逐项对应，
// 汇总值与地区值的一致性由 tests/benchmarks.test.ts 校验。

const r = (region, nodes, responded, avg, min, max) => ({ region, nodes, responded, avg, min, max });
const list = (prefix, values) => values.map((ms, i) => ({ name: `${prefix}${i + 1}`, region: prefix, ms }));

const WINDOW = { dateFrom: '2026-11-30', dateTo: '2026-12-02', date: null };
const COMMON = {
  kind: 'latency-broadband',
  source: 'station',
  tool: '客户端节点延迟（站长提供的原套餐测试图整理）',
  location: '中国（未注明具体省市、运营商与带宽）',
  device: null,
};
const LATENCY_NOTE = '数据为客户端节点延迟（ms）。平均值只统计有读数的节点；延迟不等于下载速度，也不代表长期在线率。';

export const BROADBAND = [
  {
    id: 'twilight-latency-0100', brand: 'twilight', image: '01_暮光加速_宽带节点实测图.png', ...COMMON, ...WINDOW, timeFrom: '01:00', timeTo: '02:00', protocol: null,
    summary: { nodes: 60, responded: 60, timeout: 0, avg: 71.8, min: 42, max: 110 },
    regions: [r('日本', 10, 10, 44.5, 42, 50), r('台湾', 10, 10, 61.2, 59, 63), r('香港', 20, 20, 70.8, 68, 87), r('新加坡', 10, 10, 80.4, 77, 85), r('美国', 10, 10, 103.1, 97, 110)],
    timeouts: [], auxiliary: '自动选择 79 ms｜故障转移 79 ms｜DIRECT 6 ms', notes: [LATENCY_NOTE],
  },
  {
    id: 'invisible-latency-0700', brand: 'invisible', image: '02_隐形人_宽带节点实测图.png', ...COMMON, ...WINDOW, timeFrom: '07:00', timeTo: '08:00', protocol: 'VLESS',
    summary: { nodes: 60, responded: 57, timeout: 3, avg: 74.0, min: 53, max: 114 },
    regions: [r('日本', 10, 8, 54.1, 53, 55), r('香港', 20, 20, 66.0, 65, 68), r('台湾', 10, 10, 70.1, 67, 78), r('新加坡', 10, 9, 73.4, 72, 75), r('美国', 10, 10, 110.6, 109, 114)],
    timeouts: ['日本04', '日本05', '新加坡08'], auxiliary: '自动选择 71 ms｜故障转移 71 ms｜DIRECT 7 ms',
    notes: [LATENCY_NOTE, '节点名称带 IEPL 字样不代表独立核验过的线路类型。'],
  },
  {
    id: 'flycat-latency-1100', brand: 'flycat', image: '03_飞猫云_宽带节点实测图.png', ...COMMON, ...WINDOW, timeFrom: '11:00', timeTo: '12:00', protocol: 'VLESS',
    summary: { nodes: 19, responded: 18, timeout: 1, avg: 73.1, min: 43, max: 102 },
    regions: [r('日本', 5, 4, 44.0, 43, 46), r('台湾', 3, 3, 57.3, 57, 58), r('香港', 1, 1, 70.0, 70, 70), r('新加坡', 5, 5, 79.6, 77, 81), r('美国', 5, 5, 99.8, 98, 102)],
    timeouts: ['日本高级-IEPL03'], auxiliary: null,
    notes: [LATENCY_NOTE, '本次测试的套餐列表仅 19 个节点，与品牌资料所列 63 个节点不一致，不能代表全部节点。'],
  },
  {
    id: 'laddercloud-latency-1400', brand: 'laddercloud', image: '04_梯子云_宽带节点实测图.png', ...COMMON, ...WINDOW, timeFrom: '14:00', timeTo: '15:00', protocol: null,
    summary: { nodes: 49, responded: 48, timeout: 1, avg: 81.8, min: 57, max: 207 },
    regions: [r('台湾', 10, 10, 60.1, 57, 66), r('新加坡', 8, 8, 78.9, 75, 82), r('香港', 20, 20, 84.8, 68, 207), r('美国', 10, 10, 100.0, 97, 105), r('日本', 1, 0, null, null, null)],
    timeouts: ['日本01'], auxiliary: null,
    notes: [LATENCY_NOTE, '仅统计截图中可识别的 49 个节点，新加坡01、06 未展示。', '香港04（203 ms）与香港20（207 ms）明显高于同地区其他节点。', '图中节点分布与品牌资料所列（香港 13、美国 7，共 50 个）不一致。'],
  },
  {
    id: 'flyv-latency-1700', brand: 'flyv', image: '05_FLYV_宽带节点实测图.png', ...COMMON, ...WINDOW, timeFrom: '17:00', timeTo: '18:00', protocol: null,
    summary: { nodes: 60, responded: 59, timeout: 1, avg: 39.6, min: 9, max: 104 },
    regions: [r('新加坡', 10, 10, 11.3, 9, 15), r('香港', 20, 20, 25.4, 23, 34), r('台湾', 10, 10, 35.3, 31, 38), r('日本', 10, 10, 46.8, 45, 52), r('美国', 10, 9, 99.7, 97, 104)],
    timeouts: ['美国04'], auxiliary: '自动选择 49 ms｜故障转移 49 ms｜DIRECT 13 ms',
    notes: [LATENCY_NOTE, '部分读数低于从中国到该地区的物理往返时延下限，说明客户端显示值并非端到端跨境往返时延。'],
  },
  {
    id: 'lingdong-latency-2000', brand: 'lingdong', image: '06_灵动云_宽带节点实测图.png', ...COMMON, date: '2026-11-29', dateFrom: '2026-11-29', dateTo: '2026-11-29', timeFrom: '20:00', timeTo: '21:00', protocol: null,
    tool: '灵动云官方客户端节点延迟截图（站长提供）',
    summary: { nodes: 60, responded: 60, timeout: 0, avg: 41.8, min: 10, max: 103 },
    regions: [r('新加坡', 10, 10, 11.7, 10, 18), r('香港', 20, 20, 27.1, 26, 29), r('台湾', 10, 10, 36.6, 34, 39), r('日本', 10, 10, 48.8, 46, 52), r('美国', 10, 10, 99.5, 96, 103)],
    nodes: [
      ...list('新加坡', [11, 11, 11, 10, 11, 11, 11, 12, 11, 18]),
      ...list('香港', [26, 26, 27, 26, 27, 29, 27, 28, 26, 27, 26, 29, 27, 27, 27, 27, 28, 28, 28, 26]),
      ...list('台湾', [34, 38, 35, 34, 39, 35, 37, 38, 37, 39]),
      ...list('日本', [51, 46, 48, 47, 51, 52, 49, 47, 46, 51]),
      ...list('美国', [100, 98, 100, 101, 98, 100, 103, 100, 96, 99]),
    ],
    timeouts: [], auxiliary: null,
    notes: [LATENCY_NOTE, '已去除重复截图、自动选择、故障转移和 DIRECT。测试方法与环境未经独立核实。', '部分读数低于从中国到该地区的物理往返时延下限，说明客户端显示值并非端到端跨境往返时延。'],
  },
];

const station = (o) => ({ source: 'station', kind: 'station-speed', regions: [], notes: [], ...o });

export const STATION = [
  station({
    id: 'lingdong-ipcheck-20261110', brand: 'lingdong', date: '2026-11-10', time: '10:54', tool: 'IPCheck.ing（Cloudflare 测速，服务器 NRT 东京）', location: '中国（运营商未注明）', node: '日本5（出口：日本千叶县船桥市，AS45691）',
    metrics: [['下载', '191.43 Mbps'], ['上传', '2.17 Mbps'], ['延迟', '107.85 ms'], ['抖动', '121.6 ms'], ['满载延迟（下载 / 上传）', '108.7 / 106.4 ms'], ['质量评估', '在线视频良好｜在线游戏较差｜视频会议差'], ['YouTube 720p 样本一', '49,278 Kbps，丢帧 0/752，缓冲 41.93 秒'], ['YouTube 720p 样本二', '7,416 Kbps，丢帧 4/1746，缓冲 53.43 秒'], ['连通性', '23 项服务全部可用（12–61 ms）']],
    notes: ['单节点单次测试。上传速度偏低、抖动偏高，不适合据此判断实时通话体验良好。'],
  }),
  station({
    id: 'lingdong-evening-20261028', brand: 'lingdong', date: '2026-10-28', time: '21:26', tool: '站长晚高峰手动测速（工具未注明）', location: '中国联通', node: '香港 / 新加坡 / 美国',
    metrics: [['香港', '下载 10.8 / 上传 16 Mbps，延迟 84 ms，抖动 6 ms'], ['新加坡', '下载 13.2 / 上传 18.7 Mbps，延迟 64 ms，抖动 18 ms'], ['美国', '下载 7.07 / 上传 9.06 Mbps，延迟 101 ms，抖动 23 ms'], ['使用记录', 'YouTube 香港节点 720p 播放顺畅；ChatGPT 香港、新加坡可用；Netflix 连接较慢']],
    notes: ['记录结论：适合网页、AI 与 720p 视频，不适合 1080p 以上或大文件下载。'],
  }),
  station({
    id: 'invisible-ipcheck-20261110', brand: 'invisible', date: '2026-11-10', time: '11:43', tool: 'IPCheck.ing（Cloudflare 测速，服务器 HKG 香港）', location: '中国（运营商未注明）', node: '香港03（出口：香港中西区，AS32167）',
    metrics: [['下载', '516.73 Mbps'], ['上传', '336.76 Mbps'], ['延迟', '138.45 ms'], ['抖动', '4.19 ms'], ['满载延迟（下载 / 上传）', '154.9 / 141.6 ms'], ['质量评估', '在线视频一般｜在线游戏差｜视频会议较差'], ['YouTube 720p', '7,128 Kbps，丢帧 1/940，缓冲 52.51 秒'], ['连通性', '23 项服务全部可用（10–195 ms）']],
    notes: ['单节点单次测试。'],
  }),
  station({
    id: 'flyv-ipcheck-20261110', brand: 'flyv', date: '2026-11-10', time: '12:09', tool: 'IPCheck.ing（Cloudflare 测速，服务器 SIN 新加坡）', location: '中国（运营商未注明）', node: '新加坡节点（出口：新加坡，AS9664）',
    metrics: [['下载', '900.07 Mbps'], ['上传', '529.03 Mbps'], ['延迟', '23.9 ms'], ['抖动', '2.38 ms'], ['满载延迟（下载 / 上传）', '35.8 / 0 ms'], ['质量评估', '在线视频良好｜在线游戏一般｜视频会议良好'], ['连通性', '23 项服务全部可用（13–68 ms）']],
    notes: ['单节点单次测试。上传满载延迟记录为 0 ms，疑为未采集到有效值。'],
  }),
  station({
    id: 'wavenet-ipcheck-20261110', brand: 'wavenet', date: '2026-11-10', time: '13:31', tool: 'IPCheck.ing（Cloudflare 测速，服务器 HKG 香港）', location: '中国（运营商未注明）', node: '香港节点（出口：香港中西区，AS32167）',
    metrics: [['下载', '218.92 Mbps'], ['上传', '3.47 Mbps'], ['延迟', '112.75 ms'], ['抖动', '48.49 ms'], ['满载延迟（下载 / 上传）', '79.4 / 77.6 ms'], ['质量评估', '在线视频良好｜在线游戏较差｜视频会议较差'], ['连通性', '23 项服务全部可用（13–256 ms）']],
    notes: ['单节点单次测试。'],
  }),
  station({
    id: 'lingdong-connectivity-20261130', brand: 'lingdong', kind: 'brand-connectivity', source: 'brand', date: '2026-11-30', time: '10:40', tool: '连通性检测（品牌方提供）', location: '新加坡出口', node: '未注明',
    metrics: [['可连通', '17/17 项：Google、YouTube、GitHub、Cloudflare、Claude、ChatGPT、WeChat、Spotify、TikTok、Twitch、Apple TV+、Apple Music、YouTube Music、Gemini、Hugging Face、Meta AI、Perplexity']],
    notes: ['只代表当次检测能否连通，不等于能使用付费功能。'],
  }),
];
