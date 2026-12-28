// Core 60fps Brotato-Style Arena Combat Engine for DIGI-TATO

import {
  BASE_STATS,
  CHARACTERS,
  ITEMS,
  LEVELUP_POOL,
  SYNERGIES,
  TIER_MULT,
  WEAPONS,
  WEAPON_LIST,
  getWaveConfig,
} from './data.js';
import { drawSprite } from './sprites.js';
import { audio } from './audio.js';

export const ARENA_W = 1920;
export const ARENA_H = 1280;
const VIEW_W = 860;
const VIEW_H = 540;

const ENEMY_SPECS = {
  // === FIXED-STAT MONSTER SPECIES (Wave 1 -> Wave 20) ===
  // Old species NEVER scale up invisibly; tougher waves introduce NEW stronger species!
  slime: {
    sprite: 'slime', hp: 16, speed: 112, dmg: 4, radius: 16, size: 36, bits: 2, xp: 2, kbRes: 0.95,
    atkStyle: 'lunge', atkRange: 50, strikeDist: 28, strikeRadius: 28, windup: 0.36, atkCd: 1.05, lunge: 165,
  },
  bat: {
    sprite: 'bat', hp: 14, speed: 178, dmg: 5, radius: 14, size: 34, bits: 2, xp: 2, kbRes: 1.1,
    atkStyle: 'lunge', atkRange: 64, strikeDist: 36, strikeRadius: 26, windup: 0.28, atkCd: 0.88, lunge: 225,
  },
  spitter: {
    sprite: 'spitter', hp: 26, speed: 96, dmg: 6, radius: 16, size: 38, bits: 3, xp: 3, kbRes: 0.85,
    atkStyle: 'ranged', atkRange: 490, windup: 0.34, atkCd: 1.75, bulletSpeed: 265,
  },
  tank: {
    sprite: 'tank', hp: 85, speed: 82, dmg: 9, radius: 22, size: 48, bits: 5, xp: 4, kbRes: 0.28,
    atkStyle: 'slam', atkRange: 66, strikeDist: 0, strikeRadius: 70, windup: 0.56, atkCd: 1.6, lunge: 0,
  },
  bomber: {
    sprite: 'bomber', hp: 34, speed: 138, dmg: 11, radius: 16, size: 38, bits: 4, xp: 4, kbRes: 0.8,
    atkStyle: 'bomb', atkRange: 76, strikeRadius: 88, windup: 0.56, atkCd: 1.0,
  },
  // Wave 7+: Tri-Eye — ALWAYS fires 3-way fan!
  tri_eye: {
    sprite: 'tri_eye', hp: 58, speed: 94, dmg: 8, radius: 18, size: 42, bits: 5, xp: 5, kbRes: 0.72,
    atkStyle: 'ranged_fan', atkRange: 520, windup: 0.38, atkCd: 1.95, bulletSpeed: 260,
  },
  // Wave 9+: Cyber Wolf — ultra-fast hunter with snappy long lunge!
  cyber_wolf: {
    sprite: 'cyber_wolf', hp: 78, speed: 196, dmg: 11, radius: 17, size: 42, bits: 6, xp: 5, kbRes: 0.78,
    atkStyle: 'lunge', atkRange: 76, strikeDist: 44, strikeRadius: 30, windup: 0.26, atkCd: 0.82, lunge: 270,
  },
  // Wave 12+: Mecha Kabuto — super-armored heavy beetle tank!
  mecha_beetle: {
    sprite: 'mecha_beetle', hp: 210, speed: 92, dmg: 14, radius: 25, size: 54, bits: 9, xp: 8, kbRes: 0.14,
    atkStyle: 'slam', atkRange: 76, strikeDist: 0, strikeRadius: 82, windup: 0.54, atkCd: 1.45, lunge: 0,
  },
  // Wave 14+: Nova Squid — cosmic ranged turret firing 6-way orb ring!
  nova_squid: {
    sprite: 'nova_squid', hp: 130, speed: 86, dmg: 11, radius: 19, size: 44, bits: 8, xp: 7, kbRes: 0.65,
    atkStyle: 'ranged_ring', atkRange: 520, windup: 0.42, atkCd: 2.25, bulletSpeed: 240,
  },
  // Wave 16+: Reaper Byte — elite fast high-damage crimson scythe slasher!
  reaper_byte: {
    sprite: 'reaper_byte', hp: 165, speed: 174, dmg: 16, radius: 19, size: 46, bits: 10, xp: 9, kbRes: 0.45,
    atkStyle: 'lunge', atkRange: 84, strikeDist: 48, strikeRadius: 36, windup: 0.3, atkCd: 0.9, lunge: 280,
  },
  boss: {
    sprite: 'boss', hp: 2600, speed: 132, dmg: 16, radius: 38, size: 94, bits: 75, xp: 60, kbRes: 0.02,
    atkStyle: 'boss', atkRange: 105, strikeRadius: 112, windup: 0.44, atkCd: 1.1,
  },
};

let uidCounter = 1;
const nextUid = () => uidCounter++;

export class GameEngine {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cb = callbacks;

    this.state = 'title'; // title | playing | wave_ending | levelup | shop | paused | victory | gameover
    this.lcdMode = false;
    this.manualAim = false;

    this.keys = new Set();
    this.mouseScreen = { x: 0, y: 0 };
    this.mouseWorld = { x: ARENA_W / 2, y: ARENA_H / 2 };

    // Smooth Brotato-style follow camera (only part of the arena is visible!)
    this.cam = { x: ARENA_W / 2, y: ARENA_H / 2, ox: 0, oy: 0, scale: 1 };

