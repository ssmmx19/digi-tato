// DIGI-TATO Entry Point & 60fps Main Loop

import { GameEngine } from './engine.js';
import { UIController } from './ui.js';

const canvas = document.getElementById('game-canvas');

let ui = null;
const engine = new GameEngine(canvas, {
  onStateChange(state) {
    if (ui) ui.onStateChange(state);
  },
  onRefreshUI() {
    if (!ui) return;
    if (engine.state === 'levelup') {
      ui.renderLevelUp();
      ui.navRow = 0;
      ui.navCol = 0;
      ui.uiInputLockUntil = performance.now() + 200;
      ui.applyNavHighlight();
    } else if (engine.state === 'shop') {
      ui.renderShop();
      ui.applyNavHighlight();
    }
  },
});

ui = new UIController(engine);
ui.onStateChange('title');

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  engine.update(dt);
  engine.render();
  ui.updateCombatHUD();
  ui.updateHoldActions(dt);

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
