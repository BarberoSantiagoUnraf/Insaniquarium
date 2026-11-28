import { deriveFoodStats, generateIndividualScale } from '../config/fishConfig.js';

export function createFoodData({ id, shape, radius, bottomY, scale }) {
  const food = {
    id,
    scale: scale ?? generateIndividualScale(),
    shape,
    radius,
    bottomY,
    resting: false,
    elapsed: 0,
  };

  Object.defineProperty(food, 'stats', {
    enumerable: true,
    get: () => deriveFoodStats(food.scale),
  });

  return food;
}
