import type { Airport } from '../types';

// 协议支持为客户端一般性能力描述，随版本变化；不代表任一品牌提供可用订阅。
export const CLIENTS = [
  { name: 'Clash（原版）', family: 'clash', platforms: 'Windows / macOS / Linux 等历史版本', note: '原项目已停止维护，不支持 VLESS、REALITY 等较新协议。' },
  { name: 'Clash Verge Rev', family: 'clash', platforms: 'Windows / macOS / Linux', note: '基于 Mihomo 内核的桌面图形客户端。' },
  { name: 'Mihomo', family: 'clash', platforms: '多平台内核', note: 'Clash Meta 延续的内核，支持协议范围较广。' },
  { name: 'FlClash', family: 'clash', platforms: 'Android / Windows / macOS / Linux', note: '基于 Mihomo 内核的跨平台客户端。' },
  { name: 'v2rayN', family: 'v2rayn', platforms: 'Windows / macOS / Linux（视版本）', note: '可调用 Xray、sing-box 等内核。' },
  { name: 'v2rayNG', family: 'v2rayn', platforms: 'Android', note: 'Android 端常见客户端。' },
  { name: 'Shadowrocket', family: 'shadowrocket', platforms: 'iOS / iPadOS 等苹果平台', note: '付费应用，俗称小火箭。' },
  { name: 'sing-box', family: 'other', platforms: '多平台', note: '通用代理平台，配置格式独立。' },
  { name: 'Hiddify', family: 'other', platforms: '多平台', note: '图形客户端，支持多种订阅格式。' },
  { name: 'Surge', family: 'other', platforms: 'iOS / macOS', note: '付费网络工具，协议支持以其文档为准，不应默认支持 VLESS。' },
  { name: 'Quantumult X', family: 'other', platforms: 'iOS / macOS', note: '付费应用，协议支持以当前版本为准。' },
];

export const CLIENT_PAGES = {
  clash: {
    title: 'Clash机场测评：订阅政策与兼容性核对 | 机场观察',
    h1: 'Clash 机场测评',
    description: '按品牌资料核对哪些机场写明可导入 Clash 类客户端、哪些需要向客服确认、哪些不提供订阅链接，并说明 Mihomo 内核与协议兼容要点。',
    intro: 'Clash 类客户端能否使用，首先取决于品牌是否发放订阅链接，其次才是协议与内核版本。使用 VLESS 的订阅需要 Mihomo 等支持该协议的内核，原版 Clash 无法使用。',
    protocols: ['Shadowsocks', 'VLESS', 'Trojan', 'Hysteria2'],
    article: '/articles/clash-jianrongxing/',
  },
  v2rayn: {
    title: 'v2rayN机场测评：订阅与协议兼容性查询 | 机场观察',
    h1: 'v2rayN 机场测评',
    description: '整理各机场品牌的订阅政策与协议资料，说明使用 v2rayN 或 v2rayNG 前需要确认的订阅格式、内核版本和测试方法。',
    intro: 'v2rayN 通过订阅链接导入节点。资料中写明支持第三方客户端的品牌，也未必逐一写明支持 v2rayN，购买前应向客服确认订阅格式。',
    protocols: ['Shadowsocks', 'VLESS', 'Trojan', 'Hysteria2'],
    article: '/articles/v2rayn-ceping-fangfa/',
  },
  shadowrocket: {
    title: '小火箭机场测评：Shadowrocket 适用性 | 机场观察',
    h1: 'Shadowrocket（小火箭）机场测评',
    description: '核对各机场品牌是否写明支持小火箭导入订阅，区分官方 iOS 客户端与第三方客户端两种使用路径，并列出购买前检查项。',
    intro: '苹果设备上有两条路径：品牌提供的 iOS 使用方式，或在 Shadowrocket 中导入订阅。后者要求品牌发放订阅链接。',
    protocols: ['Shadowsocks', 'VLESS', 'Trojan', 'Hysteria2'],
    article: '/articles/shadowrocket-shiyongxing/',
  },
} as const;

/** 返回资料中与某客户端相关的原文说明 */
export function clientStatement(a: Airport): string {
  return [a.clients.subscription && `订阅链接：${a.clients.subscription}`, a.clients.thirdPartyText && `第三方客户端：${a.clients.thirdPartyText}`].filter(Boolean).join('；') || '资料未说明';
}
