// UI Controller for DIGI-TATO (Title, HUD, Level-Up, Shop, Weapon Merge/Sell, End Screens + Full Arrow/Spacebar Navigation)

import {
  BASE_STATS,
  CHARACTERS,
  ITEMS,
  STAT_META,
  TIER_MULT,
  TIER_NAMES,
  WEAPONS,
  formatEffectsHtml,
} from './data.js';
import { renderIconToCanvas } from './sprites.js';
import { audio } from './audio.js';

export class UIController {
  constructor(engine) {
    this.engine = engine;
    this.selectedCharId = CHARACTERS[0].id;
    this.selectedWeaponUid = null;
    this.charPreviewCanvases = [];
    this.uiAnimFrame = 0;

    // Keyboard-only navigation state (Arrow Keys + Spacebar + Hold F/Enter)
    this.navRow = 0;
    this.navCol = 0;
    this.uiInputLockUntil = 0;
    this.holdState = {
      fDown: false,
      fProgress: 0,
      fTriggered: false,
      enterDown: false,
      enterProgress: 0,
      enterTriggered: false,
    };

    this.el = {
      hudCombatBar: document.getElementById('hud-combat-bar'),
      hudHpFill: document.getElementById('hud-hp-fill'),
      hudHpText: document.getElementById('hud-hp-text'),
      hudWaveLabel: document.getElementById('hud-wave-label'),
      hudTimer: document.getElementById('hud-timer'),
      hudLvLabel: document.getElementById('hud-lv-label'),
      hudXpFill: document.getElementById('hud-xp-fill'),
      hudXpText: document.getElementById('hud-xp-text'),
      hudBitsText: document.getElementById('hud-bits-text'),
      bossBarWrap: document.getElementById('boss-bar-wrap'),
      bossName: document.getElementById('boss-name'),
      bossHpFill: document.getElementById('boss-hp-fill'),
      combatBottomBar: document.getElementById('combat-bottom-bar'),
      hudWeaponStrip: document.getElementById('hud-weapon-strip'),

      btnAimMode: document.getElementById('btn-aim-mode'),
      btnLcdMode: document.getElementById('btn-lcd-mode'),
      btnSfx: document.getElementById('btn-sfx'),
      btnPause: document.getElementById('btn-pause'),

      screenTitle: document.getElementById('screen-title'),
      charGrid: document.getElementById('char-grid'),
      btnStartGame: document.getElementById('btn-start-game'),

      screenLevelup: document.getElementById('screen-levelup'),
      levelupKicker: document.getElementById('levelup-kicker'),
      levelupBits: document.getElementById('levelup-bits'),
      levelupRerollCost: document.getElementById('levelup-reroll-cost'),
      levelupRerollFill: document.getElementById('levelup-reroll-fill'),
      btnLevelupReroll: document.getElementById('btn-levelup-reroll'),
      levelupGrid: document.getElementById('levelup-grid'),

      screenShop: document.getElementById('screen-shop'),
      shopWaveKicker: document.getElementById('shop-wave-kicker'),
      shopBits: document.getElementById('shop-bits'),
      shopRerollCost: document.getElementById('shop-reroll-cost'),
      shopRerollFill: document.getElementById('shop-reroll-fill'),
      btnShopReroll: document.getElementById('btn-shop-reroll'),
      shopCards: document.getElementById('shop-cards'),
      shopWeaponCount: document.getElementById('shop-weapon-count'),
      shopWeaponSlots: document.getElementById('shop-weapon-slots'),
      shopSynergyBar: document.getElementById('shop-synergy-bar'),
      shopItemCount: document.getElementById('shop-item-count'),
      shopOwnedItems: document.getElementById('shop-owned-items'),
      weaponActionBar: document.getElementById('weapon-action-bar'),
      waInfo: document.getElementById('wa-info'),
      btnWeaponMerge: document.getElementById('btn-weapon-merge'),
      btnWeaponSell: document.getElementById('btn-weapon-sell'),
      btnWeaponClose: document.getElementById('btn-weapon-close'),
      shopCharPreview: document.getElementById('shop-char-preview'),
      shopCharName: document.getElementById('shop-char-name'),
      shopCharLv: document.getElementById('shop-char-lv'),
      shopStatsList: document.getElementById('shop-stats-list'),
      btnNextWave: document.getElementById('btn-next-wave'),
      nextWaveFill: document.getElementById('next-wave-fill'),
      nextWaveLabel: document.getElementById('next-wave-label'),

      screenPause: document.getElementById('screen-pause'),
      btnResume: document.getElementById('btn-resume'),
      btnQuitTitle: document.getElementById('btn-quit-title'),

      screenEnd: document.getElementById('screen-end'),
      endKicker: document.getElementById('end-kicker'),
      endTitle: document.getElementById('end-title'),
      endStats: document.getElementById('end-stats'),
      btnEndless: document.getElementById('btn-endless'),
      btnRetry: document.getElementById('btn-retry'),
      btnEndTitle: document.getElementById('btn-end-title'),
    };

    this.bindEvents();
    this.bindKeyboardNav();
    this.renderCharSelect();
    this.startPreviewTicker();
  }

