// Game Data: Starter Dot-Mons, Weapons, Synergies, Shop Items, Level-Up Upgrades, Wave Table

export const TIER_NAMES = ['', 'I', 'II', 'III', 'IV'];
export const TIER_MULT = [0, 1, 1.48, 2.1, 3.0];

export const BASE_STATS = {
  maxHp: 18,
  hpRegen: 0,
  lifeSteal: 0,
  damagePct: 0,
  meleeDmg: 0,
  rangedDmg: 0,
  atkSpdPct: 0,
  critPct: 5,
  range: 0,
  armor: 0,
  dodgePct: 0,
  speedPct: 0,
  luck: 0,
  harvesting: 5,
  pickupRange: 96,
};

export const STAT_META = [
  { key: 'maxHp', label: '최대 체력', suffix: '' },
  { key: 'hpRegen', label: 'HP 재생', suffix: '' },
  { key: 'lifeSteal', label: '흡혈', suffix: '%' },
  { key: 'damagePct', label: '피해량', suffix: '%' },
  { key: 'meleeDmg', label: '근접 피해', suffix: '' },
  { key: 'rangedDmg', label: '원거리 피해', suffix: '' },
  { key: 'atkSpdPct', label: '공격 속도', suffix: '%' },
  { key: 'critPct', label: '치명타', suffix: '%' },
  { key: 'range', label: '사거리', suffix: '' },
  { key: 'armor', label: '방어력', suffix: '' },
  { key: 'dodgePct', label: '회피율', suffix: '%' },
  { key: 'speedPct', label: '이동 속도', suffix: '%' },
  { key: 'harvesting', label: '비트 수확', suffix: '' },
  { key: 'luck', label: '행운', suffix: '' },
];

export const CHARACTERS = [
  {
    id: 'korobit',
    name: '코로비트',
    role: '밸런스 파이터',
    sprite: 'korobit',
    startWeapon: 'fire_shot',
    traitText: '최대 체력 +4, 피해량 +10%, 근접 피해 +2. 초보자도 안정적으로 키우기 좋은 만능형 도트몬.',
    bonusStats: { maxHp: 4, damagePct: 10, meleeDmg: 2 },
  },
  {
    id: 'hornmochi',
    name: '뿔모치',
    role: '고속 치명타형',
    sprite: 'hornmochi',
    startWeapon: 'pixel_claw',
    traitText: '이동 속도 +12%, 공격 속도 +15%, 치명타 +10%, 회피율 +8%, 최대 체력 -2. 빠른 기동력과 크리티컬 특화.',
    bonusStats: { speedPct: 12, atkSpdPct: 15, critPct: 10, dodgePct: 8, maxHp: -2 },
  },
  {
    id: 'mechapi',
    name: '메카삐',
    role: '방어·수확 탱커',
    sprite: 'mechapi',
    startWeapon: 'volt_chip',
    traitText: '방어력 +3, 사거리 +25, 비트 수확 +10, 이동 속도 -4%. 단단한 방화벽과 빠른 상점 성장 특화.',
    bonusStats: { armor: 3, range: 25, harvesting: 10, speedPct: -4 },
  },
];

