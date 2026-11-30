import { COIN_DROP, LIFE_STATES } from '../config/constants.js';
import { getFishCoinType } from '../config/fishConfig.js';

function randomDelay() {
  return COIN_DROP.MIN_DELAY + Math.random() * (COIN_DROP.MAX_DELAY - COIN_DROP.MIN_DELAY);
}

export default class CoinDropSystem {
  constructor({ spawnCoin } = {}) {
    this.spawnCoin = typeof spawnCoin === 'function' ? spawnCoin : null;
  }

  resetFishTimer(fish) {
    const transient = fish?.transient;
    if (!transient) {
      return false;
    }
    if (!transient.coinDrop) {
      transient.coinDrop = { delay: null, elapsed: 0 };
    }

    if (!getFishCoinType(fish)) {
      transient.coinDrop.delay = null;
      transient.coinDrop.elapsed = 0;
      return false;
    }

    transient.coinDrop.delay = randomDelay();
    transient.coinDrop.elapsed = 0;
    return true;
  }

  update(delta, fishes) {
    if (!Number.isFinite(delta) || delta < 0 || !Array.isArray(fishes)) {
      return;
    }

    for (const fish of fishes) {
      if (fish?.persistent?.lifeState !== LIFE_STATES.ALIVE) {
        continue;
      }

      const type = getFishCoinType(fish);
      if (!type) {
        continue;
      }

      const transient = fish.transient;
      if (!transient.coinDrop) {
        transient.coinDrop = { delay: null, elapsed: 0 };
      }
      if (!Number.isFinite(transient.coinDrop.delay)) {
        this.resetFishTimer(fish);
      }

      transient.coinDrop.elapsed += delta;
      if (transient.coinDrop.elapsed < transient.coinDrop.delay) {
        continue;
      }

      const position = transient.position ?? { x: 0, y: 0 };
      this.spawnCoin?.(type, position.x, position.y);
      this.resetFishTimer(fish);
    }
  }

  forgetFish(fish) {
    const timer = fish?.transient?.coinDrop;
    if (!timer) {
      return false;
    }
    timer.delay = null;
    timer.elapsed = 0;
    return true;
  }
}
