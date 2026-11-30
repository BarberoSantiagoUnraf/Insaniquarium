import { COIN_RULES, WORLD } from '../config/constants.js';
import { createCoinData } from '../entities/coinData.js';

function createId() {
  return `coin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function defaultBottomY() {
  return WORLD.HEIGHT - COIN_RULES.RADIUS - COIN_RULES.BOTTOM_PADDING;
}

function setInputEnabled(shape, enabled) {
  if (shape?.input) {
    shape.input.enabled = enabled;
    return;
  }
  if (enabled) {
    shape?.setInteractive?.({ useHandCursor: true });
  }
}

export default class CoinPool {
  constructor(scene) {
    this.scene = scene;
    this.available = new Map();
    this.all = [];
  }

  acquire(type, { x = 0, y = 0, onCollect } = {}) {
    if (!type || !this.scene?.add) {
      return null;
    }

    const key = type.id ?? type.value;
    const pool = this.available.get(key) ?? [];
    const coin = pool.pop();

    if (coin) {
      this.resetCoin(coin, { x, y, onCollect });
      return coin;
    }

    const shape = this.scene.add.image(x, y, type.texture).setDepth(COIN_RULES.DEPTH);
    shape.setData('coinId', createId());
    const data = createCoinData({
      id: shape.getData('coinId'),
      type,
      shape,
      bottomY: defaultBottomY(),
    });
    data.onCollect = typeof onCollect === 'function' ? onCollect : null;

    shape.on('pointerdown', (pointer, localX, localY, event) => {
      event?.stopPropagation?.();
      data.onCollect?.(data);
    });
    setInputEnabled(shape, true);

    this.all.push(data);
    return data;
  }

  resetCoin(coin, { x, y, onCollect }) {
    coin.active = true;
    coin.bottomY = defaultBottomY();
    coin.resting = false;
    coin.elapsed = 0;
    coin.collecting = false;
    coin.collectElapsed = 0;
    coin.collectFrom = null;
    coin.onCollect = typeof onCollect === 'function' ? onCollect : null;
    coin.shape
      .setPosition(x, y)
      .setActive(true)
      .setVisible(true)
      .setAlpha(1)
      .setScale(1);
    setInputEnabled(coin.shape, true);
  }

  release(coin) {
    if (!coin?.active) {
      return false;
    }

    coin.active = false;
    coin.resting = false;
    coin.elapsed = 0;
    coin.collecting = false;
    coin.collectElapsed = 0;
    coin.collectFrom = null;
    coin.onCollect = null;
    coin.shape?.setActive(false)?.setVisible(false);
    setInputEnabled(coin.shape, false);

    const key = coin.type?.id ?? coin.type?.value;
    const pool = this.available.get(key) ?? [];
    if (!pool.includes(coin)) {
      pool.push(coin);
    }
    this.available.set(key, pool);
    return true;
  }

  clear() {
    for (const coin of [...this.all]) {
      if (coin.active) {
        this.release(coin);
      }
    }
  }

  destroy() {
    this.clear();
    const shapes = new Set(this.all.map((coin) => coin.shape).filter(Boolean));
    shapes.forEach((shape) => shape.destroy());
    this.all.length = 0;
    this.available.clear();
  }
}