export const WEAPONS = {
  fire_shot: {
    id: 'fire_shot',
    name: '파이어볼 런처',
    sprite: 'w_fire_shot',
    kind: 'ranged',
    tags: ['화염', '원거리'],
    baseDmg: 9,
    scaleStat: 'rangedDmg',
    scaleRatio: 1.0,
    cooldown: 0.72,
    range: 270,
    critMult: 1.8,
    knockback: 70,
    projSpeed: 460,
    projColor: '#ff7a2b',
    basePrice: 16,
    desc: '화염 픽셀 탄환을 빠르게 발사합니다.',
  },
  pixel_claw: {
    id: 'pixel_claw',
    name: '픽셀 클로',
    sprite: 'w_pixel_claw',
    kind: 'melee',
    tags: ['근접', '야수'],
    baseDmg: 12,
    scaleStat: 'meleeDmg',
    scaleRatio: 1.15,
    cooldown: 0.64,
    range: 105,
    critMult: 2.0,
    knockback: 145,
    projColor: '#ffe047',
    basePrice: 15,
    desc: '전방 넓은 범위를 할퀴어 여러 적을 밀쳐냅니다.',
  },
  volt_chip: {
    id: 'volt_chip',
    name: '볼트 칩',
    sprite: 'w_volt_chip',
    kind: 'zap',
    tags: ['디지털', '원거리'],
    baseDmg: 8,
    scaleStat: 'rangedDmg',
    scaleRatio: 0.85,
    cooldown: 0.88,
    range: 255,
    critMult: 1.7,
    knockback: 45,
    bounces: 2,
    projColor: '#5ceeff',
    basePrice: 18,
    desc: '가장 가까운 적에게 전격을 쏘고 주변 적에게 연쇄 전파합니다.',
  },
  data_scatter: {
    id: 'data_scatter',
    name: '데이터 샷건',
    sprite: 'w_data_scatter',
    kind: 'shotgun',
    tags: ['원거리', '디지털'],
    baseDmg: 6,
    scaleStat: 'rangedDmg',
    scaleRatio: 0.65,
    cooldown: 1.05,
    range: 220,
    critMult: 1.75,
    knockback: 110,
    pellets: 4,
    projSpeed: 500,
    projColor: '#4cb8ff',
    basePrice: 19,
    desc: '부채꼴로 데이터 산탄 4발을 퍼부어 무리를 제압합니다.',
  },
  bit_boomerang: {
    id: 'bit_boomerang',
    name: '비트 부메랑',
    sprite: 'w_bit_boomerang',
    kind: 'boomerang',
    tags: ['관통', '디지털'],
    baseDmg: 10,
    scaleStat: 'meleeDmg',
    scaleRatio: 0.8,
    cooldown: 1.18,
    range: 270,
    critMult: 1.9,
    knockback: 60,
    projSpeed: 560,
    projColor: '#5ceeff',
    basePrice: 20,
    desc: '적을 관통하고 되돌아오며 왕복 피해를 주는 회전 디스크입니다.',
  },
  guard_bit: {
    id: 'guard_bit',
    name: '실드 오비터',
    sprite: 'w_guard_bit',
    kind: 'shield',
    tags: ['근접', '방어'],
    baseDmg: 11,
    scaleStat: 'armor',
    scaleRatio: 1.6,
    cooldown: 0.92,
    range: 100,
    critMult: 1.6,
    knockback: 210,
    projColor: '#69c2ff',
    basePrice: 18,
    desc: '방어력에 비례해 강해지는 충격파로 주변 적을 강하게 밀어냅니다.',
  },
  laser_cannon: {
    id: 'laser_cannon',
    name: '레이저 캐논',
    sprite: 'w_laser_cannon',
    kind: 'laser',
    tags: ['관통', '원거리'],
    baseDmg: 18,
    scaleStat: 'rangedDmg',
    scaleRatio: 1.2,
    cooldown: 1.38,
    range: 340,
    critMult: 2.2,
    knockback: 80,
    projColor: '#d978ff',
    basePrice: 24,
    desc: '일직선의 모든 적을 꿰뚫는 고출력 디지털 레이저 빔을 발사합니다.',
  },
};

export const WEAPON_LIST = Object.values(WEAPONS);

export const SYNERGIES = {
  근접: {
    2: { armor: 1, maxHp: 3, text: '방어 +1, 체력 +3' },
    4: { armor: 2, maxHp: 6, meleeDmg: 3, text: '방어 +2, 체력 +6, 근접 +3' },
    6: { armor: 4, maxHp: 12, meleeDmg: 6, text: '방어 +4, 체력 +12, 근접 +6' },
  },
  원거리: {
    2: { range: 20, atkSpdPct: 6, text: '사거리 +20, 공속 +6%' },
    4: { range: 45, atkSpdPct: 14, rangedDmg: 2, text: '사거리 +45, 공속 +14%, 원거리 +2' },
    6: { range: 80, atkSpdPct: 24, rangedDmg: 5, text: '사거리 +80, 공속 +24%, 원거리 +5' },
  },
  디지털: {
    2: { critPct: 6, harvesting: 5, text: '치명타 +6%, 수확 +5' },
    4: { critPct: 14, harvesting: 12, luck: 10, text: '치명타 +14%, 수확 +12, 행운 +10' },
    6: { critPct: 24, harvesting: 22, luck: 20, text: '치명타 +24%, 수확 +22, 행운 +20' },
  },
  화염: {
    2: { damagePct: 8, text: '피해량 +8%' },
    4: { damagePct: 18, critPct: 8, text: '피해량 +18%, 치명타 +8%' },
    6: { damagePct: 32, critPct: 16, text: '피해량 +32%, 치명타 +16%' },
  },
  관통: {
    2: { damagePct: 6, range: 20, text: '피해량 +6%, 사거리 +20' },
    4: { damagePct: 15, range: 45, text: '피해량 +15%, 사거리 +45' },
    6: { damagePct: 26, range: 75, text: '피해량 +26%, 사거리 +75' },
  },
  방어: {
    2: { armor: 2, hpRegen: 2, text: '방어 +2, 재생 +2' },
    4: { armor: 4, hpRegen: 5, maxHp: 8, text: '방어 +4, 재생 +5, 체력 +8' },
    6: { armor: 7, hpRegen: 9, maxHp: 16, text: '방어 +7, 재생 +9, 체력 +16' },
  },
  야수: {
    2: { speedPct: 6, lifeSteal: 4, text: '이속 +6%, 흡혈 +4%' },
    4: { speedPct: 12, lifeSteal: 9, atkSpdPct: 10, text: '이속 +12%, 흡혈 +9%, 공속 +10%' },
    6: { speedPct: 20, lifeSteal: 15, atkSpdPct: 20, text: '이속 +20%, 흡혈 +15%, 공속 +20%' },
  },
};

