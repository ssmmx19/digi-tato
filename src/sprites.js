// Custom 16x16 & 24x24 Digimon / Tamagotchi V-Pet Pixel Sprite Bank & Renderer

const PALETTE = {
  '.': null,
  K: '#141824', // dark pixel outline
  W: '#ffffff', // pure white
  Y: '#ffe047', // bright yellow
  O: '#ff8a2b', // digi orange
  D: '#c95318', // deep orange shade
  R: '#ff425e', // crimson red
  r: '#a81c36', // dark red
  G: '#4cf082', // bright green
  g: '#209c4d', // deep green
  C: '#5ceeff', // cyan
  B: '#3b8aff', // bright blue
  b: '#234a9e', // deep blue
  P: '#c870ff', // violet purple
  p: '#6e2ea8', // deep purple
  S: '#c9d4e8', // light silver
  s: '#6f7e9c', // steel gray
  M: '#ff96b8', // pink / meat highlight
  m: '#d95370', // meat flesh
  T: '#d9a466', // tan / bone / wood
  t: '#8c5a2b', // dark brown
};

const LCD_PALETTE = {
  '.': null,
  K: '#16200c',
  W: '#8a9e62',
  Y: '#6f854b',
  O: '#3f5228',
  D: '#243314',
  R: '#263616',
  r: '#16200c',
  G: '#586e39',
  g: '#2a3a18',
  C: '#6e8249',
  B: '#384a22',
  b: '#1f2c11',
  P: '#43572a',
  p: '#1e2b10',
  S: '#748a4f',
  s: '#374722',
  M: '#6d8248',
  m: '#364721',
  T: '#667a44',
  t: '#263616',
};

