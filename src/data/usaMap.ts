import { City, Route, PlayerColorOption, TrainColor, RouteColor } from '../types/game';

export const MAP_WIDTH = 1200;
export const MAP_HEIGHT = 720;

/**
 * Simplified Hong Kong geography silhouettes (viewBox 0 0 1200 720):
 * - Mainland (New Territories + Kowloon Peninsula)
 * - Hong Kong Island
 * - Lantau Island + Airport
 */
export const USA_OUTLINE_PATH = `
  M 155,155 L 250,112 L 385,92 L 540,76 L 725,68 L 875,92 L 990,145 L 1060,225
  L 1075,315 L 1045,405 L 980,455 L 905,468 L 835,435 L 755,442 L 665,455
  L 585,442 L 510,410 L 425,365 L 330,335 L 220,300 L 160,240 Z
  M 375,522 L 485,505 L 615,500 L 755,512 L 870,535 L 925,578 L 895,638
  L 780,655 L 640,665 L 505,652 L 405,612 L 365,568 Z
  M 75,455 L 145,402 L 245,408 L 315,445 L 335,515 L 285,578 L 195,602
  L 105,578 L 62,520 Z
`;

/**
 * 35 Hong Kong MTR stations:
 * 19 Major Interchange / Landmark Hubs (isNBA: true) + 16 Connecting Stations (isNBA: false)
 */