export const ITEMS = [
  {
    id: 'pixel_meat',
    name: '픽셀 고기 덩어리',
    sprite: 'i_meat',
    tier: 1,
    price: 16,
    effects: { maxHp: 5, hpRegen: 2 },
  },
  {
    id: 'v_pill',
    name: '비타민 알약',
    sprite: 'i_pill',
    tier: 1,
    price: 18,
    effects: { atkSpdPct: 12 },
  },
  {
    id: 'overclock_chip',
    name: '오버클럭 칩',
    sprite: 'i_chip',
    tier: 2,
    price: 26,
    effects: { damagePct: 14, atkSpdPct: 8, armor: -1 },
  },
  {
    id: 'crit_lens',
    name: '크리티컬 렌즈',
    sprite: 'i_lens',
    tier: 2,
    price: 24,
    effects: { critPct: 10, range: 25 },
  },
  {
    id: 'firewall_shell',
    name: '방화벽 쉘',
    sprite: 'i_shield',
    tier: 2,
    price: 25,
    effects: { armor: 3, maxHp: 4, speedPct: -3 },
  },
  {
    id: 'bit_magnet',
    name: '데이터 자석',
    sprite: 'i_magnet',
    tier: 1,
    price: 17,
    effects: { pickupRange: 38, harvesting: 8 },
  },
  {
    id: 'digi_egg',
    name: '행운의 디지알',
    sprite: 'i_egg',
    tier: 2,
    price: 24,
    effects: { luck: 18, harvesting: 10 },
  },
  {
    id: 'drain_bug',
    name: '드레인 버그',
    sprite: 'i_bug',
    tier: 2,
    price: 26,
    effects: { lifeSteal: 6, damagePct: 6, hpRegen: -1 },
  },
  {
    id: 'backup_battery',
    name: '백업 배터리',
    sprite: 'i_battery',
    tier: 3,
    price: 46,
    effects: { maxHp: 8, hpRegen: 3 },
  },
  {
    id: 'turbo_boots',
    name: '터보 부츠',
    sprite: 'i_boots',
    tier: 2,
    price: 28,
    effects: { speedPct: 9, dodgePct: 5 },
  },
  {
    id: 'cooling_fan',
    name: '쿨링 팬',
    sprite: 'i_fan',
    tier: 3,
    price: 44,
    effects: { atkSpdPct: 14, dodgePct: 6 },
  },
  {
    id: 'melee_core',
    name: '파워 기어',
    sprite: 'i_chip',
    tier: 2,
    price: 29,
    effects: { meleeDmg: 3, maxHp: 3 },
  },
  {
    id: 'ranged_scope',
    name: '도트 조준경',
    sprite: 'i_lens',
    tier: 2,
    price: 29,
    effects: { rangedDmg: 3, range: 25 },
  },
  {
    id: 'digi_crown',
    name: '황금 디지 크라운',
    sprite: 'i_crown',
    tier: 4,
    price: 78,
    effects: { damagePct: 14, critPct: 10, luck: 14, harvesting: 12 },
  },
];

export const LEVELUP_POOL = [
  { id: 'lu_hp', name: '체력 증폭', sprite: 'i_meat', stat: 'maxHp', values: [3, 6, 9, 13] },
  { id: 'lu_regen', name: '자가 복구', sprite: 'i_battery', stat: 'hpRegen', values: [2, 3, 5, 7] },
  { id: 'lu_lifesteal', name: '데이터 흡수', sprite: 'i_bug', stat: 'lifeSteal', values: [3, 5, 7, 10] },
  { id: 'lu_dmg', name: '출력 강화', sprite: 'i_chip', stat: 'damagePct', values: [6, 10, 15, 22] },
  { id: 'lu_melee', name: '근접 모듈', sprite: 'w_pixel_claw', stat: 'meleeDmg', values: [2, 4, 6, 9] },
  { id: 'lu_ranged', name: '사격 모듈', sprite: 'w_fire_shot', stat: 'rangedDmg', values: [2, 4, 6, 9] },
  { id: 'lu_atkspd', name: '클럭 부스트', sprite: 'i_pill', stat: 'atkSpdPct', values: [7, 12, 18, 25] },
  { id: 'lu_crit', name: '급소 탐색', sprite: 'i_lens', stat: 'critPct', values: [5, 8, 12, 17] },
  { id: 'lu_armor', name: '장갑 코팅', sprite: 'i_shield', stat: 'armor', values: [1, 2, 3, 5] },
  { id: 'lu_dodge', name: '잔상 회피', sprite: 'i_fan', stat: 'dodgePct', values: [4, 7, 10, 14] },
  { id: 'lu_speed', name: '부스터 튜닝', sprite: 'i_boots', stat: 'speedPct', values: [5, 8, 12, 16] },
  { id: 'lu_harvest', name: '비트 채굴', sprite: 'i_egg', stat: 'harvesting', values: [6, 10, 15, 22] },
];