    this.resetRun('korobit');
    this.bindInput();
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'spacebar'].includes(k)) {
        e.preventDefault();
      }
      if (k === 'escape' || k === 'p') {
        if (this.state === 'playing') {
          this.setPaused(true);
        } else if (this.state === 'paused') {
          this.setPaused(false);
        }
        return;
      }
      if (this.state === 'playing') {
        this.keys.add(k);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouseScreen.x = e.clientX - rect.left;
      this.mouseScreen.y = e.clientY - rect.top;
    });
  }

  resetRun(charId) {
    this.character = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
    this.wave = 1;
    this.endless = false;
    this.bits = 0;
    this.level = 1;
    this.xp = 0;
    this.xpToNext = 16;
    this.pendingLevelUps = 0;
    this.totalKills = 0;
    this.totalBitsEarned = 0;

    this.bonusStats = { ...this.character.bonusStats };
    this.ownedItems = []; // [{ id, count }]
    this.weapons = []; // [{ uid, id, tier, cd, angle, recoil }]
    this.addWeapon(this.character.startWeapon, 1);

    this.shopOffers = [];
    this.shopRerolls = 0;
    this.levelupOffers = [];
    this.levelupRerolls = 0;

    this.stats = this.computeStats();
    this.player = {
      x: ARENA_W / 2,
      y: ARENA_H / 2,
      vx: 0,
      vy: 0,
      facing: 1,
      hp: this.stats.maxHp,
      invuln: 0,
      hitFlash: 0,
      regenTimer: 0,
      lsCooldown: 0,
      animTime: 0,
    };

    this.clearWaveEntities();
    this.shake = 0;
    this.globalTime = 0;
  }

  clearWaveEntities() {
    this.enemies = [];
    this.spawns = [];
    this.projectiles = [];
    this.enemyBullets = [];
    this.drops = [];
    this.particles = [];
    this.fx = []; // slash arcs, lightning chains, lasers, shockwaves
    this.floats = []; // floating damage numbers
    this.boss = null;
  }

  getActiveSynergies() {
    const counts = {};
    for (const w of this.weapons) {
      const def = WEAPONS[w.id];
      for (const tag of def.tags) {
        counts[tag] = (counts[tag] || 0) + 1;
      }
    }
    const result = [];
    for (const [tag, count] of Object.entries(counts)) {
      const tiers = SYNERGIES[tag];
      if (!tiers) continue;
      let activeLevel = 0;
      let bonus = null;
      if (count >= 6 && tiers[6]) { activeLevel = 6; bonus = tiers[6]; }
      else if (count >= 4 && tiers[4]) { activeLevel = 4; bonus = tiers[4]; }
      else if (count >= 2 && tiers[2]) { activeLevel = 2; bonus = tiers[2]; }
      result.push({ tag, count, activeLevel, bonus, nextLevel: count < 2 ? 2 : count < 4 ? 4 : count < 6 ? 6 : 6 });
    }
    result.sort((a, b) => b.count - a.count);
    return result;
  }

  computeStats() {
    const s = { ...BASE_STATS };

    const addMap = (m) => {
      if (!m) return;
      for (const [k, v] of Object.entries(m)) {
        if (k === 'text') continue;
        s[k] = (s[k] || 0) + v;
      }
    };

    addMap(this.bonusStats);

    for (const entry of this.ownedItems) {
      const def = ITEMS.find((it) => it.id === entry.id);
      if (!def) continue;
      for (let i = 0; i < entry.count; i++) addMap(def.effects);
    }

    for (const syn of this.getActiveSynergies()) {
      if (syn.bonus) addMap(syn.bonus);
    }

    s.maxHp = Math.max(5, Math.round(s.maxHp));
    s.dodgePct = Math.max(0, Math.min(60, Math.round(s.dodgePct)));
    s.critPct = Math.max(0, Math.min(95, Math.round(s.critPct)));
    s.speedPct = Math.max(-40, Math.min(90, Math.round(s.speedPct)));
    s.atkSpdPct = Math.max(-45, Math.min(240, Math.round(s.atkSpdPct)));
    return s;
  }

  addWeapon(weaponId, tier = 1) {
    if (this.weapons.length >= 6) return false;
    this.weapons.push({
      uid: nextUid(),
      id: weaponId,
      tier,
      cd: 0.2,
      angle: 0,
      recoil: 0,
    });
    this.refreshStats();
    return true;
  }

  canAutoMergeOrBuyWeapon(weaponId, tier) {
    if (this.weapons.length < 6) return { ok: true, mode: 'equip' };
    const match = this.weapons.find((w) => w.id === weaponId && w.tier === tier && tier < 4);
    if (match) return { ok: true, mode: 'merge', targetUid: match.uid };
    return { ok: false, mode: 'full' };
  }

  mergeWeaponByUid(uid) {
    const idx = this.weapons.findIndex((w) => w.uid === uid);
    if (idx < 0) return false;
    const w = this.weapons[idx];
    if (w.tier >= 4) return false;
    const partnerIdx = this.weapons.findIndex((other, i) => i !== idx && other.id === w.id && other.tier === w.tier);
    if (partnerIdx < 0) return false;

    w.tier += 1;
    this.weapons.splice(partnerIdx, 1);
    this.refreshStats();
    audio.play('merge');
    return true;
  }

  getWeaponSellValue(w) {
    const def = WEAPONS[w.id];
    const mult = [0, 1, 1.8, 3.1, 5.2][w.tier] || 1;
    return Math.max(5, Math.round(def.basePrice * mult * 0.55));
  }

  sellWeaponByUid(uid) {
    if (this.weapons.length <= 1) return false;
    const idx = this.weapons.findIndex((w) => w.uid === uid);
    if (idx < 0) return false;
    const w = this.weapons[idx];
    const refund = this.getWeaponSellValue(w);
    this.weapons.splice(idx, 1);
    this.bits += refund;
    this.refreshStats();
    audio.play('sell');
    return true;
  }

  addItem(itemId) {
    const existing = this.ownedItems.find((it) => it.id === itemId);
    if (existing) existing.count += 1;
    else this.ownedItems.push({ id: itemId, count: 1 });
    this.refreshStats();
  }

  applyLevelupStat(stat, value) {
    this.bonusStats[stat] = (this.bonusStats[stat] || 0) + value;
    this.refreshStats();
  }

  refreshStats() {
    const prevMax = this.stats ? this.stats.maxHp : 20;
    this.stats = this.computeStats();
    if (this.player) {
      if (this.stats.maxHp > prevMax) {
        this.player.hp += this.stats.maxHp - prevMax;
      }
      this.player.hp = Math.min(this.stats.maxHp, Math.max(1, this.player.hp));
    }
  }

  startWave(waveNum = this.wave) {
    this.wave = waveNum;
    this.waveCfg = getWaveConfig(this.wave);
    this.waveTimer = this.waveCfg.duration;
    this.spawnTimer = 0.45;
    this.crateTimer = 22 + Math.random() * 10;
    this.waveEndTimer = 0;

    this.clearWaveEntities();
    this.refreshStats();

    this.player.x = ARENA_W / 2;
    this.player.y = ARENA_H / 2;
    this.cam.x = this.player.x;
    this.cam.y = this.player.y;
    this.player.hp = this.stats.maxHp; // Full heal each wave like Brotato!
    this.player.invuln = 0.5;
    this.player.hitFlash = 0;
    this.player.regenTimer = 0;

    for (const w of this.weapons) {
      w.cd = 0.15 + Math.random() * 0.25;
      w.recoil = 0;
    }

    // Immediate opening spawns around the player so waves feel lively from second 1!
    const openingCount = this.waveCfg.initialBurst || 6;
    for (let i = 0; i < openingCount; i++) {
      this.queueEnemySpawn();
    }

    if (this.waveCfg.isBossWave) {
      this.spawnBoss();
      audio.play('boss');
    } else {
      audio.play('ui');
    }

    this.state = 'playing';
    this.cb.onStateChange(this.state);
  }

  spawnBoss() {
    const spec = ENEMY_SPECS.boss;
    const bossTier = Math.max(1, Math.floor(this.wave / 10)); // 1 = Wave 10, 2 = Wave 20, 3 = Wave 30...
    const hpScale = bossTier === 1 ? 1.0 : bossTier === 2 ? 2.95 : Math.pow(2.5, bossTier - 1);
    const dmgScale = bossTier === 1 ? 1.0 : 1 + (bossTier - 1) * 0.65;
    const bx = ARENA_W / 2;
    const by = Math.max(120, this.player.y - 320);
    const boss = {
      uid: nextUid(),
      type: 'boss',
      isBoss: true,
      bossTier,
      bossName: bossTier === 1 ? 'DARK OVERLORD' : bossTier === 2 ? 'OMEGA GLITCH LORD' : `APEX OVERLORD MK-${bossTier}`,
      x: bx,
      y: by,
      vx: 0,
      vy: 0,
      hp: Math.round(spec.hp * hpScale),
      maxHp: Math.round(spec.hp * hpScale),
      speed: spec.speed + (bossTier - 1) * 14,
      dmg: Math.round(spec.dmg * dmgScale),
      radius: spec.radius + (bossTier >= 2 ? 6 : 0),
      size: spec.size + (bossTier >= 2 ? 14 : 0),
      bits: spec.bits * bossTier,
      xp: spec.xp * bossTier,
      kbRes: spec.kbRes,
      hitFlash: 0,
      animOffset: 0,
      aiTimer: 1.15,
      aiState: 'chase', // chase | telegraph | dash | slam_windup | ring_windup
      dashDirX: 0,
      dashDirY: 0,
      dashChain: 0,
      ringBurstLeft: 0,
      ringBaseAngle: 0,
      atkTimer: 0,
      atkMaxWindup: spec.windup,
    };
    this.enemies.push(boss);
    this.boss = boss;
  }

  queueEnemySpawn(forcedType = null) {
    if (this.enemies.length + this.spawns.length >= this.waveCfg.maxEnemies) return;
    const type = forcedType || this.waveCfg.pool[Math.floor(Math.random() * this.waveCfg.pool.length)];

    // Spawn around the player (near camera edges and just off-screen so swarms stay intense!)
    let x = this.player.x;
    let y = this.player.y;
    for (let tries = 0; tries < 14; tries++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 195 + Math.random() * 245;
      const cx = this.player.x + Math.cos(a) * dist;
      const cy = this.player.y + Math.sin(a) * dist;
      if (cx >= 46 && cx <= ARENA_W - 46 && cy >= 46 && cy <= ARENA_H - 46) {
        x = cx;
        y = cy;
        break;
      }
      x = Math.max(46, Math.min(ARENA_W - 46, cx));
      y = Math.max(46, Math.min(ARENA_H - 46, cy));
    }

    this.spawns.push({ x, y, type, timer: 0.85 });
  }

  materializeEnemy(s) {
    const spec = ENEMY_SPECS[s.type] || ENEMY_SPECS.slime;
    const hp = Math.max(4, Math.round(spec.hp * this.waveCfg.hpMult));
    const dmg = Math.max(1, Math.round(spec.dmg * this.waveCfg.dmgMult));
    this.enemies.push({
      uid: nextUid(),
      type: s.type,
      isBoss: false,
      x: s.x,
      y: s.y,
      vx: 0,
      vy: 0,
      hp,
      maxHp: hp,
      speed: spec.speed * (0.94 + Math.random() * 0.12),
      dmg,
      radius: spec.radius,
      size: spec.size,
      bits: spec.bits,
      xp: spec.xp,
      kbRes: spec.kbRes,
      hitFlash: 0,
      animOffset: Math.random() * 5,
      shootCd: 1.1 + Math.random() * 1.0,
      atkState: 'idle', // idle | windup
      atkCd: 0.25 + Math.random() * 0.35,
      atkTimer: 0,
      atkMaxWindup: spec.windup || 0.35,
      atkAngle: 0,
      atkTargetX: s.x,
      atkTargetY: s.y,
      fuse: 0,
    });
  }

  setPaused(flag) {
    if (flag && this.state === 'playing') {
      this.state = 'paused';
      this.keys.clear();
      this.cb.onStateChange('paused');
    } else if (!flag && this.state === 'paused') {
      this.state = 'playing';
      this.cb.onStateChange('playing');
    }
  }

  // === SHOP & LEVEL-UP GENERATORS ===

  rollTier(wave, luck) {
    // Strict 20-wave Brotato rarity curve: Tier 4 is genuinely rare (Wave 10+ only!)
    const luckFactor = Math.max(0, luck) * 0.0022;
    const r = Math.random();
    const p4 = wave >= 10 ? Math.min(0.09, 0.012 + (wave - 10) * 0.0065 + luckFactor * 0.45) : 0;
    const p3 = wave >= 6 ? Math.min(0.24, 0.035 + (wave - 6) * 0.015 + luckFactor * 0.85) : 0;
    const p2 = wave >= 2 ? Math.min(0.42, 0.09 + (wave - 2) * 0.02 + luckFactor * 1.1) : 0;
    if (r < p4) return 4;
    if (r < p4 + p3) return 3;
    if (r < p4 + p3 + p2) return 2;
    return 1;
  }

  generateLevelUpOffers() {
    const shuffled = [...LEVELUP_POOL].sort(() => Math.random() - 0.5).slice(0, 4);
    this.levelupOffers = shuffled.map((entry) => {
      const tier = this.rollTier(this.wave, this.stats.luck);
      return {
        ...entry,
        tier,
        value: entry.values[tier - 1],
      };
    });
  }

  getLevelUpRerollCost() {
    return 2 + this.levelupRerolls * 2;
  }

  rerollLevelUp() {
    const cost = this.getLevelUpRerollCost();
    if (this.bits < cost) return false;
    this.bits -= cost;
    this.levelupRerolls += 1;
    this.generateLevelUpOffers();
    audio.play('ui');
    return true;
  }

  pickLevelUp(idx) {
    const offer = this.levelupOffers[idx];
    if (!offer) return;
    this.applyLevelupStat(offer.stat, offer.value);
    this.pendingLevelUps = Math.max(0, this.pendingLevelUps - 1);
    audio.play('buy');
    if (this.pendingLevelUps > 0) {
      this.levelupRerolls = 0;
      this.generateLevelUpOffers();
      this.cb.onRefreshUI();
    } else {
      this.openShop();
    }
  }

  openShop() {
    this.shopRerolls = 0;
    this.rollShopOffers(true);
    this.state = 'shop';
    this.cb.onStateChange('shop');
  }

  getShopRerollCost() {
    return Math.max(3, Math.floor(this.wave * 0.85) + 2 + this.shopRerolls * 3);
  }

  rerollShop() {
    const cost = this.getShopRerollCost();
    if (this.bits < cost) return false;
    this.bits -= cost;
    this.shopRerolls += 1;
    this.rollShopOffers(false);
    audio.play('ui');
    return true;
  }

  rollShopOffers(keepLocked = false) {
    const next = [];
    const ownedWeaponIds = new Set(this.weapons.map((w) => w.id));

    for (let i = 0; i < 4; i++) {
      const prev = this.shopOffers[i];
      if (prev && prev.locked && !prev.sold && keepLocked !== null) {
        next.push(prev);
        continue;
      }

      // First 2 slots favor weapons early on like Brotato!
      const weaponChance = this.wave <= 2 ? (i < 2 ? 0.85 : 0.45) : (i < 2 ? 0.55 : 0.35);
      const isWeapon = Math.random() < weaponChance;

      if (isWeapon) {
        // 40% bias toward already owned weapon types so merging feels awesome!
        let def;
        if (ownedWeaponIds.size > 0 && Math.random() < 0.42) {
          const ids = [...ownedWeaponIds];
          def = WEAPONS[ids[Math.floor(Math.random() * ids.length)]];
        } else {
          def = WEAPON_LIST[Math.floor(Math.random() * WEAPON_LIST.length)];
        }
        const tier = this.rollTier(this.wave, this.stats.luck);
        const tierPriceMult = [0, 1, 1.95, 3.4, 5.8][tier];
        const waveInflation = 1 + (this.wave - 1) * 0.1;
        const price = Math.round(def.basePrice * tierPriceMult * waveInflation);
        next.push({
          uid: nextUid(),
          kind: 'weapon',
          id: def.id,
          tier,
          price,
          locked: false,
          sold: false,
        });
      } else {
        // Roll item tier strictly via 20-wave rarity curve so high-tier items stay rare!
        const rolledTier = this.rollTier(this.wave, this.stats.luck);
        let candidates = ITEMS.filter((it) => it.tier === rolledTier);
        if (candidates.length === 0) {
          candidates = ITEMS.filter((it) => it.tier <= rolledTier);
        }
        const def = candidates[Math.floor(Math.random() * candidates.length)];
        const waveInflation = 1 + (this.wave - 1) * 0.1;
        const price = Math.round(def.price * waveInflation);
        next.push({
          uid: nextUid(),
          kind: 'item',
          id: def.id,
          tier: def.tier,
          price,
          locked: false,
          sold: false,
        });
      }
    }
    this.shopOffers = next;
  }

  toggleOfferLock(idx) {
    const offer = this.shopOffers[idx];
    if (!offer || offer.sold) return;
    offer.locked = !offer.locked;
    audio.play('ui');
  }

  buyShopOffer(idx) {
    const offer = this.shopOffers[idx];
    if (!offer || offer.sold || this.bits < offer.price) return false;

    if (offer.kind === 'weapon') {
      const check = this.canAutoMergeOrBuyWeapon(offer.id, offer.tier);
      if (!check.ok) return false;
      this.bits -= offer.price;
      if (check.mode === 'equip') {
        this.addWeapon(offer.id, offer.tier);
        audio.play('buy');
      } else if (check.mode === 'merge') {
        const target = this.weapons.find((w) => w.uid === check.targetUid);
        if (target) target.tier += 1;
        this.refreshStats();
        audio.play('merge');
      }
      offer.sold = true;
      offer.locked = false;
      return true;
    } else {
      this.bits -= offer.price;
      this.addItem(offer.id);
      offer.sold = true;
      offer.locked = false;
      audio.play('buy');
      return true;
    }
  }

  // === MAIN SIMULATION TICK ===

  update(dt) {
    this.globalTime += dt;
    if (this.state !== 'playing' && this.state !== 'wave_ending') return;

    this.shake = Math.max(0, this.shake - dt * 28);
    this.updateParticlesAndFloats(dt);
    this.updateFx(dt);

    if (this.state === 'wave_ending') {
      this.updateDrops(dt, true);
      this.waveEndTimer -= dt;
      if (this.waveEndTimer <= 0) {
        this.finishWaveTransition();
      }
      return;
    }

    // Active combat wave
    this.waveTimer = Math.max(0, this.waveTimer - dt);
    this.updatePlayer(dt);
    this.updateSpawns(dt);
    this.updateWeapons(dt);
    if (this.state !== 'playing') return;
    this.updateProjectiles(dt);
    if (this.state !== 'playing') return;
    this.updateEnemies(dt);
    if (this.state !== 'playing') return;
    this.updateEnemyBullets(dt);
    if (this.state !== 'playing') return;
    this.updateDrops(dt, false);

    // Check crate spawn (rarer, Bits-only bonus, no free heal)
    this.crateTimer -= dt;
    if (this.crateTimer <= 0) {
      this.crateTimer = 24 + Math.random() * 10;
      this.drops.push({
        kind: 'crate',
        x: 90 + Math.random() * (ARENA_W - 180),
        y: 90 + Math.random() * (ARENA_H - 180),
        value: 10 + this.wave * 2,
        age: 0,
      });
    }

    // Check wave completion
    if (this.waveTimer <= 0) {
      this.beginWaveEnd();
    }
  }

  updatePlayer(dt) {
    const p = this.player;
    p.animTime += dt;
    p.invuln = Math.max(0, p.invuln - dt);
    p.hitFlash = Math.max(0, p.hitFlash - dt);
    p.lsCooldown = Math.max(0, p.lsCooldown - dt);

    let mx = 0;
    let my = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) my -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) my += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) mx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) mx += 1;

    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      mx /= len;
      my /= len;
      if (mx < -0.1) p.facing = -1;
      else if (mx > 0.1) p.facing = 1;
    }

    const moveSpeed = 205 * (1 + this.stats.speedPct / 100);
    p.vx = mx * moveSpeed;
    p.vy = my * moveSpeed;
    p.x = Math.max(28, Math.min(ARENA_W - 28, p.x + p.vx * dt));
    p.y = Math.max(28, Math.min(ARENA_H - 28, p.y + p.vy * dt));

    // Smooth camera follow with slight movement lookahead
    const targetCamX = p.x + p.vx * 0.14;
    const targetCamY = p.y + p.vy * 0.14;
    const smooth = 1 - Math.pow(0.0015, dt);
    this.cam.x += (targetCamX - this.cam.x) * smooth;
    this.cam.y += (targetCamY - this.cam.y) * smooth;

    // Convert mouse screen to world
    this.mouseWorld.x = (this.mouseScreen.x - this.cam.ox) / this.cam.scale;
    this.mouseWorld.y = (this.mouseScreen.y - this.cam.oy) / this.cam.scale;

    // HP Regen (tuned so survivability requires investment)
    if (this.stats.hpRegen > 0 && p.hp < this.stats.maxHp) {
      const interval = 6.2 / (1 + (this.stats.hpRegen - 1) * 0.32);
      p.regenTimer += dt;
      if (p.regenTimer >= interval) {
        p.regenTimer = 0;
        this.healPlayer(1, false);
      }
    }
  }

  healPlayer(amount, playSound = true) {
    const p = this.player;
    const before = p.hp;
    p.hp = Math.min(this.stats.maxHp, p.hp + amount);
    const actual = p.hp - before;
    if (actual > 0) {
      this.spawnFloat(p.x, p.y - 24, `+${actual}`, '#53f28b', 13);
      if (playSound) audio.play('heal');
    }
  }

  damagePlayer(rawDmg) {
    const p = this.player;
    if (p.invuln > 0 || this.state !== 'playing') return;

    // Dodge check
    if (Math.random() * 100 < this.stats.dodgePct) {
      p.invuln = 0.25;
      this.spawnFloat(p.x, p.y - 24, 'DODGE!', '#5ceeff', 12);
      audio.play('ui');
      return;
    }

    // Brotato armor formula
    let mult = 1;
    if (this.stats.armor >= 0) {
      mult = 1 / (1 + this.stats.armor / 15);
    } else {
      mult = 1 + Math.abs(this.stats.armor) / 15;
    }
    const dmg = Math.max(1, Math.round(rawDmg * mult));
    p.hp = Math.max(0, p.hp - dmg);
    p.invuln = 0.38;
    p.hitFlash = 0.16;
    this.shake = 8;

    this.spawnFloat(p.x, p.y - 24, `-${dmg}`, '#ff4d64', 15);
    this.spawnBurst(p.x, p.y, '#ff4d64', 8);
    audio.play('hurt');

    if (p.hp <= 0) {
      this.state = 'gameover';
      audio.play('gameover');
      this.cb.onStateChange('gameover');
    }
  }

  updateSpawns(dt) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const pace = this.waveTimer < 10 ? 0.66 : 1.0;
      this.spawnTimer = this.waveCfg.spawnInterval * pace;
      const batch = this.waveCfg.batchSize + (this.waveTimer < 8 && this.wave >= 3 ? 1 : 0);
      for (let i = 0; i < batch; i++) this.queueEnemySpawn();
    }

    for (let i = this.spawns.length - 1; i >= 0; i--) {
      this.spawns[i].timer -= dt;
      if (this.spawns[i].timer <= 0) {
        this.materializeEnemy(this.spawns[i]);
        this.spawns.splice(i, 1);
      }
    }
  }

  getWeaponPosition(index, total) {
    const angle = (index / Math.max(1, total)) * Math.PI * 2 + Math.sin(this.globalTime * 1.4) * 0.08;
    const dist = 36;
    return {
      x: this.player.x + Math.cos(angle) * dist,
      y: this.player.y + Math.sin(angle) * dist,
    };
  }

  calcWeaponDamage(def, tier) {
    const scaleVal = this.stats[def.scaleStat] || 0;
    const base = def.baseDmg * TIER_MULT[tier] + scaleVal * def.scaleRatio;
    const dmgPctMult = Math.max(0.25, 1 + this.stats.damagePct / 100);
    let dmg = Math.max(1, base * dmgPctMult);
    const isCrit = Math.random() * 100 < this.stats.critPct;
    if (isCrit) dmg *= def.critMult;
    return { dmg: Math.max(1, Math.round(dmg)), isCrit };
  }

  updateWeapons(dt) {
    const total = this.weapons.length;
    const atkSpdMult = Math.max(0.35, 1 + this.stats.atkSpdPct / 100);

    for (let i = 0; i < total; i++) {
      const w = this.weapons[i];
      const def = WEAPONS[w.id];
      const pos = this.getWeaponPosition(i, total);
      w.recoil = Math.max(0, w.recoil - dt * 55);
      w.cd = Math.max(0, w.cd - dt);

      const effRange = def.range + this.stats.range * (def.kind === 'melee' || def.kind === 'shield' ? 0.35 : 1);

      let target = null;
      let bestDist = effRange;
      for (const e of this.enemies) {
        const d = Math.hypot(e.x - pos.x, e.y - pos.y) - e.radius;
        if (d < bestDist) {
          bestDist = d;
          target = e;
        }
      }

      if (this.manualAim) {
        w.angle = Math.atan2(this.mouseWorld.y - pos.y, this.mouseWorld.x - pos.x);
      } else if (target) {
        w.angle = Math.atan2(target.y - pos.y, target.x - pos.x);
      }

      const canFire = this.manualAim ? this.enemies.length > 0 : Boolean(target);
      if (w.cd <= 0 && canFire) {
        const tierCdFactor = 1 - (w.tier - 1) * 0.06;
        w.cd = Math.max(0.14, (def.cooldown * tierCdFactor) / atkSpdMult);
        w.recoil = def.kind === 'melee' ? -14 : 9;
        this.fireWeapon(w, def, pos, w.angle, target, effRange);
        if (this.state !== 'playing') return;
      }
    }
  }

  fireWeapon(w, def, pos, angle, target, effRange) {
    const { dmg, isCrit } = this.calcWeaponDamage(def, w.tier);

    if (def.kind === 'ranged') {
      audio.play('shoot');
      this.projectiles.push({
        kind: 'bullet',
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * def.projSpeed,
        vy: Math.sin(angle) * def.projSpeed,
        dmg,
        isCrit,
        kb: def.knockback,
        radius: 6 + w.tier,
        color: def.projColor,
        life: (effRange + 45) / def.projSpeed,
        pierce: w.tier >= 4 ? 1 : 0,
        hitSet: new Set(),
      });
    } else if (def.kind === 'shotgun') {
      audio.play('shoot');
      const count = def.pellets + (w.tier - 1);
      const spread = 0.56;
      for (let i = 0; i < count; i++) {
        const offset = count === 1 ? 0 : -spread / 2 + (spread * i) / (count - 1);
        const a = angle + offset + (Math.random() - 0.5) * 0.05;
        const shot = this.calcWeaponDamage(def, w.tier);
        this.projectiles.push({
          kind: 'bullet',
          x: pos.x,
          y: pos.y,
          vx: Math.cos(a) * def.projSpeed,
          vy: Math.sin(a) * def.projSpeed,
          dmg: shot.dmg,
          isCrit: shot.isCrit,
          kb: def.knockback,
          radius: 5,
          color: def.projColor,
          life: (effRange + 25) / def.projSpeed,
          pierce: 0,
          hitSet: new Set(),
        });
      }
    } else if (def.kind === 'melee') {
      audio.play('slash');
      this.fx.push({
        kind: 'slash',
        x: pos.x,
        y: pos.y,
        angle,
        radius: effRange * 0.92,
        color: def.projColor,
        life: 0.16,
        maxLife: 0.16,
      });
      for (const e of [...this.enemies]) {
        const dx = e.x - pos.x;
        const dy = e.y - pos.y;
        const d = Math.hypot(dx, dy);
        if (d <= effRange + e.radius) {
          let diff = Math.atan2(dy, dx) - angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) <= 1.15) {
            this.hitEnemy(e, dmg, isCrit, def.knockback, Math.cos(angle), Math.sin(angle));
            if (this.state !== 'playing') return;
          }
        }
      }
    } else if (def.kind === 'shield') {
      audio.play('slash');
      this.fx.push({
        kind: 'ring',
        x: pos.x,
        y: pos.y,
        radius: effRange,
        color: def.projColor,
        life: 0.22,
        maxLife: 0.22,
      });
      for (const e of [...this.enemies]) {
        const dx = e.x - pos.x;
        const dy = e.y - pos.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d <= effRange + e.radius) {
          this.hitEnemy(e, dmg, isCrit, def.knockback, dx / d, dy / d);
          if (this.state !== 'playing') return;
        }
      }
    } else if (def.kind === 'zap') {
      const first = target || this.enemies[0];
      if (!first) return;
      audio.play('zap');
      const chain = [first];
      const hitIds = new Set([first.uid]);
      const bounces = def.bounces + (w.tier - 1);
      let curr = first;
      for (let b = 0; b < bounces; b++) {
        let best = null;
        let bd = 145;
        for (const cand of this.enemies) {
          if (hitIds.has(cand.uid)) continue;
          const d = Math.hypot(cand.x - curr.x, cand.y - curr.y);
          if (d < bd) {
            bd = d;
            best = cand;
          }
        }
        if (!best) break;
        chain.push(best);
        hitIds.add(best.uid);
        curr = best;
      }

      const pts = [{ x: pos.x, y: pos.y }, ...chain.map((e) => ({ x: e.x, y: e.y }))];
      this.fx.push({ kind: 'lightning', points: pts, color: def.projColor, life: 0.16, maxLife: 0.16 });
      for (let idx = 0; idx < chain.length; idx++) {
        if (this.state !== 'playing') return;
        const e = chain[idx];
        const falloff = idx === 0 ? 1 : 0.78;
        const dx = e.x - pos.x;
        const dy = e.y - pos.y;
        const d = Math.hypot(dx, dy) || 1;
        this.hitEnemy(e, Math.max(1, Math.round(dmg * falloff)), isCrit, def.knockback, dx / d, dy / d);
      }
    } else if (def.kind === 'boomerang') {
      audio.play('shoot');
      this.projectiles.push({
        kind: 'boomerang',
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * def.projSpeed,
        vy: Math.sin(angle) * def.projSpeed,
        speed: def.projSpeed,
        dmg,
        isCrit,
        kb: def.knockback,
        radius: 11,
        color: def.projColor,
        outTime: effRange / def.projSpeed,
        returning: false,
        life: 2.6,
        spin: 0,
        hitSet: new Set(),
      });
    } else if (def.kind === 'laser') {
      audio.play('laser');
      const endX = pos.x + Math.cos(angle) * effRange;
      const endY = pos.y + Math.sin(angle) * effRange;
      this.fx.push({
        kind: 'laser',
        x1: pos.x,
        y1: pos.y,
        x2: endX,
        y2: endY,
        color: def.projColor,
        life: 0.18,
        maxLife: 0.18,
      });

      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      for (const e of [...this.enemies]) {
        const vx = e.x - pos.x;
        const vy = e.y - pos.y;
        const proj = vx * ux + vy * uy;
        if (proj < 0 || proj > effRange + e.radius) continue;
        const perp = Math.abs(vx * uy - vy * ux);
        if (perp <= e.radius + 10) {
          this.hitEnemy(e, dmg, isCrit, def.knockback, ux, uy);
          if (this.state !== 'playing') return;
        }
      }
    }
  }

  updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      if (this.state !== 'playing') return;
      const pr = this.projectiles[i];
      if (!pr) continue;
      pr.life -= dt;

      if (pr.kind === 'boomerang') {
        pr.spin += dt * 24;
        if (!pr.returning) {
          pr.outTime -= dt;
          pr.x += pr.vx * dt;
          pr.y += pr.vy * dt;
          if (pr.outTime <= 0) {
            pr.returning = true;
            pr.hitSet.clear(); // Can hit again on return!
          }
        } else {
          // Fast crisp return (~1036 px/s) so it NEVER feels confused with enemy bullets!
          const dx = this.player.x - pr.x;
          const dy = this.player.y - pr.y;
          const d = Math.hypot(dx, dy) || 1;
          const retSpeed = pr.speed * 1.85;
          pr.x += (dx / d) * retSpeed * dt;
          pr.y += (dy / d) * retSpeed * dt;
          if (d < 28) {
            this.projectiles.splice(i, 1);
            continue;
          }
        }
      } else {
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
      }

      if (pr.life <= 0 || pr.x < -30 || pr.x > ARENA_W + 30 || pr.y < -30 || pr.y > ARENA_H + 30) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Collision with enemies
      let consumed = false;
      for (const e of [...this.enemies]) {
        if (this.state !== 'playing') return;
        if (pr.hitSet.has(e.uid)) continue;
        const d = Math.hypot(e.x - pr.x, e.y - pr.y);
        if (d <= e.radius + pr.radius) {
          pr.hitSet.add(e.uid);
          const spd = Math.hypot(pr.vx, pr.vy) || 1;
          this.hitEnemy(e, pr.dmg, pr.isCrit, pr.kb, pr.vx / spd, pr.vy / spd);
          // Critical fix: if hitEnemy killed the Boss and triggered beginWaveEnd(), exit cleanly!
          if (this.state !== 'playing') return;
          if (pr.kind === 'bullet') {
            if (pr.pierce > 0) pr.pierce -= 1;
            else {
              consumed = true;
              break;
            }
          }
        }
      }
      if (consumed) this.projectiles.splice(i, 1);
    }
  }

  hitEnemy(e, dmg, isCrit, kb, dirX, dirY) {
    if (e.hp <= 0) return;
    e.hp -= dmg;
    e.hitFlash = 0.1;
    e.vx += dirX * kb * e.kbRes;
    e.vy += dirY * kb * e.kbRes;

    this.spawnFloat(
      e.x + (Math.random() - 0.5) * 14,
      e.y - e.radius - 4,
      isCrit ? `${dmg}!` : `${dmg}`,
      isCrit ? '#ffe047' : '#ffffff',
      isCrit ? 15 : 12
    );

    if (isCrit) {
      audio.play('crit');
      this.shake = Math.max(this.shake, 3);
    } else {
      audio.play('hit');
    }

    // Life steal chance
    if (this.stats.lifeSteal > 0 && this.player.lsCooldown <= 0 && this.player.hp < this.stats.maxHp) {
      if (Math.random() * 100 < this.stats.lifeSteal) {
        this.player.lsCooldown = 0.12;
        this.healPlayer(1, false);
      }
    }

    if (e.hp <= 0) {
      this.killEnemy(e);
    }
  }

  killEnemy(e) {
    const idx = this.enemies.indexOf(e);
    if (idx >= 0) this.enemies.splice(idx, 1);
    this.totalKills += 1;
    audio.play('kill');
    this.spawnBurst(e.x, e.y, e.isBoss ? '#ffe047' : '#c870ff', e.isBoss ? 24 : 9);

    // Bomber explodes mildly if killed very close to player? No, fair design: dying bomber just pops harmlessly!

    // Drop Bits
    const dropCount = e.isBoss ? 14 : Math.max(1, Math.min(3, Math.ceil(e.bits / 2)));
    const valPerDrop = Math.max(1, Math.round(e.bits / dropCount));
    const xpPerDrop = Math.max(1, Math.round(e.xp / dropCount));
    for (let i = 0; i < dropCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = e.isBoss ? 12 + Math.random() * 44 : Math.random() * 14;
      this.drops.push({
        kind: 'bit',
        x: Math.max(20, Math.min(ARENA_W - 20, e.x + Math.cos(a) * dist)),
        y: Math.max(20, Math.min(ARENA_H - 20, e.y + Math.sin(a) * dist)),
        value: valPerDrop,
        xp: xpPerDrop,
        age: 0,
      });
    }

    // Scarce Pixel Meat drop (heals are precious — scales modestly with Luck)
    const meatChance = Math.min(0.048, 0.012 + Math.max(0, this.stats.luck) * 0.0008);
    if (Math.random() < meatChance) {
      this.drops.push({ kind: 'meat', x: e.x, y: e.y, age: 0 });
    }

    // Boss defeated = instant epic wave clear!
    if (e.isBoss) {
      this.boss = null;
      this.shake = 14;
      this.spawnFloat(e.x, e.y - 26, 'BOSS DEFEATED!', '#ffe047', 20);
      this.spawnFloat(this.player.x, this.player.y - 54, `WAVE ${this.wave} CLEAR!`, '#53f28b', 18);
      this.beginWaveEnd(true);
    }
  }

  updateEnemies(dt) {
    const p = this.player;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      const spec = ENEMY_SPECS[e.type] || ENEMY_SPECS.slime;
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.atkCd = Math.max(0, (e.atkCd || 0) - dt);

      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;

      // Decay knockback velocity
      e.vx *= Math.pow(0.06, dt);
      e.vy *= Math.pow(0.06, dt);

      if (e.isBoss) {
        this.updateBossAI(e, dt, ux, uy, dist);
      } else if (spec.atkStyle === 'ranged' || spec.atkStyle === 'ranged_fan' || spec.atkStyle === 'ranged_ring') {
        // Each ranged species ALWAYS uses its own fixed projectile pattern!
        // spitter = ALWAYS 1 orb | tri_eye = ALWAYS 3-way fan | nova_squid = ALWAYS 6-way ring!
        if (e.atkState === 'windup') {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.atkTimer -= dt;
          if (e.atkTimer <= 0) {
            e.atkState = 'idle';
            e.shootCd = spec.atkCd;
            const bSpd = spec.bulletSpeed || 265;
            if (spec.atkStyle === 'ranged') {
              this.enemyBullets.push({
                x: e.x,
                y: e.y,
                vx: Math.cos(e.atkAngle) * bSpd,
                vy: Math.sin(e.atkAngle) * bSpd,
                dmg: e.dmg,
                radius: 6,
                life: 3.1,
              });
            } else if (spec.atkStyle === 'ranged_fan') {
              for (const off of [-0.24, 0, 0.24]) {
                this.enemyBullets.push({
                  x: e.x,
                  y: e.y,
                  vx: Math.cos(e.atkAngle + off) * bSpd,
                  vy: Math.sin(e.atkAngle + off) * bSpd,
                  dmg: e.dmg,
                  radius: 6,
                  life: 3.2,
                });
              }
            } else if (spec.atkStyle === 'ranged_ring') {
              const count = 6;
              for (let k = 0; k < count; k++) {
                const a = e.atkAngle + (k / count) * Math.PI * 2;
                this.enemyBullets.push({
                  x: e.x,
                  y: e.y,
                  vx: Math.cos(a) * bSpd,
                  vy: Math.sin(a) * bSpd,
                  dmg: e.dmg,
                  radius: 6,
                  life: 3.4,
                });
              }
            }
          }
        } else {
          if (dist > 250) {
            e.x += (ux * e.speed + e.vx) * dt;
            e.y += (uy * e.speed + e.vy) * dt;
          } else {
            e.x += e.vx * dt;
            e.y += e.vy * dt;
          }
          e.shootCd -= dt;
          if (e.shootCd <= 0 && dist < spec.atkRange) {
            e.atkState = 'windup';
            e.atkTimer = spec.windup;
            e.atkMaxWindup = spec.windup;
            e.atkAngle = Math.atan2(dy, dx);
          }
        }
      } else if (e.type === 'bomber') {
        e.x += (ux * e.speed + e.vx) * dt;
        e.y += (uy * e.speed + e.vy) * dt;
        if (dist < spec.atkRange || e.fuse > 0) {
          e.fuse += dt;
          if (e.fuse >= spec.windup) {
            this.fx.push({ kind: 'ring', x: e.x, y: e.y, radius: spec.strikeRadius, color: '#ff596c', life: 0.25, maxLife: 0.25 });
            this.spawnBurst(e.x, e.y, '#ff8a2b', 16);
            audio.play('kill');
            if (dist < spec.strikeRadius + 10) this.damagePlayer(e.dmg + 3);
            this.enemies.splice(i, 1);
            continue;
          }
        }
      } else {
        // Melee monsters (slime, bat, tank) with explicit attack range, windup telegraph & cooldown!
        if (e.atkState === 'windup') {
          // Slow down while telegraphing so player can read and sidestep out of the committed zone
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.atkTimer -= dt;
          if (e.atkTimer <= 0) {
            e.atkState = 'idle';
            e.atkCd = spec.atkCd * (0.9 + Math.random() * 0.2);

            if (spec.atkStyle === 'slam') {
              // Heavy AoE ground slam centered on the locked slam position
              this.fx.push({ kind: 'ring', x: e.atkTargetX, y: e.atkTargetY, radius: spec.strikeRadius, color: '#ff596c', life: 0.24, maxLife: 0.24 });
              this.spawnBurst(e.atkTargetX, e.atkTargetY, '#ff7a8c', 10);
              audio.play('slash');
              if (Math.hypot(p.x - e.atkTargetX, p.y - e.atkTargetY) <= spec.strikeRadius + 12) {
                this.damagePlayer(e.dmg);
              }
            } else {
              // Committed directional lunge/bite toward locked target point
              e.vx += Math.cos(e.atkAngle) * spec.lunge;
              e.vy += Math.sin(e.atkAngle) * spec.lunge;
              this.fx.push({
                kind: 'slash',
                x: e.x,
                y: e.y,
                angle: e.atkAngle,
                radius: spec.strikeDist + spec.strikeRadius * 0.8,
                color: '#ff596c',
                life: 0.16,
                maxLife: 0.16,
              });
              audio.play('slash');
              if (Math.hypot(p.x - e.atkTargetX, p.y - e.atkTargetY) <= spec.strikeRadius + 13) {
                this.damagePlayer(e.dmg);
              }
            }
          }
        } else {
          // Approach player until within attack range
          if (dist > spec.atkRange * 0.72) {
            e.x += (ux * e.speed + e.vx) * dt;
            e.y += (uy * e.speed + e.vy) * dt;
          } else {
            e.x += e.vx * dt;
            e.y += e.vy * dt;
          }

          // Enter telegraphed windup when inside attack range & cooldown ready
          if (dist <= spec.atkRange + 14 && e.atkCd <= 0) {
            e.atkState = 'windup';
            e.atkTimer = spec.windup;
            e.atkMaxWindup = spec.windup;
            e.atkAngle = Math.atan2(dy, dx);
            if (spec.atkStyle === 'slam') {
              e.atkTargetX = e.x;
              e.atkTargetY = e.y;
            } else {
              e.atkTargetX = e.x + Math.cos(e.atkAngle) * spec.strikeDist;
              e.atkTargetY = e.y + Math.sin(e.atkAngle) * spec.strikeDist;
            }
          }
        }
      }

      // Soft separation between enemies
      for (let j = i - 1; j >= 0; j--) {
        const o = this.enemies[j];
        const sx = e.x - o.x;
        const sy = e.y - o.y;
        const sd = Math.hypot(sx, sy);
        const minD = (e.radius + o.radius) * 0.85;
        if (sd > 0.1 && sd < minD) {
          const push = (minD - sd) * 0.35;
          const px = (sx / sd) * push;
          const py = (sy / sd) * push;
          e.x += px;
          e.y += py;
          o.x -= px;
          o.y -= py;
        }
      }

      // Soft body separation with player (NO instant contact damage — monsters must swing/hit!)
      const pdx = e.x - p.x;
      const pdy = e.y - p.y;
      const pdist = Math.hypot(pdx, pdy);
      const minBody = e.radius + 14;
      if (pdist > 0.1 && pdist < minBody) {
        const push = (minBody - pdist) * 0.45;
        e.x += (pdx / pdist) * push;
        e.y += (pdy / pdist) * push;
      }

      e.x = Math.max(e.radius + 10, Math.min(ARENA_W - e.radius - 10, e.x));
      e.y = Math.max(e.radius + 10, Math.min(ARENA_H - e.radius - 10, e.y));
    }
  }

  updateBossAI(boss, dt, ux, uy, dist) {
    const p = this.player;
    const spec = ENEMY_SPECS.boss;
    const enraged = boss.hp < boss.maxHp * 0.5;
    const speedMult = enraged ? 1.25 : 1.0;
    const cdMult = enraged ? 0.72 : 1.0;
    boss.aiTimer -= dt;

    if (boss.aiState === 'chase') {
      boss.x += (ux * boss.speed * speedMult + boss.vx) * dt;
      boss.y += (uy * boss.speed * speedMult + boss.vy) * dt;

      // Close-range heavy slam if player hugs boss
      if (dist < spec.atkRange + 20 && boss.aiTimer <= 0.45) {
        boss.aiState = 'slam_windup';
        boss.atkTimer = spec.windup * (enraged ? 0.82 : 1);
        boss.atkMaxWindup = boss.atkTimer;
        boss.atkTargetX = boss.x;
        boss.atkTargetY = boss.y;
        return;
      }

      if (boss.aiTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.42) {
          boss.aiState = 'ring_windup';
          boss.atkTimer = 0.32;
          boss.atkMaxWindup = 0.32;
          boss.ringBurstLeft = enraged || boss.bossTier >= 2 ? 3 : 2;
          boss.ringBaseAngle = Math.random() * Math.PI * 2;
        } else if (roll < 0.82) {
          boss.aiState = 'telegraph';
          boss.aiTimer = enraged ? 0.36 : 0.46;
          boss.dashDirX = ux;
          boss.dashDirY = uy;
          boss.dashChain = enraged || boss.bossTier >= 2 ? 2 : 1;
          audio.play('boss');
        } else {
          // Relentless pressure summon
          this.queueEnemySpawn('bat');
          this.queueEnemySpawn('bat');
          this.queueEnemySpawn('bomber');
          if (enraged || boss.bossTier >= 2) {
            this.queueEnemySpawn('spitter');
            this.queueEnemySpawn('bomber');
          }
          boss.aiTimer = 1.25 * cdMult;
        }
      }
    } else if (boss.aiState === 'slam_windup') {
      boss.atkTimer -= dt;
      if (boss.atkTimer <= 0) {
        this.fx.push({ kind: 'ring', x: boss.atkTargetX, y: boss.atkTargetY, radius: spec.strikeRadius, color: '#ff425e', life: 0.28, maxLife: 0.28 });
        this.spawnBurst(boss.atkTargetX, boss.atkTargetY, '#ff425e', 18);
        audio.play('slash');
        if (Math.hypot(p.x - boss.atkTargetX, p.y - boss.atkTargetY) <= spec.strikeRadius + 16) {
          this.damagePlayer(boss.dmg);
        }
        boss.aiState = 'chase';
        boss.aiTimer = 1.05 * cdMult;
      }
    } else if (boss.aiState === 'ring_windup') {
      boss.atkTimer -= dt;
      if (boss.atkTimer <= 0) {
        const count = 16 + (boss.bossTier >= 2 ? 4 : 0);
        const speed = enraged ? 285 : 255;
        for (let k = 0; k < count; k++) {
          const a = boss.ringBaseAngle + (k / count) * Math.PI * 2;
          this.enemyBullets.push({
            x: boss.x,
            y: boss.y,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            dmg: boss.dmg - 2,
            radius: 7,
            life: 4.0,
          });
        }
        audio.play('zap');
        boss.ringBurstLeft -= 1;
        if (boss.ringBurstLeft > 0) {
          boss.ringBaseAngle += Math.PI / count; // Staggered spiral offset!
          boss.atkTimer = enraged ? 0.24 : 0.3;
        } else {
          boss.aiState = 'chase';
          boss.aiTimer = 1.25 * cdMult;
        }
      }
    } else if (boss.aiState === 'telegraph') {
      if (boss.aiTimer <= 0) {
        boss.aiState = 'dash';
        boss.aiTimer = 0.52;
      }
    } else if (boss.aiState === 'dash') {
      const dashSpd = enraged ? 520 : 465;
      boss.x += boss.dashDirX * dashSpd * dt;
      boss.y += boss.dashDirY * dashSpd * dt;
      if (Math.hypot(p.x - boss.x, p.y - boss.y) < boss.radius + 16) {
        this.damagePlayer(boss.dmg);
      }
      if (boss.aiTimer <= 0) {
        boss.dashChain -= 1;
        if (boss.dashChain > 0) {
          // Immediately re-aim and chain a second dash!
          const d = Math.hypot(p.x - boss.x, p.y - boss.y) || 1;
          boss.dashDirX = (p.x - boss.x) / d;
          boss.dashDirY = (p.y - boss.y) / d;
          boss.aiState = 'telegraph';
          boss.aiTimer = 0.28;
          audio.play('boss');
        } else {
          boss.aiState = 'chase';
          boss.aiTimer = 1.15 * cdMult;
        }
      }
    }
  }

  updateEnemyBullets(dt) {
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets[i];
      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.life <= 0 || b.x < 8 || b.x > ARENA_W - 8 || b.y < 8 || b.y > ARENA_H - 8) {
        this.enemyBullets.splice(i, 1);
        continue;
      }
      if (Math.hypot(this.player.x - b.x, this.player.y - b.y) < b.radius + 14) {
        this.damagePlayer(b.dmg);
        this.enemyBullets.splice(i, 1);
      }
    }
  }

  updateDrops(dt, vacuumAll) {
    const p = this.player;
    const magnetRange = vacuumAll ? 2000 : this.stats.pickupRange;

    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.age += dt;
      const dx = p.x - d.x;
      const dy = p.y - d.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (d.kind === 'bit' && dist < magnetRange) {
        // Snappy high-speed magnet zip (780 px/s!) so bits never look like drifting enemy bullets
        const pullSpeed = vacuumAll ? 1250 : 780;
        d.x += (dx / dist) * pullSpeed * dt;
        d.y += (dy / dist) * pullSpeed * dt;
      }

      if (dist < 28) {
        if (d.kind === 'bit') {
          this.bits += d.value;
          this.totalBitsEarned += d.value;
          this.gainXp(d.xp);
          audio.play('bit');
        } else if (d.kind === 'meat') {
          const heal = 3 + Math.floor(this.stats.maxHp * 0.06);
          this.healPlayer(heal, true);
        } else if (d.kind === 'crate') {
          this.bits += d.value;
          this.totalBitsEarned += d.value;
          this.spawnFloat(d.x, d.y - 14, `CRATE +◆${d.value}`, '#ffe047', 14);
          audio.play('levelup');
        }
        this.drops.splice(i, 1);
      }
    }
  }

  gainXp(amount) {
    this.xp += amount;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      this.pendingLevelUps += 1;
      this.xpToNext = Math.round(16 + (this.level - 1) * 11 + Math.pow(this.level - 1, 1.35) * 3);
      // Small +1 MaxHP every level just like Brotato!
      this.bonusStats.maxHp = (this.bonusStats.maxHp || 0) + 1;
      this.refreshStats();
      this.spawnFloat(this.player.x, this.player.y - 34, `LEVEL ${this.level}!`, '#53f28b', 16);
      audio.play('levelup');
    }
  }

  beginWaveEnd(fromBoss = false) {
    if (this.state === 'wave_ending') return;
    this.state = 'wave_ending';
    this.waveEndTimer = fromBoss ? 1.35 : 0.78;
    this.waveEndBanner = fromBoss ? `WAVE ${this.wave} BOSS CLEAR!` : `WAVE ${this.wave} CLEAR!`;

    // Dissolve remaining enemies cleanly
    for (const e of this.enemies) {
      this.spawnBurst(e.x, e.y, '#5ceeff', 6);
    }
    this.enemies = [];
    this.spawns = [];
    this.enemyBullets = [];
    this.projectiles = [];
    this.boss = null;

    // Award Harvesting bonus at wave end (classic Brotato!)
    const harv = Math.max(0, Math.round(this.stats.harvesting));
    if (harv > 0) {
      this.bits += harv;
      this.totalBitsEarned += harv;
      this.gainXp(Math.max(1, Math.round(harv * 0.5)));
      this.spawnFloat(this.player.x, this.player.y - 46, `수확 +◆${harv}`, '#ffe047', 14);
      // Harvesting compounds slightly each wave!
      this.bonusStats.harvesting = (this.bonusStats.harvesting || 0) + Math.max(1, Math.floor(harv * 0.06));
      this.refreshStats();
    }

    audio.play('waveclear');
  }

  finishWaveTransition() {
    // Collect any remaining bits instantly
    for (const d of this.drops) {
      if (d.kind === 'bit') {
        this.bits += d.value;
        this.totalBitsEarned += d.value;
        this.gainXp(d.xp);
      }
    }
    this.drops = [];

    if (this.wave === 20 && !this.endless) {
      this.state = 'victory';
      this.cb.onStateChange('victory');
      return;
    }

    if (this.pendingLevelUps > 0) {
      this.levelupRerolls = 0;
      this.generateLevelUpOffers();
      this.state = 'levelup';
      this.cb.onStateChange('levelup');
    } else {
      this.openShop();
    }
  }

  continueEndless() {
    this.endless = true;
    if (this.pendingLevelUps > 0) {
      this.levelupRerolls = 0;
      this.generateLevelUpOffers();
      this.state = 'levelup';
      this.cb.onStateChange('levelup');
    } else {
      this.openShop();
    }
  }

  spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 55 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: 3 + Math.floor(Math.random() * 4),
        color,
        life: 0.25 + Math.random() * 0.25,
        maxLife: 0.45,
      });
    }
  }

  spawnFloat(x, y, text, color, size = 13) {
    this.floats.push({ x, y, text, color, size, life: 0.72, maxLife: 0.72 });
  }

  updateParticlesAndFloats(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.92;
      pt.vy *= 0.92;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life -= dt;
      f.y -= 34 * dt;
      if (f.life <= 0) this.floats.splice(i, 1);
    }
  }

  updateFx(dt) {
    for (let i = this.fx.length - 1; i >= 0; i--) {
      this.fx[i].life -= dt;
      if (this.fx[i].life <= 0) this.fx.splice(i, 1);
    }
  }

  // === RENDERER ===

  render() {
    const canvas = this.canvas;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const targetW = Math.max(1, Math.floor(rect.width * dpr));
    const targetH = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = false;

    const vw = rect.width;
    const vh = rect.height;

    // Brotato-style zoomed-in camera: shows ~860x540 world window inside 1920x1280 arena
    const scale = Math.max(vw / VIEW_W, vh / VIEW_H) * 0.92;
    const halfViewW = vw / (2 * scale);
    const halfViewH = vh / (2 * scale);

    // Clamp camera near arena walls with a slight outer margin so walls feel clear and dangerous
    const margin = 48;
    const minCamX = Math.min(ARENA_W / 2, halfViewW - margin);
    const maxCamX = Math.max(ARENA_W / 2, ARENA_W - halfViewW + margin);
    const minCamY = Math.min(ARENA_H / 2, halfViewH - margin);
    const maxCamY = Math.max(ARENA_H / 2, ARENA_H - halfViewH + margin);

    const cx = Math.max(minCamX, Math.min(maxCamX, this.cam.x));
    const cy = Math.max(minCamY, Math.min(maxCamY, this.cam.y));
    const ox = Math.floor(vw / 2 - cx * scale);
    const oy = Math.floor(vh / 2 - cy * scale);
    this.cam.ox = ox;
    this.cam.oy = oy;
    this.cam.scale = scale;

    // Background outer void outside arena walls
    ctx.fillStyle = this.lcdMode ? '#7f915b' : '#090c14';
    ctx.fillRect(0, 0, vw, vh);

    // Apply shake + arena transform
    const sx = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const sy = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    ctx.translate(ox + sx, oy + sy);
    ctx.scale(scale, scale);

    this.drawArenaFloor(ctx, cx, cy, halfViewW, halfViewH);
    this.drawSpawns(ctx);
    this.drawDrops(ctx);
    this.drawEnemies(ctx);
    this.drawPlayerAndWeapons(ctx);
    this.drawProjectiles(ctx);
    this.drawEnemyBullets(ctx);
    this.drawFx(ctx);
    this.drawParticles(ctx);
    this.drawFloats(ctx);

    ctx.restore();

    // Screen-space offscreen indicator ONLY for Wave 10 Boss (never for normal mobs, keeping off-screen unpredictability!)
    if (this.boss && this.boss.hp > 0) {
      this.drawOffscreenBossIndicator(ctx, vw, vh, dpr);
    }

    // Crisp Wave Clear / Boss Clear screen-center pixel banner during wave_ending vacuum!
    if (this.state === 'wave_ending' && this.waveEndBanner) {
      ctx.save();
      ctx.scale(dpr, dpr);
      const bw = 380;
      const bh = 58;
      const bx = Math.floor((vw - bw) / 2);
      const by = Math.floor(vh * 0.28);
      ctx.fillStyle = this.lcdMode ? 'rgba(140, 156, 107, 0.94)' : 'rgba(18, 23, 35, 0.92)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = this.lcdMode ? '#1b2412' : '#ffe047';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.font = `bold 18px 'Press Start 2P', 'DungGeunMo', monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = this.lcdMode ? '#16200c' : '#ffe047';
      ctx.fillText(this.waveEndBanner, vw / 2, by + bh / 2 + 1);
      ctx.restore();
    }
  }

  drawOffscreenBossIndicator(ctx, vw, vh, dpr) {
    const bx = this.cam.ox + this.boss.x * this.cam.scale;
    const by = this.cam.oy + this.boss.y * this.cam.scale;
    if (bx >= 24 && bx <= vw - 24 && by >= 24 && by <= vh - 24) return;

    const dx = bx - vw / 2;
    const dy = by - vh / 2;
    const a = Math.atan2(dy, dx);
    const pad = 34;
    const ix = Math.max(pad, Math.min(vw - pad, vw / 2 + Math.cos(a) * (vw / 2 - pad)));
    const iy = Math.max(pad + 32, Math.min(vh - pad, vh / 2 + Math.sin(a) * (vh / 2 - pad)));

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.translate(ix, iy);
    ctx.rotate(a);
    ctx.fillStyle = this.lcdMode ? '#1b2412' : '#ff425e';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-8, -8);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawArenaFloor(ctx, cx, cy, halfW, halfH) {
    // Arena floor base
    ctx.fillStyle = this.lcdMode ? '#9eb274' : '#171d2c';
    ctx.fillRect(0, 0, ARENA_W, ARENA_H);

    // Cull floor tile drawing to visible viewport for rock-solid 60fps
    const tile = 48;
    const startX = Math.max(0, Math.floor((cx - halfW - tile) / tile) * tile);
    const endX = Math.min(ARENA_W, Math.ceil((cx + halfW + tile) / tile) * tile);
    const startY = Math.max(0, Math.floor((cy - halfH - tile) / tile) * tile);
    const endY = Math.min(ARENA_H, Math.ceil((cy + halfH + tile) / tile) * tile);

    ctx.fillStyle = this.lcdMode ? 'rgba(27, 36, 18, 0.065)' : 'rgba(255, 255, 255, 0.028)';
    for (let y = startY; y < endY; y += tile) {
      for (let x = startX; x < endX; x += tile) {
        if (((x / tile + y / tile) & 1) === 0) {
          ctx.fillRect(x, y, tile, tile);
        }
      }
    }

    // Sector grid lines & digital coordinate markers so camera scrolling feels crisp and grounded
    const secW = 480;
    const secH = 320;
    ctx.strokeStyle = this.lcdMode ? 'rgba(27, 36, 18, 0.14)' : 'rgba(92, 238, 255, 0.07)';
    ctx.lineWidth = 2;
    for (let x = secW; x < ARENA_W; x += secW) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ARENA_H);
      ctx.stroke();
    }
    for (let y = secH; y < ARENA_H; y += secH) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ARENA_W, y);
      ctx.stroke();
    }

    ctx.font = `14px 'Press Start 2P', monospace`;
    ctx.textAlign = 'left';
    ctx.fillStyle = this.lcdMode ? 'rgba(27, 36, 18, 0.18)' : 'rgba(130, 155, 210, 0.13)';
    const rows = ['A', 'B', 'C', 'D'];
    for (let ry = 0; ry < 4; ry++) {
      for (let rx = 0; rx < 4; rx++) {
        ctx.fillText(`SEC-${rows[ry]}${rx + 1}`, rx * secW + 18, ry * secH + 30);
      }
    }

    // Center digital ring landmark
    ctx.strokeStyle = this.lcdMode ? 'rgba(27, 36, 18, 0.2)' : 'rgba(92, 238, 255, 0.11)';
    ctx.lineWidth = 2;
    ctx.strokeRect(ARENA_W / 2 - 110, ARENA_H / 2 - 110, 220, 220);

    // Chunky hazard digital arena wall border (very clear when approaching a corner!)
    ctx.strokeStyle = this.lcdMode ? '#222f14' : '#ff596c';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, ARENA_W - 8, ARENA_H - 8);

    ctx.strokeStyle = this.lcdMode ? '#3b4d25' : '#8099d1';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, ARENA_W - 24, ARENA_H - 24);
  }

  drawSpawns(ctx) {
    for (const s of this.spawns) {
      const pulse = 0.55 + Math.sin(this.globalTime * 22) * 0.4;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.strokeStyle = this.lcdMode ? `rgba(22, 32, 12, ${pulse})` : `rgba(255, 66, 94, ${pulse})`;
      ctx.lineWidth = 4;
      const r = 10 + (1 - s.timer) * 4;
      ctx.beginPath();
      ctx.moveTo(-r, -r);
      ctx.lineTo(r, r);
      ctx.moveTo(r, -r);
      ctx.lineTo(-r, r);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawDrops(ctx) {
    for (const d of this.drops) {
      const bob = Math.sin(this.globalTime * 6 + d.age * 4) * 2.5;
      const key = d.kind === 'bit' ? 'i_bit' : d.kind === 'meat' ? 'i_meat' : 'i_crate';
      const size = d.kind === 'bit' ? 18 : d.kind === 'meat' ? 24 : 30;
      drawSprite(ctx, key, d.x, d.y + bob, size, { lcdMode: this.lcdMode });
    }
  }

  drawEnemies(ctx) {
    const frame = Math.floor(this.globalTime * 4.5) & 1;

    // Clean pixel sprites only (no intrusive ground telegraph circles or '!' overlays)
    for (const e of this.enemies) {
      // Ground shadow
      ctx.fillStyle = this.lcdMode ? 'rgba(22,32,12,0.22)' : 'rgba(0,0,0,0.38)';
      ctx.fillRect(Math.round(e.x - e.radius * 0.7), Math.round(e.y + e.radius * 0.75), Math.round(e.radius * 1.4), 5);

      const flipX = this.player.x < e.x;
      // Bombers blink rapidly using their native 2-frame pixel sprite as fuse approaches detonation
      const f = e.type === 'bomber' && e.fuse > 0
        ? Math.floor(this.globalTime * 16) & 1
        : (frame + (Math.floor(e.animOffset) & 1)) & 1;

      const bossEnraged = e.isBoss && e.hp < e.maxHp * 0.5;
      const enragedBlink = bossEnraged && (Math.floor(this.globalTime * 10) & 1) === 0;

      drawSprite(ctx, ENEMY_SPECS[e.type].sprite, e.x, e.y, e.size, {
        frame: f,
        flipX,
        lcdMode: this.lcdMode,
        flash: e.hitFlash > 0 || enragedBlink,
      });

      // Compact HP bar for damaged non-boss enemies
      if (!e.isBoss && e.hp < e.maxHp) {
        const bw = Math.max(24, e.radius * 1.6);
        const bx = Math.round(e.x - bw / 2);
        const by = Math.round(e.y - e.size * 0.56);
        ctx.fillStyle = '#0c0f17';
        ctx.fillRect(bx, by, bw, 4);
        ctx.fillStyle = this.lcdMode ? '#1d2612' : '#ff5268';
        ctx.fillRect(bx, by, Math.max(1, Math.round(bw * (e.hp / e.maxHp))), 4);
      }
    }
  }

  drawPlayerAndWeapons(ctx) {
    const p = this.player;
    const moving = Math.abs(p.vx) > 5 || Math.abs(p.vy) > 5;
    const frame = Math.floor(p.animTime * (moving ? 8 : 3.2)) & 1;

    // Shadow
    ctx.fillStyle = this.lcdMode ? 'rgba(22,32,12,0.28)' : 'rgba(0,0,0,0.45)';
    ctx.fillRect(Math.round(p.x - 16), Math.round(p.y + 18), 32, 6);

    // Blink alpha on invuln
    const alpha = p.invuln > 0 && (Math.floor(this.globalTime * 22) & 1) === 0 ? 0.5 : 1;
    drawSprite(ctx, this.character.sprite, p.x, p.y, 44, {
      frame,
      flipX: p.facing < 0,
      lcdMode: this.lcdMode,
      flash: p.hitFlash > 0,
      alpha,
    });

    // Orbiting equipped weapons (up to 6!)
    const total = this.weapons.length;
    for (let i = 0; i < total; i++) {
      const w = this.weapons[i];
      const def = WEAPONS[w.id];
      const pos = this.getWeaponPosition(i, total);
      const rx = pos.x - Math.cos(w.angle) * w.recoil;
      const ry = pos.y - Math.sin(w.angle) * w.recoil;
      const flipY = Math.cos(w.angle) < 0;
      drawSprite(ctx, def.sprite, rx, ry, 24, {
        rotation: w.angle,
        flipX: false,
        lcdMode: this.lcdMode,
      });
      // Tiny tier glow dot under high-tier weapons
      if (w.tier >= 2 && !this.lcdMode) {
        ctx.fillStyle = ['', '#96a4bf', '#4cb8ff', '#c473ff', '#ffbe3b'][w.tier];
        ctx.fillRect(Math.round(rx - 2), Math.round(ry + 11), 4, 3);
      }
      void flipY;
    }
  }

  drawProjectiles(ctx) {
    for (const pr of this.projectiles) {
      if (pr.kind === 'boomerang') {
        drawSprite(ctx, 'w_bit_boomerang', pr.x, pr.y, 22, {
          rotation: pr.spin,
          lcdMode: this.lcdMode,
        });
      } else {
        ctx.fillStyle = this.lcdMode ? '#1b2412' : '#ffffff';
        const s = pr.radius * 2;
        ctx.fillRect(Math.round(pr.x - s / 2), Math.round(pr.y - s / 2), s, s);
        ctx.fillStyle = this.lcdMode ? '#394726' : pr.color;
        ctx.fillRect(Math.round(pr.x - s / 2 + 2), Math.round(pr.y - s / 2 + 2), Math.max(2, s - 4), Math.max(2, s - 4));
      }
    }
  }

  drawEnemyBullets(ctx) {
    for (const b of this.enemyBullets) {
      ctx.fillStyle = this.lcdMode ? '#16200c' : '#ff3855';
      const s = b.radius * 2;
      ctx.fillRect(Math.round(b.x - b.radius), Math.round(b.y - b.radius), s, s);
      ctx.fillStyle = this.lcdMode ? '#9eb274' : '#ffd5dc';
      ctx.fillRect(Math.round(b.x - 2), Math.round(b.y - 2), 4, 4);
    }
  }

  drawFx(ctx) {
    for (const f of this.fx) {
      const t = f.life / f.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, t);
      if (f.kind === 'slash') {
        ctx.strokeStyle = this.lcdMode ? '#1b2412' : f.color;
        ctx.lineWidth = 8 * t;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius * 0.78, f.angle - 0.95, f.angle + 0.95);
        ctx.stroke();
      } else if (f.kind === 'ring') {
        ctx.strokeStyle = this.lcdMode ? '#1b2412' : f.color;
        ctx.lineWidth = 5 * t;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius * (1.05 - t * 0.35), 0, Math.PI * 2);
        ctx.stroke();
      } else if (f.kind === 'lightning') {
        ctx.strokeStyle = this.lcdMode ? '#1b2412' : f.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        f.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else {
            const prev = f.points[idx - 1];
            const mx = (prev.x + pt.x) / 2 + (Math.random() - 0.5) * 18;
            const my = (prev.y + pt.y) / 2 + (Math.random() - 0.5) * 18;
            ctx.lineTo(mx, my);
            ctx.lineTo(pt.x, pt.y);
          }
        });
        ctx.stroke();
      } else if (f.kind === 'laser') {
        ctx.strokeStyle = this.lcdMode ? '#1b2412' : f.color;
        ctx.lineWidth = 10 * t;
        ctx.beginPath();
        ctx.moveTo(f.x1, f.y1);
        ctx.lineTo(f.x2, f.y2);
        ctx.stroke();

        ctx.strokeStyle = this.lcdMode ? '#849660' : '#ffffff';
        ctx.lineWidth = 4 * t;
        ctx.beginPath();
        ctx.moveTo(f.x1, f.y1);
        ctx.lineTo(f.x2, f.y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawParticles(ctx) {
    for (const pt of this.particles) {
      ctx.fillStyle = this.lcdMode ? '#1f2c11' : pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
  }

  drawFloats(ctx) {
    ctx.textAlign = 'center';
    for (const f of this.floats) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (f.life / f.maxLife) * 1.4);
      ctx.font = `bold ${f.size}px 'DungGeunMo', monospace`;
      ctx.fillStyle = this.lcdMode ? '#9eb274' : '#0b0e16';
      ctx.fillText(f.text, Math.round(f.x) + 2, Math.round(f.y) + 2);
      ctx.fillStyle = this.lcdMode ? '#16200c' : f.color;
      ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
      ctx.restore();
    }
  }
}