  bindEvents() {
    const blurClick = (btn, fn) => {
      btn.addEventListener('click', () => {
        btn.blur();
        fn();
      });
    };

    blurClick(this.el.btnAimMode, () => {
      this.engine.manualAim = !this.engine.manualAim;
      this.el.btnAimMode.textContent = this.engine.manualAim ? '조준: 수동' : '조준: 자동';
      audio.play('ui');
    });

    blurClick(this.el.btnLcdMode, () => {
      this.engine.lcdMode = !this.engine.lcdMode;
      document.body.classList.toggle('lcd-mode', this.engine.lcdMode);
      this.el.btnLcdMode.textContent = this.engine.lcdMode ? '화면: LCD' : '화면: 컬러';
      audio.play('ui');
      this.refreshCurrentScreenIcons();
    });

    blurClick(this.el.btnSfx, () => {
      const on = audio.toggle();
      this.el.btnSfx.textContent = on ? 'SFX: ON' : 'SFX: OFF';
    });

    blurClick(this.el.btnPause, () => {
      this.engine.setPaused(this.engine.state !== 'paused');
    });

    blurClick(this.el.btnStartGame, () => {
      audio.unlock();
      this.engine.resetRun(this.selectedCharId);
      this.engine.startWave(1);
    });

    blurClick(this.el.btnLevelupReroll, () => {
      if (this.engine.rerollLevelUp()) {
        this.renderLevelUp();
        this.applyNavHighlight();
      }
    });

    blurClick(this.el.btnShopReroll, () => {
      if (this.engine.rerollShop()) {
        this.renderShop();
        this.applyNavHighlight();
      }
    });

    blurClick(this.el.btnWeaponMerge, () => {
      if (this.selectedWeaponUid && this.engine.mergeWeaponByUid(this.selectedWeaponUid)) {
        this.selectedWeaponUid = null;
        this.navRow = Math.max(0, this.navRow - 1);
        this.renderShop();
        this.applyNavHighlight();
      }
    });

    blurClick(this.el.btnWeaponSell, () => {
      if (this.selectedWeaponUid && this.engine.sellWeaponByUid(this.selectedWeaponUid)) {
        this.selectedWeaponUid = null;
        this.navRow = Math.max(0, this.navRow - 1);
        this.renderShop();
        this.applyNavHighlight();
      }
    });

    blurClick(this.el.btnWeaponClose, () => {
      this.selectedWeaponUid = null;
      this.navRow = Math.max(0, this.navRow - 1);
      this.renderShop();
      this.applyNavHighlight();
    });

    blurClick(this.el.btnNextWave, () => {
      this.selectedWeaponUid = null;
      this.engine.startWave(this.engine.wave + 1);
    });

    blurClick(this.el.btnResume, () => this.engine.setPaused(false));

    blurClick(this.el.btnQuitTitle, () => {
      this.engine.state = 'title';
      this.onStateChange('title');
    });

    blurClick(this.el.btnEndless, () => {
      this.engine.continueEndless();
    });

    blurClick(this.el.btnRetry, () => {
      this.engine.resetRun(this.selectedCharId);
      this.engine.startWave(1);
    });

    blurClick(this.el.btnEndTitle, () => {
      this.engine.state = 'title';
      this.onStateChange('title');
    });
  }

  // === KEYBOARD-ONLY NAVIGATION (ARROW KEYS + SPACEBAR) ===

