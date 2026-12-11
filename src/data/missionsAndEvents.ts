import { DestinationMission, NbaRoadTrip, EventCard } from '../types/game';

export const DESTINATION_MISSIONS: DestinationMission[] = [
  // Short / Regional (5-8 pts)
  { id: 'm-cen-mk', from: 'central', to: 'mong_kok', points: 6 },
  { id: 'm-adm-cw', from: 'admiralty', to: 'chai_wan', points: 6 },
  { id: 'm-tst-kt', from: 'tsim_sha_tsui', to: 'kowloon_tong', points: 6 },
  { id: 'm-mf-dh', from: 'mei_foo', to: 'diamond_hill', points: 7 },
  { id: 'm-np-tko', from: 'north_point', to: 'tko', points: 6 },
  { id: 'm-ty-cen', from: 'tsing_yi', to: 'central', points: 7 },
  { id: 'm-ktown-cwb', from: 'kennedy_town', to: 'causeway_bay', points: 5 },
  { id: 'm-hh-st', from: 'hung_hom', to: 'sha_tin', points: 7 },

  // Medium (9-13 pts)
  { id: 'm-air-cen', from: 'airport', to: 'central', points: 10 },
  { id: 'm-tw-cw', from: 'tsuen_wan', to: 'chai_wan', points: 11 },
  { id: 'm-dis-mk', from: 'disneyland', to: 'mong_kok', points: 10 },
  { id: 'm-op-st', from: 'ocean_park', to: 'sha_tin', points: 11 },
  { id: 'm-tm-tst', from: 'tuen_mun', to: 'tsim_sha_tsui', points: 12 },
  { id: 'm-ss-adm', from: 'sheung_shui', to: 'admiralty', points: 12 },
  { id: 'm-wks-cwb', from: 'wu_kai_sha', to: 'causeway_bay', points: 12 },
  { id: 'm-pl-mf', from: 'po_lam', to: 'mei_foo', points: 11 },
  { id: 'm-yl-kt', from: 'yuen_long', to: 'kowloon_tong', points: 11 },
  { id: 'm-lp-hh', from: 'lohas_park', to: 'hung_hom', points: 10 },

  // Cross-Territory (14-20 pts)
  { id: 'm-air-pl', from: 'airport', to: 'po_lam', points: 18 },
  { id: 'm-tm-cw', from: 'tuen_mun', to: 'chai_wan', points: 19 },
  { id: 'm-tc-ss', from: 'tung_chung', to: 'sheung_shui', points: 19 },
  { id: 'm-air-wks', from: 'airport', to: 'wu_kai_sha', points: 18 },
  { id: 'm-ss-op', from: 'sheung_shui', to: 'ocean_park', points: 16 },
  { id: 'm-tm-lp', from: 'tuen_mun', to: 'lohas_park', points: 20 },
];

export const NBA_ROAD_TRIPS: NbaRoadTrip[] = [
  {
    id: 'rt-island',
    name: '港島線幹線 Island Line',
    cities: ['kennedy_town', 'central', 'causeway_bay', 'chai_wan'],
    bonusPoints: 12,
    description: '連接堅尼地城、中環、銅鑼灣及柴灣。',
  },
  {
    id: 'rt-harbour',
    name: '過海雙雄 Cross-Harbour',
    cities: ['central', 'tsim_sha_tsui', 'mong_kok', 'hung_hom'],
    bonusPoints: 10,
    description: '連接中環、尖沙咀、旺角及紅磡。',
  },
  {
    id: 'rt-airport',
    name: '機場快線之旅 Airport Express',
    cities: ['central', 'tsing_yi', 'airport'],
    bonusPoints: 10,
    description: '連接中環、青衣及香港國際機場。',
  },
  {
    id: 'rt-eastrail',
    name: '東鐵北上線 East Rail',
    cities: ['admiralty', 'kowloon_tong', 'sha_tin', 'sheung_shui'],
    bonusPoints: 12,
    description: '連接金鐘、九龍塘、沙田及上水。',
  },
  {
    id: 'rt-tuenma',
    name: '屯馬大西北 Tuen Ma West',
    cities: ['tuen_mun', 'yuen_long', 'mei_foo', 'nam_cheong'],
    bonusPoints: 10,
    description: '連接屯門、元朗、美孚及南昌。',
  },
  {
    id: 'rt-tko',
    name: '將軍澳海灣線 TKO Line',
    cities: ['north_point', 'yau_tong', 'tko', 'po_lam'],
    bonusPoints: 10,
    description: '連接北角、油塘、將軍澳及寶琳。',
  },
];

export const EVENT_CARD_TEMPLATES: Omit<EventCard, 'id'>[] = [
  {
    type: 'double_points',
    name: '雙倍積分 Double Points',
    description: '下一條成功佔領的路線獲得 2× 基本分數（額外上限 +7 分）。',
    shortEffect: '下條路線 2× 分 (上限 +7)',
  },
  {
    type: 'home_court',
    name: '八達通優惠 Octopus Discount',
    description: '佔領任何連接轉車站的路線時，可少用 1 張車票（最少 1 張）。',
    shortEffect: '轉車站路線少用 1 張車票',
  },
  {
    type: 'overtime_bonus',
    name: '繁忙時間加班車 Peak Hour',
    description: '若你已控制至少 1 條連接轉車站的路線，立即獲得 +4 額外積分。',
    shortEffect: '即時 +4 分 (需有轉車站路線)',
  },
  {
    type: 'road_trip_bonus',
    name: '路線挑戰加碼 Line Bonus',
    description: '下次完成地鐵路線挑戰時額外 +4 分（如已完成過則即時 +3 分）。',
    shortEffect: '路線挑戰 +4 分',
  },
  {
    type: 'wild_card',
    name: '萬能全日通 Wild Day Pass',
    description: '立即獲得 1 張萬能車票 (Wild) 加入手牌。',
    shortEffect: '+1 張萬能車票',
  },
  {
    type: 'fast_break',
    name: '特快直通車 Express Train',
    description: '立即從車票牌庫抽取 2 張車票。',
    shortEffect: '立即抽 2 張車票',
  },
];
