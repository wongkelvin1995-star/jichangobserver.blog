// 品牌登记表：编辑推荐顺序由站长指定；slug 与人工核定字段在此维护。
// thirdParty 取值：supported（资料写明可导入）| apply（需向客服确认/申请）
// | discouraged（官方不推荐）| unsupported（资料写明不支持/不提供）
export const BRANDS = [
  { order: 1, slug: 'lingdong', md: '灵动云', name: '灵动云', nameEn: 'LingDongYun', thirdParty: 'apply', founded: '2026 年 7 月', platforms: ['Windows', 'macOS', 'Android', 'iOS'] },
  { order: 2, slug: 'twilight', md: '暮光加速', name: '暮光加速', nameEn: 'Twilight', thirdParty: 'discouraged' },
  { order: 3, slug: 'breezenet', md: '微风网络（Breezenet）', name: '微风网络', nameEn: 'Breezenet', thirdParty: 'unsupported' },
  { order: 4, slug: 'flycat', md: '飞猫云', name: '飞猫云', nameEn: 'FlyCat Cloud', thirdParty: 'supported' },
  { order: 5, slug: 'dalaoyun', md: '大佬云', name: '大佬云', nameEn: 'DalaoYun', thirdParty: 'supported' },
  { order: 6, slug: 'flyv', md: '飞V（FlyV）', name: 'FLYV（飞V）', nameEn: 'FlyV', thirdParty: 'unsupported' },
  { order: 7, slug: 'wavenet', md: '浪网（WaveNet）', name: '浪网', nameEn: 'WaveNet', thirdParty: 'unsupported' },
  { order: 8, slug: 'invisible', md: '隐形人（Invisible Network）', name: '隐形人', nameEn: 'Invisible Network', thirdParty: 'discouraged' },
  { order: 9, slug: 'laddercloud', md: '梯子云（LadderCloud）', name: '梯子云', nameEn: 'LadderCloud', thirdParty: 'supported' },
  { order: 10, slug: 'worryfree', md: '无忧连接', name: '无忧连接', nameEn: '', thirdParty: 'unsupported' },
  { order: 11, slug: 'firefly', md: 'Firefly', name: 'Firefly', nameEn: 'Firefly', thirdParty: 'unsupported' },
  { order: 12, slug: 'quanqiuyun', md: '全球云', name: '全球云', nameEn: '', thirdParty: 'discouraged' },
  { order: 13, slug: 'civet', md: '灵猫网络', name: '灵猫网络', nameEn: '', thirdParty: 'unsupported' },
  { order: 14, slug: 'flashleap', md: '闪跃（FlashLeap）', name: '闪跃', nameEn: 'FlashLeap', thirdParty: 'discouraged' },
  { order: 15, slug: 'kuajie', md: '跨界云', name: '跨界云', nameEn: '', thirdParty: 'discouraged' },
  { order: 16, slug: 'sogocloud', md: 'Sogo云（SOGO Cloud）', name: 'Sogo云', nameEn: 'SOGO Cloud', thirdParty: 'unsupported' },
  { order: 17, slug: 'onlyrabbit', md: '唯兔云（OnlyRabbit）', name: '唯兔云', nameEn: 'OnlyRabbit', thirdParty: 'unsupported' },
  { order: 18, slug: 'u1s1', md: 'U1S1（有一说一）（U1S1）', name: 'U1S1（有一说一）', nameEn: 'U1S1', thirdParty: 'discouraged' },
  { order: 19, slug: 'lightspeed', md: '光速云（LightSpeed）', name: '光速云', nameEn: 'LightSpeed', thirdParty: 'discouraged' },
  { order: 20, slug: 'stardream', md: '星岛梦（StarDream）', name: '星岛梦', nameEn: 'StarDream', thirdParty: 'discouraged' },
];

export const PROFILE_VERIFIED_AT = { default: '2026-12-03', dalaoyun: '2026-12-04' };