export function formatEffectsHtml(effects) {
  return Object.entries(effects)
    .map(([key, val]) => {
      const meta = STAT_META.find((m) => m.key === key);
      const label = meta ? meta.label : key === 'pickupRange' ? '자석 범위' : key;
      const suffix = meta ? meta.suffix : '';
      const sign = val > 0 ? '+' : '';
      const cls = val >= 0 ? 'stat-pos' : 'stat-neg';
      return `<div class="${cls}">${label} ${sign}${val}${suffix}</div>`;
    })
    .join('');
}

export function getWaveConfig(wave) {
  const isBossWave = wave > 0 && wave % 10 === 0;
  const duration = isBossWave ? (wave >= 20 ? 75 : 65) : Math.min(55, 22 + (wave - 1) * 2);

  // Much livelier monster density ramp from Wave 1 -> 10 -> 20!
  const spawnInterval = Math.max(0.2, 0.80 - (wave - 1) * 0.045);
  const batchSize =
    wave >= 16 ? 6 :
    wave >= 12 ? 5 :
    wave >= 8 ? 4 :
    wave >= 5 ? 3 :
    wave >= 2 ? 2 : 1;
  const initialBurst = Math.min(18, 4 + wave);
  const maxEnemies = Math.min(175, 34 + wave * 9);

  // NO invisible HP/DMG scaling on Waves 1..20! Tougher waves come from NEW stronger monster species!
  // Only Endless mode (Wave 21+) applies gentle scaling after all 10 species are introduced.
  const endlessScale = wave > 20 ? 1 + (wave - 20) * 0.14 : 1;

  // Curated species roster by wave (old monsters stay at exact fixed power; new monsters bring new threats!)
  const pool = [];
  if (wave === 1) {
    pool.push('slime');
  } else if (wave === 2) {
    pool.push('slime', 'slime', 'bat', 'bat');
  } else if (wave === 3) {
    pool.push('slime', 'bat', 'bat', 'spitter', 'spitter');
  } else if (wave === 4) {
    pool.push('slime', 'bat', 'spitter', 'spitter', 'tank');
  } else if (wave === 5) {
    pool.push('bat', 'spitter', 'tank', 'bomber', 'bomber');
  } else if (wave === 6) {
    pool.push('bat', 'spitter', 'tank', 'tank', 'bomber', 'bomber');
  } else if (wave === 7) {
    // New species: Tri-Eye (3-way fan shooter!)
    pool.push('bat', 'spitter', 'tank', 'bomber', 'tri_eye', 'tri_eye');
  } else if (wave === 8) {
    pool.push('bat', 'tank', 'bomber', 'tri_eye', 'tri_eye', 'spitter');
  } else if (wave === 9) {
    // New species: Cyber Wolf (fast relentless hunter!)
    pool.push('tank', 'bomber', 'tri_eye', 'tri_eye', 'cyber_wolf', 'cyber_wolf');
  } else if (wave === 10) {
    // Mid-Boss Wave + active minion pressure!
    pool.push('bat', 'bomber', 'tri_eye', 'cyber_wolf');
  } else if (wave === 11) {
    pool.push('tank', 'bomber', 'tri_eye', 'cyber_wolf', 'cyber_wolf');
  } else if (wave <= 13) {
    // New species: Mecha Kabuto (heavy armored beetle tank!)
    pool.push('bomber', 'tri_eye', 'cyber_wolf', 'mecha_beetle', 'mecha_beetle');
  } else if (wave <= 15) {
    // New species: Nova Squid (6-way cosmic orb ring!)
    pool.push('tri_eye', 'cyber_wolf', 'mecha_beetle', 'nova_squid', 'nova_squid', 'bomber');
  } else {
    // Wave 16-20+: New species: Reaper Byte (elite high-damage slasher!)
    pool.push('cyber_wolf', 'mecha_beetle', 'nova_squid', 'nova_squid', 'reaper_byte', 'reaper_byte', 'bomber');
  }

  return {
    wave,
    duration,
    spawnInterval,
    batchSize,
    initialBurst,
    hpMult: endlessScale,
    dmgMult: endlessScale,
    pool,
    isBossWave,
    maxEnemies,
  };
}
