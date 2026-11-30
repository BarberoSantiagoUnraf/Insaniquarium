import { COIN_RULES, WORLD } from '../config/constants.js';
import CoinPool from './CoinPool.js';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function worldToScreen(x, y, camera) {
  const zoom = camera?.zoom || 1;
  return {
    x: (camera?.x ?? 0) + (x - (camera?.scrollX ?? 0)) * zoom,
    y: (camera?.y ?? 0) + (y - (camera?.scrollY ?? 0)) * zoom,
  };
}

export function screenToWorld(x, y, camera) {
  const zoom = camera?.zoom || 1;
  return {
    x: (camera?.scrollX ?? 0) + (x - (camera?.x ?? 0)) / zoom,
    y: (camera?.scrollY ?? 0) + (y - (camera?.y ?? 0)) / zoom,
  };
}

function defaultBottomY(displayScale = 1) {
  const radius = COIN_RULES.RADIUS * displayScale;
  return WORLD.HEIGHT - radius - COIN_RULES.BOTTOM_PADDING;
}

function normalizeScale(scale) {
  return Number.isFinite(scale) && scale > 0 ? scale : 1;
}

export default class CoinSystem {
  constructor(scene, { onCollected, displayScale = 1 } = {}) {
    this.scene = scene;
    this.displayScale = normalizeScale(displayScale);
    this.pool = new CoinPool(scene, { displayScale: this.displayScale });
    this.active = [];
    this.onCollected = typeof onCollected === 'function' ? onCollected : null;
  }

  setDisplayScale(scale) {
    const nextScale = normalizeScale(scale);
    if (nextScale === this.displayScale) {
      return false;
    }
    this.displayScale = nextScale;
    this.pool.setDisplayScale(nextScale);
    this.resize();
    return true;
  }

  spawn(type, x, y) {
    if (!type) {
      return null;
    }

    const coin = this.pool.acquire(type, {
      x,
      y,
      onCollect: (target) => this.collect(target),
    });
    if (!coin) {
      return null;
    }

    this.active.push(coin);
    return coin;
  }

  collect(coin) {
    if (!coin?.active || coin.collecting || !this.active.includes(coin)) {
      return false;
    }

    coin.collecting = true;
    coin.collectElapsed = 0;
    coin.resting = false;
    coin.collectFrom = worldToScreen(
      coin.shape.x,
      coin.shape.y,
      this.scene?.cameras?.main,
    );
    return true;
  }

  update(delta, camera, balancePosition) {
    if (!Number.isFinite(delta) || delta < 0) {
      return;
    }

    for (let index = this.active.length - 1; index >= 0; index -= 1) {
      const coin = this.active[index];
      if (!coin.active) {
        this.active.splice(index, 1);
        continue;
      }

      if (coin.collecting) {
        this.updateCollecting(coin, index, delta, camera, balancePosition);
        continue;
      }

      if (coin.resting) {
        coin.elapsed += delta;
        if (coin.elapsed >= COIN_RULES.REST_DURATION) {
          this.releaseCoin(coin, index);
        }
        continue;
      }

      coin.shape.y = Math.min(
        coin.shape.y + (COIN_RULES.FALL_SPEED * delta) / 1000,
        coin.bottomY,
      );
      if (coin.shape.y >= coin.bottomY) {
        coin.resting = true;
        coin.elapsed = 0;
      }
    }
  }

  updateCollecting(coin, index, delta, camera, balancePosition) {
    coin.collectElapsed += delta;
    const progress = clamp(
      coin.collectElapsed / COIN_RULES.COLLECT_DURATION,
      0,
      1,
    );
    const from = coin.collectFrom ?? worldToScreen(coin.shape.x, coin.shape.y, camera);
    const to = balancePosition ?? { x: 0, y: 0 };
    const screenPoint = {
      x: from.x + (to.x - from.x) * progress,
      y: from.y + (to.y - from.y) * progress,
    };
    const worldPoint = screenToWorld(screenPoint.x, screenPoint.y, camera);
    coin.shape.setPosition(worldPoint.x, worldPoint.y);

    if (progress >= 1) {
      const value = coin.value;
      this.releaseCoin(coin, index);
      this.onCollected?.(value);
    }
  }

  releaseCoin(coin, index = this.active.indexOf(coin)) {
    this.pool.release(coin);
    if (index >= 0) {
      this.active.splice(index, 1);
    }
  }

  resize(bottomY = defaultBottomY(this.displayScale)) {
    this.active.forEach((coin) => {
      coin.radius = COIN_RULES.RADIUS * this.displayScale;
      coin.bottomY = bottomY;
      if (!coin.collecting && coin.shape.y > bottomY) {
        coin.shape.y = bottomY;
      }
    });
  }

  getActiveCoins() {
    return [...this.active];
  }

  clear() {
    for (const coin of [...this.active]) {
      this.pool.release(coin);
    }
    this.active.length = 0;
  }

  destroy() {
    this.clear();
    this.pool.destroy();
  }
}
