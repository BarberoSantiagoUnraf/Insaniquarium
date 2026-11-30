import { COIN_RULES, WORLD } from '../config/constants.js';

export function createCoinData({ id, type, shape, bottomY }) {
  const coin = {
    id,
    type,
    shape,
    active: true,
    radius: COIN_RULES.RADIUS,
    bottomY: bottomY ?? WORLD.HEIGHT - COIN_RULES.RADIUS - COIN_RULES.BOTTOM_PADDING,
    resting: false,
    elapsed: 0,
    collecting: false,
    collectElapsed: 0,
    collectFrom: null,
    onCollect: null,
  };

  Object.defineProperty(coin, 'value', {
    enumerable: true,
    get: () => coin.type?.value ?? 0,
  });

  return coin;
}