export const CITIES: City[] = [
  // Lantau & Airport
  { id: 'airport', name: '機場 Airport', shortName: '機場', state: '大嶼山', x: 112, y: 468, isNBA: true, teams: ['機場快線 Airport Express'], labelDx: 0, labelDy: -18, labelAnchor: 'middle' },
  { id: 'tung_chung', name: '東涌 Tung Chung', shortName: '東涌', state: '大嶼山', x: 162, y: 536, isNBA: false, labelDx: 0, labelDy: 20, labelAnchor: 'middle' },
  { id: 'disneyland', name: '迪士尼 Disneyland', shortName: '迪士尼', state: '大嶼山', x: 274, y: 492, isNBA: false, labelDx: 0, labelDy: 20, labelAnchor: 'middle' },

  // New Territories West
  { id: 'tuen_mun', name: '屯門 Tuen Mun', shortName: '屯門', state: '新界西', x: 204, y: 242, isNBA: false, labelDx: -14, labelDy: 4, labelAnchor: 'end' },
  { id: 'yuen_long', name: '元朗 Yuen Long', shortName: '元朗', state: '新界西', x: 316, y: 154, isNBA: false, labelDx: 0, labelDy: -15, labelAnchor: 'middle' },
  { id: 'tsuen_wan', name: '荃灣 Tsuen Wan', shortName: '荃灣', state: '新界西', x: 398, y: 278, isNBA: false, labelDx: 0, labelDy: -15, labelAnchor: 'middle' },
  { id: 'tsing_yi', name: '青衣 Tsing Yi', shortName: '青衣', state: '葵青', x: 342, y: 368, isNBA: true, teams: ['東涌線', '機場快線'], labelDx: -14, labelDy: 4, labelAnchor: 'end' },
  { id: 'lai_king', name: '荔景 Lai King', shortName: '荔景', state: '葵青', x: 432, y: 342, isNBA: true, teams: ['荃灣線', '東涌線'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },

  // New Territories East & North
  { id: 'sheung_shui', name: '上水 Sheung Shui', shortName: '上水', state: '新界北', x: 650, y: 98, isNBA: false, labelDx: 0, labelDy: -14, labelAnchor: 'middle' },
  { id: 'tai_po', name: '大埔墟 Tai Po', shortName: '大埔墟', state: '新界東', x: 758, y: 146, isNBA: false, labelDx: 14, labelDy: 4, labelAnchor: 'start' },
  { id: 'wu_kai_sha', name: '烏溪沙 Wu Kai Sha', shortName: '烏溪沙', state: '沙田', x: 896, y: 192, isNBA: false, labelDx: 14, labelDy: 4, labelAnchor: 'start' },
  { id: 'sha_tin', name: '沙田 Sha Tin', shortName: '沙田', state: '沙田', x: 744, y: 222, isNBA: false, labelDx: 14, labelDy: 4, labelAnchor: 'start' },
  { id: 'tai_wai', name: '大圍 Tai Wai', shortName: '大圍', state: '沙田', x: 676, y: 268, isNBA: true, teams: ['東鐵線', '屯馬線'], labelDx: -14, labelDy: -4, labelAnchor: 'end' },

  // Kowloon West & Central
  { id: 'mei_foo', name: '美孚 Mei Foo', shortName: '美孚', state: '九龍西', x: 500, y: 320, isNBA: true, teams: ['荃灣線', '屯馬線'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },
  { id: 'nam_cheong', name: '南昌 Nam Cheong', shortName: '南昌', state: '九龍西', x: 526, y: 382, isNBA: true, teams: ['東涌線', '屯馬線'], labelDx: -14, labelDy: 6, labelAnchor: 'end' },
  { id: 'west_kowloon', name: '九龍 Kowloon', shortName: '九龍', state: '西九龍', x: 548, y: 440, isNBA: false, labelDx: -14, labelDy: 6, labelAnchor: 'end' },
  { id: 'prince_edward', name: '太子 Prince Edward', shortName: '太子', state: '油尖旺', x: 594, y: 332, isNBA: true, teams: ['荃灣線', '觀塘線'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },
  { id: 'mong_kok', name: '旺角 Mong Kok', shortName: '旺角', state: '油尖旺', x: 610, y: 382, isNBA: true, teams: ['荃灣線', '觀塘線'], labelDx: 14, labelDy: 4, labelAnchor: 'start' },
  { id: 'tsim_sha_tsui', name: '尖沙咀 TST', shortName: '尖沙咀', state: '油尖旺', x: 616, y: 444, isNBA: true, teams: ['荃灣線', '屯馬線'], labelDx: 0, labelDy: 20, labelAnchor: 'middle' },
  { id: 'hung_hom', name: '紅磡 Hung Hom', shortName: '紅磡', state: '九龍城', x: 696, y: 422, isNBA: true, teams: ['東鐵線', '屯馬線'], labelDx: 14, labelDy: 4, labelAnchor: 'start' },

  // Kowloon East & Tseung Kwan O
  { id: 'kowloon_tong', name: '九龍塘 Kowloon Tong', shortName: '九龍塘', state: '九龍城', x: 686, y: 324, isNBA: true, teams: ['觀塘線', '東鐵線'], labelDx: 14, labelDy: -4, labelAnchor: 'start' },
  { id: 'diamond_hill', name: '鑽石山 Diamond Hill', shortName: '鑽石山', state: '黃大仙', x: 778, y: 318, isNBA: true, teams: ['觀塘線', '屯馬線'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },
  { id: 'kwun_tong', name: '觀塘 Kwun Tong', shortName: '觀塘', state: '觀塘', x: 856, y: 368, isNBA: false, labelDx: 0, labelDy: -14, labelAnchor: 'middle' },
  { id: 'yau_tong', name: '油塘 Yau Tong', shortName: '油塘', state: '觀塘', x: 882, y: 438, isNBA: true, teams: ['觀塘線', '將軍澳線'], labelDx: -14, labelDy: 8, labelAnchor: 'end' },
  { id: 'tko', name: '將軍澳 TKO', shortName: '將軍澳', state: '西貢', x: 968, y: 392, isNBA: true, teams: ['將軍澳線'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },
  { id: 'po_lam', name: '寶琳 Po Lam', shortName: '寶琳', state: '西貢', x: 1036, y: 328, isNBA: false, labelDx: 14, labelDy: 4, labelAnchor: 'start' },
  { id: 'lohas_park', name: '康城 LOHAS Park', shortName: '康城', state: '西貢', x: 1034, y: 454, isNBA: false, labelDx: 14, labelDy: 4, labelAnchor: 'start' },

  // Hong Kong Island
  { id: 'kennedy_town', name: '堅尼地城 Kennedy Town', shortName: '堅尼地城', state: '港島西', x: 422, y: 548, isNBA: false, labelDx: -14, labelDy: 4, labelAnchor: 'end' },
  { id: 'central', name: '中環 Central', shortName: '中環', state: '港島', x: 526, y: 540, isNBA: true, teams: ['港島線', '荃灣線', '機場快線'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },
  { id: 'admiralty', name: '金鐘 Admiralty', shortName: '金鐘', state: '港島', x: 604, y: 546, isNBA: true, teams: ['港島線', '荃灣線', '南港島線', '東鐵線'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },
  { id: 'ocean_park', name: '海洋公園 Ocean Park', shortName: '海洋公園', state: '港島南', x: 616, y: 632, isNBA: false, labelDx: 0, labelDy: 20, labelAnchor: 'middle' },
  { id: 'causeway_bay', name: '銅鑼灣 Causeway Bay', shortName: '銅鑼灣', state: '港島', x: 684, y: 548, isNBA: true, teams: ['港島線'], labelDx: 0, labelDy: 22, labelAnchor: 'middle' },
  { id: 'north_point', name: '北角 North Point', shortName: '北角', state: '港島東', x: 756, y: 540, isNBA: true, teams: ['港島線', '將軍澳線'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },
  { id: 'quarry_bay', name: '鰂魚涌 Quarry Bay', shortName: '鰂魚涌', state: '港島東', x: 826, y: 554, isNBA: true, teams: ['港島線', '將軍澳線'], labelDx: 0, labelDy: 22, labelAnchor: 'middle' },
  { id: 'chai_wan', name: '柴灣 Chai Wan', shortName: '柴灣', state: '港島東', x: 902, y: 588, isNBA: false, labelDx: 14, labelDy: 4, labelAnchor: 'start' },
];

export const CITY_MAP: Record<string, City> = Object.fromEntries(
  CITIES.map((c) => [c.id, c])
);

export const ROUTES: Route[] = [
  // 機場快線 Airport Express (Teal/Gray - Any Color) & 東涌線 Tung Chung Line (Orange)
  { id: 'air-tc', from: 'airport', to: 'tung_chung', length: 1, color: 'gray' },
  { id: 'air-ty', from: 'airport', to: 'tsing_yi', length: 4, color: 'gray', curveOffset: -20 },
  { id: 'tc-dis', from: 'tung_chung', to: 'disneyland', length: 2, color: 'orange' },
  { id: 'dis-ty', from: 'disneyland', to: 'tsing_yi', length: 2, color: 'orange' },
  { id: 'ty-lk', from: 'tsing_yi', to: 'lai_king', length: 2, color: 'orange' },
  { id: 'ty-wk', from: 'tsing_yi', to: 'west_kowloon', length: 3, color: 'gray', curveOffset: 18 },
  { id: 'lk-nc', from: 'lai_king', to: 'nam_cheong', length: 2, color: 'orange' },
  { id: 'nc-wk', from: 'nam_cheong', to: 'west_kowloon', length: 1, color: 'orange' },
  { id: 'wk-cen', from: 'west_kowloon', to: 'central', length: 2, color: 'orange' },

  // 屯馬線 Tuen Ma Line (Gold/Brown-Yellow) & 荃灣線 Tsuen Wan Line (Red)
  { id: 'tm-yl', from: 'tuen_mun', to: 'yuen_long', length: 3, color: 'yellow' },
  { id: 'tm-tw', from: 'tuen_mun', to: 'tsuen_wan', length: 3, color: 'yellow', curveOffset: 12 },
  { id: 'yl-tw', from: 'yuen_long', to: 'tsuen_wan', length: 3, color: 'yellow' },
  { id: 'yl-ss', from: 'yuen_long', to: 'sheung_shui', length: 4, color: 'white', curveOffset: -14 },
  { id: 'yl-mf', from: 'yuen_long', to: 'mei_foo', length: 4, color: 'yellow', curveOffset: -10 },
  { id: 'tw-lk', from: 'tsuen_wan', to: 'lai_king', length: 2, color: 'red' },
  { id: 'tw-mf', from: 'tsuen_wan', to: 'mei_foo', length: 2, color: 'red' },
  { id: 'lk-mf', from: 'lai_king', to: 'mei_foo', length: 1, color: 'red' },
  { id: 'mf-nc', from: 'mei_foo', to: 'nam_cheong', length: 2, color: 'yellow' },
  { id: 'mf-pe', from: 'mei_foo', to: 'prince_edward', length: 2, color: 'red' },
  { id: 'nc-tst', from: 'nam_cheong', to: 'tsim_sha_tsui', length: 2, color: 'yellow', curveOffset: 10 },

  // 荃灣線 Tsuen Wan Line (Red) & 過海段
  { id: 'pe-mk', from: 'prince_edward', to: 'mong_kok', length: 1, color: 'red' },
  { id: 'mk-tst', from: 'mong_kok', to: 'tsim_sha_tsui', length: 2, color: 'red' },
  { id: 'mk-hh', from: 'mong_kok', to: 'hung_hom', length: 2, color: 'white' },
  { id: 'tst-hh', from: 'tsim_sha_tsui', to: 'hung_hom', length: 1, color: 'yellow' },
  { id: 'tst-adm', from: 'tsim_sha_tsui', to: 'admiralty', length: 2, color: 'red' },
  { id: 'tst-cen', from: 'tsim_sha_tsui', to: 'central', length: 2, color: 'red', curveOffset: -10 },

  // 東鐵線 East Rail Line (Sky Blue / white key) & 屯馬線東段 (Yellow)
  { id: 'ss-tp', from: 'sheung_shui', to: 'tai_po', length: 2, color: 'white' },
  { id: 'tp-st', from: 'tai_po', to: 'sha_tin', length: 2, color: 'white' },
  { id: 'tp-wks', from: 'tai_po', to: 'wu_kai_sha', length: 3, color: 'yellow', curveOffset: -10 },
  { id: 'wks-st', from: 'wu_kai_sha', to: 'sha_tin', length: 3, color: 'yellow' },
  { id: 'st-twai', from: 'sha_tin', to: 'tai_wai', length: 1, color: 'white' },
  { id: 'twai-kt', from: 'tai_wai', to: 'kowloon_tong', length: 2, color: 'white' },
  { id: 'twai-dh', from: 'tai_wai', to: 'diamond_hill', length: 2, color: 'yellow' },
  { id: 'kt-hh', from: 'kowloon_tong', to: 'hung_hom', length: 2, color: 'white' },
  { id: 'hh-adm', from: 'hung_hom', to: 'admiralty', length: 3, color: 'white', curveOffset: 10 },
  { id: 'hh-dh', from: 'hung_hom', to: 'diamond_hill', length: 3, color: 'yellow' },

  // 觀塘線 Kwun Tong Line (Green) & 將軍澳線 Tseung Kwan O Line (Purple)
  { id: 'pe-kt', from: 'prince_edward', to: 'kowloon_tong', length: 2, color: 'green' },
  { id: 'kt-dh', from: 'kowloon_tong', to: 'diamond_hill', length: 2, color: 'green' },
  { id: 'dh-kwun', from: 'diamond_hill', to: 'kwun_tong', length: 2, color: 'green' },
  { id: 'kwun-yt', from: 'kwun_tong', to: 'yau_tong', length: 2, color: 'green' },
  { id: 'yt-tko', from: 'yau_tong', to: 'tko', length: 2, color: 'purple' },
  { id: 'tko-pl', from: 'tko', to: 'po_lam', length: 2, color: 'purple' },
  { id: 'tko-lp', from: 'tko', to: 'lohas_park', length: 2, color: 'purple' },
  { id: 'yt-qb', from: 'yau_tong', to: 'quarry_bay', length: 2, color: 'purple' },
  { id: 'yt-np', from: 'yau_tong', to: 'north_point', length: 3, color: 'purple', curveOffset: -12 },

  // 港島線 Island Line (Blue) & 南港島線 South Island Line (Yellow-Gold)
  { id: 'ktown-cen', from: 'kennedy_town', to: 'central', length: 2, color: 'blue' },
  { id: 'ktown-op', from: 'kennedy_town', to: 'ocean_park', length: 3, color: 'yellow', curveOffset: 16 },
  { id: 'cen-adm', from: 'central', to: 'admiralty', length: 1, color: 'blue' },
  { id: 'adm-op', from: 'admiralty', to: 'ocean_park', length: 2, color: 'yellow' },
  { id: 'adm-cwb', from: 'admiralty', to: 'causeway_bay', length: 1, color: 'blue' },
  { id: 'cwb-np', from: 'causeway_bay', to: 'north_point', length: 1, color: 'blue' },
  { id: 'cwb-op', from: 'causeway_bay', to: 'ocean_park', length: 2, color: 'yellow', curveOffset: 10 },
  { id: 'np-qb', from: 'north_point', to: 'quarry_bay', length: 1, color: 'blue' },
  { id: 'qb-cw', from: 'quarry_bay', to: 'chai_wan', length: 2, color: 'blue' },
];

export const ROUTE_POINTS_BY_LENGTH: Record<number, number> = {
  1: 1,
  2: 2,
  3: 4,
  4: 7,
  5: 10,
};

export const PLAYER_COLORS: PlayerColorOption[] = [
  { id: 'crimson', name: '荃灣紅 Red', hex: '#E2231A', bgClass: 'bg-red-600', borderClass: 'border-red-400', textClass: 'text-red-400' },
  { id: 'cobalt', name: '港島藍 Blue', hex: '#0071CE', bgClass: 'bg-blue-600', borderClass: 'border-blue-400', textClass: 'text-blue-400' },
  { id: 'emerald', name: '觀塘綠 Green', hex: '#00AB4E', bgClass: 'bg-emerald-600', borderClass: 'border-emerald-400', textClass: 'text-emerald-400' },
  { id: 'amber', name: '屯馬金 Gold', hex: '#D97706', bgClass: 'bg-amber-600', borderClass: 'border-amber-400', textClass: 'text-amber-400' },
  { id: 'violet', name: '將軍澳紫 Purple', hex: '#7D499D', bgClass: 'bg-purple-600', borderClass: 'border-purple-400', textClass: 'text-purple-400' },
];

export const TRAIN_CARD_STYLES: Record<
  TrainColor,
  { label: string; hex: string; bg: string; border: string; text: string }
> = {
  red: { label: '荃灣紅 Red', hex: '#E2231A', bg: 'bg-[#E2231A]', border: 'border-red-300', text: 'text-white' },
  blue: { label: '港島藍 Blue', hex: '#0071CE', bg: 'bg-[#0071CE]', border: 'border-blue-300', text: 'text-white' },
  green: { label: '觀塘綠 Green', hex: '#00AB4E', bg: 'bg-[#00AB4E]', border: 'border-emerald-300', text: 'text-white' },
  yellow: { label: '屯馬金 Gold', hex: '#C88A2E', bg: 'bg-[#C88A2E]', border: 'border-amber-200', text: 'text-slate-950' },
  orange: { label: '東涌橙 Orange', hex: '#F7943E', bg: 'bg-[#F7943E]', border: 'border-orange-200', text: 'text-slate-950' },
  purple: { label: '將軍澳紫 Purple', hex: '#7D499D', bg: 'bg-[#7D499D]', border: 'border-purple-300', text: 'text-white' },
  white: { label: '東鐵淺藍 Sky', hex: '#53B7E8', bg: 'bg-[#53B7E8]', border: 'border-sky-200', text: 'text-slate-950' },
  wild: { label: '萬能 Wild', hex: '#f59e0b', bg: 'bg-gradient-to-br from-rose-500 via-amber-400 to-cyan-500', border: 'border-amber-200', text: 'text-slate-950' },
};

export const ROUTE_COLOR_HEX: Record<RouteColor, string> = {
  red: '#E2231A',     // 荃灣線 Tsuen Wan Line
  blue: '#0071CE',    // 港島線 Island Line
  green: '#00AB4E',   // 觀塘線 Kwun Tong Line
  yellow: '#C88A2E',  // 屯馬線 / 南港島線 Tuen Ma / South Island
  orange: '#F7943E',  // 東涌線 Tung Chung Line
  purple: '#7D499D',  // 將軍澳線 Tseung Kwan O Line
  white: '#53B7E8',   // 東鐵線 East Rail Line
  gray: '#00888A',    // 機場快線 Airport Express (Any Color)
};

export function getCityLabel(cityOrId: City | string | undefined, lang: 'zh' | 'en'): string {
  const city = typeof cityOrId === 'string' ? CITY_MAP[cityOrId] : cityOrId;
  if (!city) return typeof cityOrId === 'string' ? cityOrId : '';
  if (lang === 'en') {
    const parts = city.name.split(' ');
    return parts.length > 1 ? parts.slice(1).join(' ') : city.name;
  }
  return city.shortName ?? city.name.split(' ')[0];
}

export function getCardLabel(color: TrainColor, lang: 'zh' | 'en'): string {
  const raw = TRAIN_CARD_STYLES[color]?.label ?? color;
  const parts = raw.split(' ');
  if (lang === 'en') return parts[1] ?? raw;
  return parts[0] ?? raw;
}