const SPRITES = {
  // === PLAYABLE DOT-MONS (16x16, 2 frames) ===

  // 1. KoroBit (Agumon / Koromon inspired orange pixel dino!)
  korobit: [
    [
      '....KKKKKK......',
      '...KOOOOOOK.....',
      '..KOOOOOOOOK....',
      '..KOOWKOOOOOK...',
      '..KOOKKOOOOOOK..',
      '..KOOOOOOOOOOK..',
      '..KOOOOOOYYYYK..',
      '...KKOOOOOOKKK..',
      '....KOOOOOOK....',
      '...KOOKYYKOOK...',
      '..KOOOKYYKOOOK..',
      '..KK.KOOOOOKKK..',
      '....KOOOKOOOK...',
      '....KOOOKOOOK...',
      '...KWWWK.KWWWK..',
      '...KKKK...KKKK..',
    ],
    [
      '................',
      '....KKKKKK......',
      '...KOOOOOOK.....',
      '..KOOOOOOOOK....',
      '..KOOWKOOOOOK...',
      '..KOOKKOOOOOOK..',
      '..KOOOOOOOOOOK..',
      '..KOOOOOOYYYYK..',
      '...KKOOOOOOKKK..',
      '...KOOOOOOOK....',
      '..KOOOKYYKOOOK..',
      '..KK.KOOOOOK.KK.',
      '...KOOOK..KOOOK.',
      '...KWWWK..KWWWK.',
      '...KKKK....KKKK.',
      '................',
    ],
  ],

  // 2. HornMochi (Gabumon / Tsunomon inspired cyan horned beast!)
  hornmochi: [
    [
      '......KK........',
      '.....KYYK.......',
      '..KK.KYYK.KK....',
      '.KCCKKCCKKCCK...',
      '.KCCCCCCCCCCK...',
      '..KCCWKCCWKCK...',
      '..KCCKKCCKKCK...',
      '..KCCCCCCCCCK...',
      '..KCCWWWWCCCK...',
      '...KKCCCCKKK....',
      '..KBBKWWKBBK....',
      '.KBBBKWWKBBBK...',
      '..KK.KBBK.KK....',
      '....KCCKCCK.....',
      '...KWWK.KWWK....',
      '...KKK...KKK....',
    ],
    [
      '.....KK.........',
      '....KYYK........',
      '.KK.KYYK..KK....',
      '.KCCKKCCKKCCK...',
      '.KCCCCCCCCCCK...',
      '..KCCWKCCWKCK...',
      '..KCCKKCCKKCK...',
      '..KCCCCCCCCCK...',
      '..KCCWWWWCCCK...',
      '...KKCCCCKKK....',
      '.KBBBKWWKBBBK...',
      '.KBB.KWWK.BBK...',
      '..KK.KBBK.KK....',
      '...KCCK..KCCK...',
      '...KWWK..KWWK...',
      '...KKK....KKK...',
    ],
  ],

  // 3. MechaPi (Tamagotchi egg-bot / Mametchi-meets-Hagurumon!)
  mechapi: [
    [
      '.......KK.......',
      '......KYYK......',
      '.......KK.......',
      '....KKKKKKKK....',
      '...KSSSSSSSSK...',
      '..KSSKKKKKKSSK..',
      '..KSKCCKKCCKSK..',
      '..KSKCCKKCCKSK..',
      '..KSSKKKKKKSSK..',
      '.KKSSSOOOOSSSKK.',
      'KCCKSSSSSSSSKCCK',
      '.KKKSSsSSsSSKKK.',
      '...KSSSSSSSSK...',
      '....KKsKKsKK....',
      '....KssKKssK....',
      '....KKKKKKKK....',
    ],
    [
      '......KKKK......',
      '......KCCK......',
      '.......KK.......',
      '....KKKKKKKK....',
      '...KSSSSSSSSK...',
      '..KSSKKKKKKSSK..',
      '..KSKYYKKYYKSK..',
      '..KSKCCKKCCKSK..',
      '..KSSKKKKKKSSK..',
      'KCCKSSOOOOSSKCCK',
      '.KKKSSSSSSSSKKK.',
      '...KSSsSSsSSK...',
      '...KSSSSSSSSK...',
      '...KssK..KssK...',
      '...KKK....KKK...',
      '................',
    ],
  ],

  // === ENEMIES (16x16 & 24x24, 2 frames) ===

  // Glitch Slime (classic V-pet virus blob)
  slime: [
    [
      '................',
      '................',
      '.....KKKKKK.....',
      '...KKPPPPPPKK...',
      '..KPPPPPPPPPPK..',
      '.KPPPWKPPPWKPPK.',
      '.KPPPKKPPPKKPPK.',
      '.KPPPPPPPPPPPPK.',
      '.KPPPpKWWKpPPPK.',
      '.KPPPPppppPPPPK.',
      '.KppPPPPPPPPppK.',
      '..KKppppppppKK..',
      '...KKKKKKKKKK...',
      '................',
      '................',
      '................',
    ],
    [
      '................',
      '................',
      '................',
      '....KKKKKKKK....',
      '..KKPPPPPPPPKK..',
      '.KPPPWKPPPWKPPK.',
      '.KPPPKKPPPKKPPK.',
      '.KPPPPPPPPPPPPK.',
      'KPPPPpKWWKpPPPPK',
      'KPPPPPppppPPPPPK',
      'KpppPPPPPPPPpppK',
      '.KKppppppppppKK.',
      '..KKKKKKKKKKKK..',
      '................',
      '................',
      '................',
    ],
  ],

  // Bit Bat (fast crimson flapping bat)
  bat: [
    [
      '................',
      '.KK..........KK.',
      'KrrK..KKKK..KrrK',
      'KrRK.KRRRRK.KRrK',
      'KrRRKKRRRRKKRRrK',
      '.KrRRYKRRKYRRrK.',
      '..KRRKKRRKKRRK..',
      '...KRRRRRRRRK...',
      '....KRRWWWRK....',
      '....KKrrrrKK....',
      '.....K.KK.K.....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    [
      '................',
      '................',
      '......KKKK......',
      '.....KRRRRK.....',
      '....KRRRRRRK....',
      '...KRYKRRKYRK...',
      '..KKRKKRRKKRKK..',
      '.KrrRRRRRRRRrrK.',
      'KrrRKRRWWWRKRrrK',
      'KrrK.KrrrrK.KrrK',
      '.KK...KKKK...KK.',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  ],

  // Spitter Virus (ranged toxic eye-bug)
  spitter: [
    [
      '.....KKKKKK.....',
      '...KKGGGGGGKK...',
      '..KGGggggggGGK..',
      '.KGGgWWWWWWgGGK.',
      '.KGgWWKRRKWWgGK.',
      '.KGgWWKRRKWWgGK.',
      '.KGGgWWWWWWgGGK.',
      '..KGGggggggGGK..',
      '...KGGGKKGGGK...',
      '..KGGKRRRRKGGK..',
      '..KggKrrrrKggK..',
      '...KK.KKKK.KK...',
      '..KggK....KggK..',
      '..KKK......KKK..',
      '................',
      '................',
    ],
    [
      '.....KKKKKK.....',
      '...KKGGGGGGKK...',
      '..KGGggggggGGK..',
      '.KGGgWWWWWWgGGK.',
      '.KGgWWKYYKWWgGK.',
      '.KGgWWKRRKWWgGK.',
      '.KGGgWWWWWWgGGK.',
      '..KGGgKKKKgGGK..',
      '..KGGKRRRRKGGK..',
      '.KGGKRRRRRRKGGK.',
      '..KggKrrrrKggK..',
      '...KK.KKKK.KK...',
      '...KggK..KggK...',
      '...KKK....KKK...',
      '................',
      '................',
    ],
  ],

  // Armor Golem (heavy tank beetle)
  tank: [
    [
      '....KKKKKKKK....',
      '..KKssSSSSssKK..',
      '.KssSSSSSSSSssK.',
      'KssSSKKKKKKSSssK',
      'KsSSKRRssRRKSSsK',
      'KsSSKssSSssKSSsK',
      'KssSSSSSSSSSSssK',
      'KssSbbbbbbbbSssK',
      'KssSbbBBBBbbSssK',
      'KssSbbbbbbbbSssK',
      '.KssSSSSSSSSssK.',
      '.KssKKssssKKssK.',
      '.KssK.KssK.KssK.',
      '.KKK..KssK..KKK.',
      '......KKKK......',
      '................',
    ],
    [
      '................',
      '....KKKKKKKK....',
      '..KKssSSSSssKK..',
      '.KssSSSSSSSSssK.',
      'KssSSKKKKKKSSssK',
      'KsSSKYYssYYKSSsK',
      'KsSSKssSSssKSSsK',
      'KssSSSSSSSSSSssK',
      'KssSbbbbbbbbSssK',
      'KssSbbBBBBbbSssK',
      'KssSbbbbbbbbSssK',
      '.KssSSSSSSSSssK.',
      '..KKssK..KssKK..',
      '..KssK....KssK..',
      '..KKK......KKK..',
      '................',
    ],
  ],

  // Boom Byte (explosive blinking virus bomb)
  bomber: [
    [
      '.......KK.......',
      '......KYYK......',
      '.......KO.......',
      '....KKKKKKKK....',
      '..KKrrrrrrrrKK..',
      '.KrrRRRRRRRRrrK.',
      'KrrRRYYKKYYRRrrK',
      'KrrRRKKRRKKRRrrK',
      'KrrRRRRRRRRRRrrK',
      'KrrRRKWWWWKRRrrK',
      '.KrrRRKKKKRRrrK.',
      '..KKrrrrrrrrKK..',
      '....KKKKKKKK....',
      '....KrrKKrrK....',
      '....KKK..KKK....',
      '................',
    ],
    [
      '......KWWK......',
      '.....KYYYYK.....',
      '......KOO.......',
      '....KKKKKKKK....',
      '..KKOOOOOOOOKK..',
      '.KOOYYYYYYYYOOK.',
      'KOOYYWWKKWWYYOOK',
      'KOOYYKKYYKKYYOOK',
      'KOOYYYYYYYYYYOOK',
      'KOOYYKRRRRKYYOOK',
      '.KOOYYKKKKYYOOK.',
      '..KKOOOOOOOOKK..',
      '....KKKKKKKK....',
      '...KrrK..KrrK...',
      '...KKK....KKK...',
      '................',
    ],
  ],

  // Wave 10 Boss: Dark Overlord (24x24 epic pixel digital dragon/virus!)
  boss: [
    [
      '..KK................KK..',
      '.KYYK..............KYYK.',
      '.KYYKK....KKKK....KKYYK.',
      '..KppKK..KppppK..KKppK..',
      '...KpppKKppppppKKpppK...',
      '....KppppPPPPPPppppK....',
      '...KpppPPPPPPPPPPpppK...',
      '..KppPPKWWKPPKWWKPPppK..',
      '..KppPPKRRKPPKRRKPPppK..',
      '..KppPPPPPPPPPPPPPPppK..',
      '.KpppPPppKWWWWKppPPpppK.',
      'KppK.KppPKrrrrKPppK.KppK',
      'KpK..KpppKKKKKKpppK..KpK',
      'KK..KppppPPRRPPppppK..KK',
      '...KpppPPPRRRRPPPpppK...',
      '..KpppPPPRRYYRRPPPpppK..',
      '..KppPPPPRRRRRRPPPPppK..',
      '...KpppPPPPRRPPPPpppK...',
      '....KKppppPPPPppppKK....',
      '.....KppppK..KppppK.....',
      '....KppppK....KppppK....',
      '....KWWWK......KWWWK....',
      '....KKKK........KKKK....',
      '........................',
    ],
    [
      '.KK..................KK.',
      'KYYK................KYYK',
      'KYYKK.....KKKK.....KKYYK',
      '.KppKK...KppppK...KKppK.',
      '..KpppKKKppppppKKKpppK..',
      '...KppppPPPPPPPPppppK...',
      '..KpppPPPPPPPPPPPPpppK..',
      '..KppPPKYYKPPKYYKPPppK..',
      '..KppPPKRRKPPKRRKPPppK..',
      '..KppPPPPPPPPPPPPPPppK..',
      'KppppPPppKWWWWKppPPppppK',
      'KpK..KppPKRRRRKPppK..KpK',
      'KK...KpppKKKKKKpppK...KK',
      '....KppppPPRRPPppppK....',
      '...KpppPPPRRRRPPPpppK...',
      '..KpppPPPRRWWWRPPPpppK..',
      '..KppPPPPRRRRRRPPPPppK..',
      '...KpppPPPPRRPPPPpppK...',
      '....KKppppPPPPppppKK....',
      '....KppppK....KppppK....',
      '...KppppK......KppppK...',
      '...KWWWK........KWWWK...',
      '...KKKK..........KKKK...',
      '........................',
    ],
  ],

  // === WEAPONS (12x12 pixel icons) ===
  w_fire_shot: [[
    '............',
    '......KK....',
    '.....KOOK...',
    '....KOOYOK..',
    '...KOYYYYK..',
    '..KOOYWWYOK.',
    '.KssKOOOOOK.',
    'KssSKKOOKK..',
    'KssSKKK.....',
    '.KKK........',
    '............',
    '............',
  ]],
  w_pixel_claw: [[
    '.......KK...',
    '......KWWK..',
    '....KKWWK...',
    '...KWWKK.KK.',
    '..KWWK..KWWK',
    '.KSSK..KWWK.',
    'KssK..KSSK..',
    '.KK..KssK...',
    '..KKKssK....',
    '.KRRRRK.....',
    '..KKKK......',
    '............',
  ]],
  w_volt_chip: [[
    '....KKKK....',
    '..KKCCCCKK..',
    '.KCCYYYYCCK.',
    '.KCYKKKKYCK.',
    '.KCYYWWYYCK.',
    '.KCCKYYKCCK.',
    '.KCCKYKCCCK.',
    '.KCCYYYYCCK.',
    '..KKCCCCKK..',
    '....KssK....',
    '....KKKK....',
    '............',
  ]],
  w_data_scatter: [[
    '............',
    '............',
    '.....KKKKKK.',
    '..KKKssssSSK',
    '.KssSBBBBCCK',
    'KssSKKKKKKKK',
    'KttK.KssK...',
    'KttK..KK....',
    '.KK.........',
    '............',
    '............',
    '............',
  ]],
  w_bit_boomerang: [[
    '....KKKK....',
    '..KKCCCCKK..',
    '.KCCWWWWCCK.',
    'KCCWKKKKWCCK',
    'KCWK.KK.KWCK',
    'KCWK.KY.KWCK',
    'KCWK.KK.KWCK',
    'KCCWKKKKWCCK',
    '.KCCWWWWCCK.',
    '..KKCCCCKK..',
    '....KKKK....',
    '............',
  ]],
  w_guard_bit: [[
    '..KKKKKKKK..',
    '.KBBBBBBBBK.',
    'KBBCCCCCCBBK',
    'KBCWWWWWWCBK',
    'KBCWBBBBWCBK',
    'KBCWBBBBWCBK',
    'KBCWWWWWWCBK',
    '.KBBCCCCBBK.',
    '..KBBBBBBK..',
    '...KBBBBK...',
    '....KKKK....',
    '............',
  ]],
  w_laser_cannon: [[
    '............',
    '............',
    '..KKKKKKKKK.',
    '.KSSPPPPPPPK',
    'KSSPPCCCCCCK',
    'KssPPWWWWWWK',
    '.KSSPPPPPPPK',
    '..KKKKKssKK.',
    '......KssK..',
    '.......KK...',
    '............',
    '............',
  ]],

  // === PICKUPS & SHOP ITEM ICONS (12x12) ===
  i_bit: [[
    '....KKKK....',
    '...KYYYYK...',
    '..KYYWWYYK..',
    '.KYYWYYWYYK.',
    '.KYYWYYWYYK.',
    '.KYYWOOYYYK.',
    '..KYYOOYYK..',
    '...KOOOOYK..',
    '....KKKK....',
    '............',
    '............',
    '............',
  ]],
  i_meat: [[
    '............',
    '....KKKK....',
    '..KKmmmmKK..',
    '.KmmMMMMmmK.',
    'KmmMMmmMMmmK',
    'KmmmmmmmmmK.',
    'KmmrrrrrmmKK',
    '.KrrrrrrKWWK',
    '..KKKKKKKWK.',
    '........KKK.',
    '............',
    '............',
  ]],
  i_pill: [[
    '....KKKK....',
    '...KRRRRK...',
    '..KRRWWRRK..',
    '..KRRRRRRK..',
    '..KKKKKKKK..',
    '..KWWWWWWK..',
    '..KWWCCWWK..',
    '..KWWWWWWK..',
    '...KWWWWK...',
    '....KKKK....',
    '............',
    '............',
  ]],
  i_chip: [[
    '..K.K..K.K..',
    '.KKKKKKKKKK.',
    'KssPPPPPPssK',
    '.KPPCCCCPPK.',
    'KssPCWWCPssK',
    '.KPPCCCCPPK.',
    'KssPPPPPPssK',
    '.KKKKKKKKKK.',
    '..K.K..K.K..',
    '............',
    '............',
    '............',
  ]],
  i_lens: [[
    '...KKKKKK...',
    '..KCCCCCCK..',
    '.KCCWWWWCCK.',
    '.KCWWCCWWCK.',
    '.KCCWWWWCCK.',
    '..KCCCCCCK..',
    '...KKKKKK...',
    '......KssK..',
    '.......KssK.',
    '........KK..',
    '............',
    '............',
  ]],
  i_shield: [[
    '..KKKKKKKK..',
    '.KssSSSSssK.',
    'KsSSGGGGSSsK',
    'KsSGGWWGGSsK',
    'KsSGGGGGGSsK',
    '.KsSSGGSSsK.',
    '..KssSSssK..',
    '...KssssK...',
    '....KKKK....',
    '............',
    '............',
    '............',
  ]],
  i_magnet: [[
    '..KK....KK..',
    '.KWWK..KWWK.',
    '.KWWK..KWWK.',
    '.KRRK..KBBK.',
    '.KRRK..KBBK.',
    '.KRRK..KBBK.',
    '.KRRKKKKBBK.',
    '..KRRRRBBK..',
    '...KKKKKK...',
    '............',
    '............',
    '............',
  ]],
  i_egg: [[
    '....KKKK....',
    '...KWWWWK...',
    '..KWWGGWWK..',
    '.KWWGGGGWWK.',
    '.KWWWWWWWWK.',
    '.KWWCCCCWWK.',
    '.KWWCCCCWWK.',
    '..KWWWWWWK..',
    '...KWWWWK...',
    '....KKKK....',
    '............',
    '............',
  ]],
  i_bug: [[
    '..K......K..',
    '...KK..KK...',
    '..KRRRRRRK..',
    '.KRRKWWKRRK.',
    'KRRRRRRRRRRK',
    '.KrrRRRRrrK.',
    'K.KrrrrrrK.K',
    '...KrrrrK...',
    '..K..KK..K..',
    '............',
    '............',
    '............',
  ]],
  i_battery: [[
    '....KKKK....',
    '...KssssK...',
    '..KKKKKKKK..',
    '..KGGGGGGK..',
    '..KGGGGGGK..',
    '..KYYYYYYK..',
    '..KGGGGGGK..',
    '..KGGGGGGK..',
    '..KKKKKKKK..',
    '............',
    '............',
    '............',
  ]],
  i_boots: [[
    '....KKKK....',
    '...KBBBBK...',
    '...KBCCBK...',
    '...KBBBBK...',
    '..KBBBBBBK..',
    '.KBBBBYYYYK.',
    'KBBBBBBBBBK.',
    'KWWWWWWWWWK.',
    '.KKKKKKKKK..',
    '............',
    '............',
    '............',
  ]],
  i_fan: [[
    '....KKKK....',
    '...KCCCCK...',
    '.KKKCCCCKKK.',
    'KCCCKWWKCCCK',
    'KCCCKWWKCCCK',
    '.KKKCCCCKKK.',
    '...KCCCCK...',
    '....KKKK....',
    '............',
    '............',
    '............',
    '............',
  ]],
  i_crate: [[
    '.KKKKKKKKKK.',
    'KOOOOOOOOOOK',
    'KOTTTKKTTTOK',
    'KOTKYYYYKTOK',
    'KOTKYWWYKTOK',
    'KOTKYYYYKTOK',
    'KOTTTKKTTTOK',
    'KOOOOOOOOOOK',
    '.KKKKKKKKKK.',
    '............',
    '............',
    '............',
  ]],
  i_crown: [[
    '............',
    '.K...KK...K.',
    'KYK.KYYK.KYK',
    'KYYKKYYKKYYK',
    'KYYYYYYYYYYK',
    'KYYRYYYYRYYK',
    'KYYYYYYYYYYK',
    'KOOOOOOOOOOK',
    '.KKKKKKKKKK.',
    '............',
    '............',
    '............',
  ]],
};

const cache = new Map();

function bakeSprite(key, frameIdx, lcdMode, flashWhite) {
  const cacheKey = `${key}_${frameIdx}_${lcdMode ? 1 : 0}_${flashWhite ? 1 : 0}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  const frames = SPRITES[key] || SPRITES.i_bit;
  const grid = frames[frameIdx % frames.length];
  const h = grid.length;
  const w = grid[0].length;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const pal = lcdMode ? LCD_PALETTE : PALETTE;

  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      const color = pal[ch];
      if (!color) continue;
      ctx.fillStyle = flashWhite ? (lcdMode ? '#c2d692' : '#ffffff') : color;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  cache.set(cacheKey, c);
  return c;
}

export function drawSprite(ctx, key, x, y, size, opts = {}) {
  const {
    frame = 0,
    flipX = false,
    rotation = 0,
    lcdMode = false,
    flash = false,
    alpha = 1,
  } = opts;
  const img = bakeSprite(key, frame, lcdMode, flash);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));
  if (rotation) ctx.rotate(rotation);
  if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(img, -size / 2, -size / 2, size, size);
  ctx.restore();
}

export function renderIconToCanvas(canvas, key, lcdMode = false, frame = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  const img = bakeSprite(key, frame, lcdMode, false);
  const pad = Math.floor(canvas.width * 0.08);
  const drawSize = canvas.width - pad * 2;
  ctx.drawImage(img, pad, pad, drawSize, drawSize);
}