  bindKeyboardNav() {
    window.addEventListener('keydown', (e) => {
      const state = this.engine.state;
      if (state === 'playing' || state === 'wave_ending') return;

      const key = e.key;
      const lower = key.toLowerCase();

      // Hold F -> Reroll (in Shop & Level-Up)
      if (lower === 'f' && (state === 'shop' || state === 'levelup')) {
        e.preventDefault();
        if (!this.holdState.fDown) {
          this.holdState.fDown = true;
          this.holdState.fTriggered = false;
        }
        return;
      }

      // Hold Enter -> Start Wave (in Shop, or Start Game on Title!)
      if (key === 'Enter' && (state === 'shop' || state === 'title')) {
        e.preventDefault();
        if (!this.holdState.enterDown) {
          this.holdState.enterDown = true;
          this.holdState.enterTriggered = false;
        }
        return;
      }

      const isUp = key === 'ArrowUp' || lower === 'w';
      const isDown = key === 'ArrowDown' || lower === 's';
      const isLeft = key === 'ArrowLeft' || lower === 'a';
      const isRight = key === 'ArrowRight' || lower === 'd';
      const isConfirm = key === ' ' || key === 'Spacebar' || (key === 'Enter' && state !== 'shop' && state !== 'title');

      if (!isUp && !isDown && !isLeft && !isRight && !isConfirm) return;
      e.preventDefault();

      if (isConfirm && performance.now() < this.uiInputLockUntil) return;

      const grid = this.getNavGrid(state);
      if (grid.length === 0) return;

      this.clampNav(grid);

      if (isLeft) {
        const row = grid[this.navRow];
        this.navCol = (this.navCol - 1 + row.length) % row.length;
        this.onNavMoved(state);
      } else if (isRight) {
        const row = grid[this.navRow];
        this.navCol = (this.navCol + 1) % row.length;
        this.onNavMoved(state);
      } else if (isUp) {
        this.navRow = (this.navRow - 1 + grid.length) % grid.length;
        this.clampNav(grid);
        this.onNavMoved(state);
      } else if (isDown) {
        this.navRow = (this.navRow + 1) % grid.length;
        this.clampNav(grid);
        this.onNavMoved(state);
      } else if (isConfirm) {
        const item = grid[this.navRow][this.navCol];
        if (item && item.activate) {
          audio.unlock();
          item.activate();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      const lower = e.key.toLowerCase();
      if (lower === 'f') {
        this.holdState.fDown = false;
        this.holdState.fProgress = 0;
        this.holdState.fTriggered = false;
        this.syncHoldFills();
      }
      if (e.key === 'Enter') {
        this.holdState.enterDown = false;
        this.holdState.enterProgress = 0;
        this.holdState.enterTriggered = false;
        this.syncHoldFills();
      }
    });

    window.addEventListener('blur', () => {
      this.resetHoldState();
    });
  }

  resetHoldState() {
    this.holdState.fDown = false;
    this.holdState.fProgress = 0;
    this.holdState.fTriggered = false;
    this.holdState.enterDown = false;
    this.holdState.enterProgress = 0;
    this.holdState.enterTriggered = false;
    this.syncHoldFills();
  }

  syncHoldFills() {
    const fPct = `${Math.round(this.holdState.fProgress * 100)}%`;
    const ePct = `${Math.round(this.holdState.enterProgress * 100)}%`;
    if (this.el.shopRerollFill) this.el.shopRerollFill.style.width = this.engine.state === 'shop' ? fPct : '0%';
    if (this.el.levelupRerollFill) this.el.levelupRerollFill.style.width = this.engine.state === 'levelup' ? fPct : '0%';
    if (this.el.nextWaveFill) this.el.nextWaveFill.style.width = this.engine.state === 'shop' ? ePct : '0%';
  }

  updateHoldActions(dt) {
    const state = this.engine.state;
    const holdDur = 0.42;

    if (this.holdState.fDown && (state === 'shop' || state === 'levelup')) {
      const canAfford =
        state === 'shop'
          ? this.engine.bits >= this.engine.getShopRerollCost()
          : this.engine.bits >= this.engine.getLevelUpRerollCost();
      if (canAfford && !this.holdState.fTriggered) {
        this.holdState.fProgress = Math.min(1, this.holdState.fProgress + dt / holdDur);
        if (this.holdState.fProgress >= 1) {
          this.holdState.fProgress = 0;
          this.holdState.fTriggered = true; // Require brief release or clean single reroll per hold
          audio.unlock();
          if (state === 'shop' && this.engine.rerollShop()) {
            this.renderShop();
            this.applyNavHighlight();
          } else if (state === 'levelup' && this.engine.rerollLevelUp()) {
            this.renderLevelUp();
            this.applyNavHighlight();
          }
        }
      } else {
        this.holdState.fProgress = 0;
      }
      this.syncHoldFills();
    } else if (this.holdState.fProgress > 0) {
      this.holdState.fProgress = 0;
      this.syncHoldFills();
    }

    if (this.holdState.enterDown && (state === 'shop' || state === 'title')) {
      if (!this.holdState.enterTriggered) {
        this.holdState.enterProgress = Math.min(1, this.holdState.enterProgress + dt / 0.45);
        if (this.holdState.enterProgress >= 1) {
          this.holdState.enterProgress = 0;
          this.holdState.enterTriggered = true;
          audio.unlock();
          if (state === 'shop') {
            this.selectedWeaponUid = null;
            this.engine.startWave(this.engine.wave + 1);
          } else if (state === 'title') {
            this.engine.resetRun(this.selectedCharId);
            this.engine.startWave(1);
          }
        }
      }
      this.syncHoldFills();
    } else if (this.holdState.enterProgress > 0) {
      this.holdState.enterProgress = 0;
      this.syncHoldFills();
    }
  }

  onNavMoved(state) {
    audio.play('ui');
    // On Title screen, moving horizontally across character row updates selected character live!
    if (state === 'title' && this.navRow === 0) {
      const ch = CHARACTERS[this.navCol];
      if (ch && this.selectedCharId !== ch.id) {
        this.selectedCharId = ch.id;
        this.renderCharSelect();
      }
    }
    this.applyNavHighlight();
  }

  getNavGrid(state = this.engine.state) {
    if (state === 'title') {
      const charEls = [...this.el.charGrid.querySelectorAll('.char-card')];
      const rows = [];
      if (charEls.length > 0) {
        rows.push(
          charEls.map((el, i) => ({
            el,
            activate: () => {
              this.selectedCharId = CHARACTERS[i].id;
              this.engine.resetRun(this.selectedCharId);
              this.engine.startWave(1);
            },
          }))
        );
      }
      rows.push([{ el: this.el.btnStartGame, activate: () => this.el.btnStartGame.click() }]);
      rows.push([
        { el: this.el.btnAimMode, activate: () => this.el.btnAimMode.click() },
        { el: this.el.btnLcdMode, activate: () => this.el.btnLcdMode.click() },
        { el: this.el.btnSfx, activate: () => this.el.btnSfx.click() },
      ]);
      return rows;
    }

    if (state === 'levelup') {
      const cards = [...this.el.levelupGrid.querySelectorAll('.upgrade-card')];
      const rows = [];
      if (cards.length > 0) {
        rows.push(cards.map((el, i) => ({ el, activate: () => this.engine.pickLevelUp(i) })));
      }
      rows.push([{ el: this.el.btnLevelupReroll, activate: () => this.el.btnLevelupReroll.click() }]);
      return rows;
    }

    if (state === 'shop') {
      const rows = [];
      // Row 0: Reroll + Next Wave
      rows.push([
        { el: this.el.btnShopReroll, activate: () => this.el.btnShopReroll.click() },
        { el: this.el.btnNextWave, activate: () => this.el.btnNextWave.click() },
      ]);

      // Row 1 & 2: Unsold Shop Cards (Buy buttons row, Lock buttons row)
      const buyBtns = [...this.el.shopCards.querySelectorAll('.buy-btn')];
      const lockBtns = [...this.el.shopCards.querySelectorAll('.lock-btn')];
      if (buyBtns.length > 0) {
        rows.push(buyBtns.map((el) => ({ el, activate: () => el.click() })));
      }
      if (lockBtns.length > 0) {
        rows.push(lockBtns.map((el) => ({ el, activate: () => el.click() })));
      }

      // Row 3: Equipped Weapon Slots (clicking via Space opens weapon action bar & focuses it!)
      const wepSlots = [...this.el.shopWeaponSlots.querySelectorAll('.weapon-slot:not(.empty)')];
      if (wepSlots.length > 0) {
        rows.push(
          wepSlots.map((el) => ({
            el,
            activate: () => {
              const uid = Number(el.dataset.uid);
              this.selectedWeaponUid = this.selectedWeaponUid === uid ? null : uid;
              audio.play('ui');
              this.renderShop();
              if (this.selectedWeaponUid !== null) {
                const newGrid = this.getNavGrid('shop');
                // Jump focus directly into the opened Weapon Action Bar row!
                const actionRowIdx = newGrid.findIndex((r) =>
                  r.some((it) => it.el === this.el.btnWeaponSell || it.el === this.el.btnWeaponMerge)
                );
                if (actionRowIdx >= 0) {
                  this.navRow = actionRowIdx;
                  this.navCol = 0;
                }
              }
              this.applyNavHighlight();
            },
          }))
        );
      }

      // Row 4: Weapon Action Bar (when open)
      if (!this.el.weaponActionBar.hidden) {
        const waBtns = [];
        if (!this.el.btnWeaponMerge.hidden) {
          waBtns.push({ el: this.el.btnWeaponMerge, activate: () => this.el.btnWeaponMerge.click() });
        }
        waBtns.push({ el: this.el.btnWeaponSell, activate: () => this.el.btnWeaponSell.click() });
        waBtns.push({ el: this.el.btnWeaponClose, activate: () => this.el.btnWeaponClose.click() });
        rows.push(waBtns);
      }

      // Bottom Row: Next Wave button (easy downward reach!)
      rows.push([{ el: this.el.btnNextWave, activate: () => this.el.btnNextWave.click() }]);
      return rows;
    }

    if (state === 'paused') {
      return [
        [{ el: this.el.btnResume, activate: () => this.el.btnResume.click() }],
        [{ el: this.el.btnQuitTitle, activate: () => this.el.btnQuitTitle.click() }],
        [
          { el: this.el.btnAimMode, activate: () => this.el.btnAimMode.click() },
          { el: this.el.btnLcdMode, activate: () => this.el.btnLcdMode.click() },
          { el: this.el.btnSfx, activate: () => this.el.btnSfx.click() },
        ],
      ];
    }

    if (state === 'victory' || state === 'gameover') {
      const btns = [];
      if (!this.el.btnEndless.hidden) btns.push({ el: this.el.btnEndless, activate: () => this.el.btnEndless.click() });
      btns.push({ el: this.el.btnRetry, activate: () => this.el.btnRetry.click() });
      btns.push({ el: this.el.btnEndTitle, activate: () => this.el.btnEndTitle.click() });
      return [btns];
    }

    return [];
  }

  clampNav(grid) {
    if (grid.length === 0) {
      this.navRow = 0;
      this.navCol = 0;
      return;
    }
    this.navRow = Math.max(0, Math.min(grid.length - 1, this.navRow));
    this.navCol = Math.max(0, Math.min(grid[this.navRow].length - 1, this.navCol));
  }

  clearNavHighlight() {
    document.querySelectorAll('.kb-focus').forEach((el) => el.classList.remove('kb-focus'));
  }

  applyNavHighlight(cachedGrid = null) {
    this.clearNavHighlight();
    const state = this.engine.state;
    if (state === 'playing' || state === 'wave_ending') return;
    const grid = cachedGrid || this.getNavGrid(state);
    if (grid.length === 0) return;
    this.clampNav(grid);
    const target = grid[this.navRow][this.navCol];
    if (target && target.el) {
      target.el.classList.add('kb-focus');
    }
  }

  startPreviewTicker() {
    setInterval(() => {
      this.uiAnimFrame = (this.uiAnimFrame + 1) & 1;
      for (const item of this.charPreviewCanvases) {
        renderIconToCanvas(item.canvas, item.sprite, this.engine.lcdMode, this.uiAnimFrame);
      }
      if (this.engine.state === 'shop' && this.engine.character) {
        renderIconToCanvas(this.el.shopCharPreview, this.engine.character.sprite, this.engine.lcdMode, this.uiAnimFrame);
      }
    }, 360);
  }

  refreshCurrentScreenIcons() {
    this.renderCharSelect();
    if (this.engine.state === 'levelup') this.renderLevelUp();
    if (this.engine.state === 'shop') this.renderShop();
    if (this.engine.state === 'playing' || this.engine.state === 'paused') this.renderMiniWeaponStrip();
    this.applyNavHighlight();
  }

  onStateChange(state) {
    const inCombat = state === 'playing' || state === 'wave_ending' || state === 'paused';
    this.el.hudCombatBar.hidden = !inCombat;
    this.el.combatBottomBar.hidden = !inCombat;
    this.el.btnPause.hidden = !inCombat;

    this.el.screenTitle.hidden = state !== 'title';
    this.el.screenLevelup.hidden = state !== 'levelup';
    this.el.screenShop.hidden = state !== 'shop';
    this.el.screenPause.hidden = state !== 'paused';
    this.el.screenEnd.hidden = state !== 'gameover' && state !== 'victory';

    // Short guard so holding Space/Enter/F during transitions never triggers accidental picks
    this.uiInputLockUntil = performance.now() + 260;
    this.resetHoldState();

    if (state === 'playing') {
      this.clearNavHighlight();
      this.renderMiniWeaponStrip();
      this.updateCombatHUD();
    } else if (state === 'levelup') {
      this.navRow = 0;
      this.navCol = 0;
      this.renderLevelUp();
      this.applyNavHighlight();
    } else if (state === 'shop') {
      this.selectedWeaponUid = null;
      this.renderShop();
      // Default focus onto first shop card Buy button (Row 1, Col 0)
      const grid = this.getNavGrid('shop');
      this.navRow = grid.length > 1 ? 1 : 0;
      this.navCol = 0;
      this.applyNavHighlight(grid);
    } else if (state === 'paused') {
      this.navRow = 0;
      this.navCol = 0;
      this.applyNavHighlight();
    } else if (state === 'gameover' || state === 'victory') {
      this.navRow = 0;
      this.navCol = 0;
      this.renderEndScreen(state === 'victory');
      this.applyNavHighlight();
    } else if (state === 'title') {
      this.el.bossBarWrap.hidden = true;
      const charIdx = Math.max(0, CHARACTERS.findIndex((c) => c.id === this.selectedCharId));
      this.navRow = 0;
      this.navCol = charIdx;
      this.renderCharSelect();
      this.applyNavHighlight();
    }
  }

  renderCharSelect() {
    this.el.charGrid.innerHTML = '';
    this.charPreviewCanvases = [];

    CHARACTERS.forEach((ch, idx) => {
      const card = document.createElement('div');
      card.className = `char-card ${ch.id === this.selectedCharId ? 'selected' : ''}`;
      const startWep = WEAPONS[ch.startWeapon];

      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      renderIconToCanvas(canvas, ch.sprite, this.engine.lcdMode, this.uiAnimFrame);
      this.charPreviewCanvases.push({ canvas, sprite: ch.sprite });

      card.appendChild(canvas);
      card.insertAdjacentHTML(
        'beforeend',
        `
        <div class="char-name">${ch.name}</div>
        <div class="char-role">${ch.role}</div>
        <div class="char-start-wep">기본 무기: ${startWep.name}</div>
        <div class="char-trait">${ch.traitText}</div>
      `
      );

      card.addEventListener('click', () => {
        this.selectedCharId = ch.id;
        this.navRow = 0;
        this.navCol = idx;
        audio.play('ui');
        this.renderCharSelect();
        this.applyNavHighlight();
      });

      this.el.charGrid.appendChild(card);
    });
  }

  updateCombatHUD() {
    const e = this.engine;
    if (e.state !== 'playing' && e.state !== 'wave_ending' && e.state !== 'paused') return;

    const hpPct = Math.max(0, Math.min(100, (e.player.hp / e.stats.maxHp) * 100));
    this.el.hudHpFill.style.width = `${hpPct}%`;
    this.el.hudHpText.textContent = `${Math.ceil(e.player.hp)} / ${e.stats.maxHp}`;

    const xpPct = Math.max(0, Math.min(100, (e.xp / e.xpToNext) * 100));
    this.el.hudLvLabel.textContent = `LV.${e.level}`;
    this.el.hudXpFill.style.width = `${xpPct}%`;
    this.el.hudXpText.textContent = `${e.xp} / ${e.xpToNext}`;

    this.el.hudWaveLabel.textContent = `WAVE ${e.wave}`;
    const sec = Math.ceil(e.waveTimer);
    this.el.hudTimer.textContent = `${sec}`;
    this.el.hudTimer.classList.toggle('urgent', sec <= 5 && e.state === 'playing');
    this.el.hudBitsText.textContent = `${e.bits}`;

    if (e.boss && e.boss.hp > 0) {
      this.el.bossBarWrap.hidden = false;
      const enragedTag = e.boss.hp < e.boss.maxHp * 0.5 ? ' [ENRAGED!]' : '';
      const prefix = e.boss.bossTier >= 2 ? 'FINAL BOSS' : 'BOSS';
      this.el.bossName.textContent = `${prefix} :: ${e.boss.bossName}${enragedTag}`;
      this.el.bossHpFill.style.width = `${Math.max(0, (e.boss.hp / e.boss.maxHp) * 100)}%`;
    } else {
      this.el.bossBarWrap.hidden = true;
    }
  }

  renderMiniWeaponStrip() {
    this.el.hudWeaponStrip.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const w = this.engine.weapons[i];
      const slot = document.createElement('div');
      slot.className = `mini-weapon-slot ${w ? `tier-${w.tier}` : ''}`;
      if (w) {
        const def = WEAPONS[w.id];
        const c = document.createElement('canvas');
        c.width = 28;
        c.height = 28;
        renderIconToCanvas(c, def.sprite, this.engine.lcdMode);
        slot.appendChild(c);
        slot.insertAdjacentHTML('beforeend', `<span class="mini-weapon-tier">${TIER_NAMES[w.tier]}</span>`);
      } else {
        slot.style.opacity = '0.28';
      }
      this.el.hudWeaponStrip.appendChild(slot);
    }
  }

  renderLevelUp() {
    const e = this.engine;
    this.el.levelupKicker.textContent = `LEVEL UP! (남은 진화 ${e.pendingLevelUps}회) · 방향키 + SPACE 선택`;
    this.el.levelupBits.textContent = `${e.bits}`;
    const rrCost = e.getLevelUpRerollCost();
    this.el.levelupRerollCost.textContent = `${rrCost}`;
    this.el.btnLevelupReroll.disabled = e.bits < rrCost;

    this.el.levelupGrid.innerHTML = '';
    e.levelupOffers.forEach((offer, idx) => {
      const meta = STAT_META.find((m) => m.key === offer.stat);
      const label = meta ? meta.label : offer.stat;
      const suffix = meta ? meta.suffix : '';

      const card = document.createElement('div');
      card.className = `upgrade-card tier-${offer.tier}`;

      const c = document.createElement('canvas');
      c.width = 48;
      c.height = 48;
      renderIconToCanvas(c, offer.sprite, e.lcdMode);

      card.insertAdjacentHTML('beforeend', `<span class="card-tier-tag tier-text-${offer.tier}">TIER ${TIER_NAMES[offer.tier]}</span>`);
      card.appendChild(c);
      card.insertAdjacentHTML(
        'beforeend',
        `
        <div class="card-title">${offer.name}</div>
        <div class="card-desc"><span class="stat-pos">${label} +${offer.value}${suffix}</span></div>
        <button class="px-btn sm primary full-w">선택 (SPACE)</button>
      `
      );

      card.addEventListener('click', () => e.pickLevelUp(idx));
      this.el.levelupGrid.appendChild(card);
    });
  }

  renderShop() {
    const e = this.engine;
    const clearTag = e.wave % 10 === 0 ? `WAVE ${e.wave}/20 BOSS CLEAR!` : `WAVE ${e.wave}/20 CLEAR!`;
    this.el.shopWaveKicker.textContent = `${clearTag} · SPACE 선택 · F 꾹 리롤 · ENTER 꾹 출격`;
    this.el.shopBits.textContent = `${e.bits}`;
    const rrCost = e.getShopRerollCost();
    this.el.shopRerollCost.textContent = `${rrCost}`;
    this.el.btnShopReroll.disabled = e.bits < rrCost;
    const nextW = e.wave + 1;
    const bossLabel = nextW % 10 === 0 ? (nextW === 20 ? ' [FINAL BOSS]' : ' [BOSS]') : '';
    this.el.nextWaveLabel.textContent = `웨이브 ${nextW}${bossLabel} 출격 [ENTER 꾹] ▶`;

    // 1. Shop Cards
    this.el.shopCards.innerHTML = '';
    e.shopOffers.forEach((offer, idx) => {
      const card = document.createElement('div');
      if (offer.sold) {
        card.className = 'shop-card sold';
        card.innerHTML = `<div class="sc-type">SOLD OUT</div>`;
        this.el.shopCards.appendChild(card);
        return;
      }

      card.className = `shop-card tier-${offer.tier} ${offer.locked ? 'locked' : ''}`;
      const head = document.createElement('div');
      head.className = 'sc-head';
      const c = document.createElement('canvas');
      c.width = 40;
      c.height = 40;

      let title = '';
      let sub = '';
      let tagsHtml = '';
      let bodyHtml = '';
      let buyLabel = `구매 ◆${offer.price}`;
      let canBuy = e.bits >= offer.price;

      if (offer.kind === 'weapon') {
        const def = WEAPONS[offer.id];
        renderIconToCanvas(c, def.sprite, e.lcdMode);
        title = def.name;
        sub = `무기 · TIER ${TIER_NAMES[offer.tier]}`;
        tagsHtml = def.tags.map((t) => `<span class="tag-chip">${t}</span>`).join('');
        const estDmg = Math.max(
          1,
          Math.round((def.baseDmg * TIER_MULT[offer.tier] + (e.stats[def.scaleStat] || 0) * def.scaleRatio) * (1 + e.stats.damagePct / 100))
        );
        const estCd = Math.max(
          0.14,
          (def.cooldown * (1 - (offer.tier - 1) * 0.06)) / Math.max(0.35, 1 + e.stats.atkSpdPct / 100)
        ).toFixed(2);
        bodyHtml = `
          <div>공격력: <b class="stat-pos">${estDmg}</b> · 쿨타임: <b>${estCd}s</b></div>
          <div style="margin-top:4px">${def.desc}</div>
        `;

        const slotCheck = e.canAutoMergeOrBuyWeapon(offer.id, offer.tier);
        if (!slotCheck.ok) {
          canBuy = false;
          buyLabel = '슬롯 가득';
        } else if (slotCheck.mode === 'merge') {
          buyLabel = `합성 구매 ◆${offer.price}`;
        }
      } else {
        const def = ITEMS.find((it) => it.id === offer.id);
        renderIconToCanvas(c, def.sprite, e.lcdMode);
        title = def.name;
        sub = `아이템 · TIER ${TIER_NAMES[offer.tier]}`;
        bodyHtml = formatEffectsHtml(def.effects);
      }

      head.appendChild(c);
      head.insertAdjacentHTML(
        'beforeend',
        `<div class="sc-meta"><div class="sc-name">${title}</div><div class="sc-type tier-text-${offer.tier}">${sub}</div></div>`
      );
      card.appendChild(head);

      if (tagsHtml) {
        card.insertAdjacentHTML('beforeend', `<div class="sc-tags">${tagsHtml}</div>`);
      }

      card.insertAdjacentHTML('beforeend', `<div class="sc-body">${bodyHtml}</div>`);

      const actions = document.createElement('div');
      actions.className = 'sc-actions';

      const buyBtn = document.createElement('button');
      buyBtn.className = 'px-btn sm primary buy-btn';
      buyBtn.textContent = buyLabel;
      buyBtn.disabled = !canBuy;
      buyBtn.addEventListener('click', () => {
        buyBtn.blur();
        if (e.buyShopOffer(idx)) {
          this.renderShop();
          this.applyNavHighlight();
        }
      });

      const lockBtn = document.createElement('button');
      lockBtn.className = `px-btn sm lock-btn ${offer.locked ? 'warn' : ''}`;
      lockBtn.textContent = offer.locked ? '잠금됨' : '잠금';
      lockBtn.addEventListener('click', () => {
        lockBtn.blur();
        e.toggleOfferLock(idx);
        this.renderShop();
        this.applyNavHighlight();
      });

      actions.appendChild(buyBtn);
      actions.appendChild(lockBtn);
      card.appendChild(actions);

      this.el.shopCards.appendChild(card);
    });

    // 2. Equipped 6 Weapon Slots
    this.el.shopWeaponCount.textContent = `${e.weapons.length}`;
    this.el.shopWeaponSlots.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const w = e.weapons[i];
      const slot = document.createElement('div');
      if (!w) {
        slot.className = 'weapon-slot empty';
        slot.innerHTML = `<span style="font-size:11px;color:var(--text-dim)">빈 슬롯</span>`;
        this.el.shopWeaponSlots.appendChild(slot);
        continue;
      }

      const def = WEAPONS[w.id];
      const mergeable = w.tier < 4 && e.weapons.some((o) => o.uid !== w.uid && o.id === w.id && o.tier === w.tier);
      slot.className = `weapon-slot tier-${w.tier} ${this.selectedWeaponUid === w.uid ? 'selected' : ''}`;
      slot.dataset.uid = `${w.uid}`;
      slot.title = `${def.name} (Tier ${TIER_NAMES[w.tier]}) - SPACE/클릭하여 합성/분해`;

      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      renderIconToCanvas(c, def.sprite, e.lcdMode);
      slot.appendChild(c);

      if (mergeable) {
        slot.insertAdjacentHTML('beforeend', `<span class="ws-merge-dot" title="합성 가능!">▲</span>`);
      }
      slot.insertAdjacentHTML('beforeend', `<span class="ws-tier">${TIER_NAMES[w.tier]}</span>`);

      slot.addEventListener('click', () => {
        this.selectedWeaponUid = this.selectedWeaponUid === w.uid ? null : w.uid;
        audio.play('ui');
        this.renderShop();
        this.applyNavHighlight();
      });

      this.el.shopWeaponSlots.appendChild(slot);
    }

    // 3. Synergies
    this.el.shopSynergyBar.innerHTML = '';
    const syns = e.getActiveSynergies();
    if (syns.length === 0) {
      this.el.shopSynergyBar.innerHTML = `<span class="synergy-badge inactive">시너지 없음</span>`;
    } else {
      for (const s of syns) {
        const b = document.createElement('span');
        b.className = `synergy-badge ${s.activeLevel > 0 ? '' : 'inactive'}`;
        b.textContent = `${s.tag} ${s.count}/${s.nextLevel}`;
        b.title = s.bonus ? `활성 보너스: ${s.bonus.text}` : `${s.nextLevel}개 장착 시 시너지 활성`;
        this.el.shopSynergyBar.appendChild(b);
      }
    }

    // 4. Owned Items
    const totalItemCount = e.ownedItems.reduce((sum, it) => sum + it.count, 0);
    this.el.shopItemCount.textContent = `${totalItemCount}`;
    this.el.shopOwnedItems.innerHTML = '';
    if (e.ownedItems.length === 0) {
      this.el.shopOwnedItems.innerHTML = `<span style="font-size:11px;color:var(--text-dim)">아직 구매한 칩/간식이 없습니다.</span>`;
    } else {
      for (const entry of e.ownedItems) {
        const def = ITEMS.find((it) => it.id === entry.id);
        if (!def) continue;
        const chip = document.createElement('div');
        chip.className = `owned-item-chip tier-${def.tier}`;
        const effSummary = Object.entries(def.effects)
          .map(([k, v]) => {
            const m = STAT_META.find((sm) => sm.key === k);
            return `${m ? m.label : k} ${v > 0 ? '+' : ''}${v}${m ? m.suffix : ''}`;
          })
          .join(', ');
        chip.title = `${def.name} x${entry.count} (${effSummary})`;

        const c = document.createElement('canvas');
        c.width = 24;
        c.height = 24;
        renderIconToCanvas(c, def.sprite, e.lcdMode);
        chip.appendChild(c);
        if (entry.count > 1) {
          chip.insertAdjacentHTML('beforeend', `<span class="owned-item-count">x${entry.count}</span>`);
        }
        this.el.shopOwnedItems.appendChild(chip);
      }
    }

    // 5. Selected Weapon Action Bar
    const selWep = e.weapons.find((w) => w.uid === this.selectedWeaponUid);
    if (selWep) {
      const def = WEAPONS[selWep.id];
      const canMerge =
        selWep.tier < 4 && e.weapons.some((o) => o.uid !== selWep.uid && o.id === selWep.id && o.tier === selWep.tier);
      const refund = e.getWeaponSellValue(selWep);
      this.el.weaponActionBar.hidden = false;
      this.el.waInfo.innerHTML = `<b>${def.name}</b> <span class="tier-text-${selWep.tier}">TIER ${TIER_NAMES[selWep.tier]}</span> (${def.tags.join(' · ')})`;
      this.el.btnWeaponMerge.hidden = !canMerge;
      this.el.btnWeaponSell.textContent = `분해 (+◆${refund})`;
      this.el.btnWeaponSell.disabled = e.weapons.length <= 1;
    } else {
      this.el.weaponActionBar.hidden = true;
    }

    // 6. Right Sidebar: Character + Live Stats
    renderIconToCanvas(this.el.shopCharPreview, e.character.sprite, e.lcdMode, this.uiAnimFrame);
    this.el.shopCharName.textContent = e.character.name;
    this.el.shopCharLv.textContent = `LV.${e.level} · WAVE ${e.wave}`;

    this.el.shopStatsList.innerHTML = '';
    for (const meta of STAT_META) {
      const val = Math.round(e.stats[meta.key] || 0);
      const base = BASE_STATS[meta.key] || 0;
      const cls = val > base ? 'pos' : val < base ? 'neg' : '';
      this.el.shopStatsList.insertAdjacentHTML(
        'beforeend',
        `
        <div class="stat-row">
          <span class="stat-name">${meta.label}</span>
          <span class="stat-val ${cls}">${val}${meta.suffix}</span>
        </div>
      `
      );
    }
  }

  renderEndScreen(isVictory) {
    const e = this.engine;
    this.el.endKicker.textContent = isVictory ? 'WAVE 20 FINAL BOSS CLEARED!' : 'SIGNAL LOST';
    this.el.endTitle.textContent = isVictory ? 'VICTORY!' : 'GAME OVER';
    this.el.btnEndless.hidden = !isVictory;

    this.el.endStats.innerHTML = `
      <div class="end-stat-box"><div class="end-stat-label">도달 웨이브</div><div class="end-stat-value">WAVE ${e.wave}</div></div>
      <div class="end-stat-box"><div class="end-stat-label">달성 레벨</div><div class="end-stat-value">LV.${e.level}</div></div>
      <div class="end-stat-box"><div class="end-stat-label">처치한 바이러스</div><div class="end-stat-value">${e.totalKills}</div></div>
      <div class="end-stat-box"><div class="end-stat-label">누적 획득 비트</div><div class="end-stat-value">◆ ${e.totalBitsEarned}</div></div>
    `;
  }
}
