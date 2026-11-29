import { canConsumeBaseFood, canConsumeFish, GROWTH_INTAKE_RATIO } from '../config/fishConfig.js';
import { FISH_REMOVAL_REASONS, LIFE_STATES } from '../config/constants.js';

function isFishAlive(fish) {
  return fish?.persistent?.lifeState === LIFE_STATES.ALIVE;
}

function failure(reason) {
  return { consumed: false, reason };
}

export default class ConsumptionSystem {
  constructor({
    entityManager = null,
    hungerSystem = null,
    growthSystem = null,
    removeFood = null,
    removeFish = null,
    onConsumed = null,
  } = {}) {
    this.entityManager = entityManager;
    this.hungerSystem = hungerSystem;
    this.growthSystem = growthSystem;
    this.removeFood = removeFood;
    this.removeFish = removeFish;
    this.onConsumed = onConsumed;
    this.consumedTargets = new Set();
  }

  targetKey(type, id) {
    if (id === null || id === undefined) return null;
    return `${type}:${String(id)}`;
  }

  isConsumed(type, id) {
    const key = this.targetKey(type, id);
    return key !== null && this.consumedTargets.has(key);
  }

  consumeFood(consumer, food, foods = []) {
    if (!isFishAlive(consumer)) return failure('dead-consumer');
    if (!food || !foods.includes(food) || food.shape?.active === false) return failure('missing-food');
    if (!canConsumeBaseFood(consumer)) return failure('incompatible');

    const foodId = food.id ?? food.shape;
    if (this.isConsumed('food', foodId)) return failure('already-consumed');

    const key = this.targetKey('food', foodId);
    if (key) this.consumedTargets.add(key);
    const removed = this.removeFood?.(food);
    if (!removed) {
      if (key) this.consumedTargets.delete(key);
      return failure('remove-failed');
    }

    const effectiveWeight = food.stats?.effectiveWeight;
    this.applyEffects(consumer, effectiveWeight, GROWTH_INTAKE_RATIO.FOOD);
    return {
      consumed: true,
      type: 'food',
      targetId: foodId,
      effectiveWeight,
      ingestedWeight: effectiveWeight,
      ratio: GROWTH_INTAKE_RATIO.FOOD,
    };
  }

  consumePrey(consumer, target) {
    if (!isFishAlive(consumer)) return failure('dead-consumer');
    const targetId = target?.persistent?.id;
    if (targetId === undefined || targetId === null) return failure('missing-target');
    if (target.persistent.lifeState !== LIFE_STATES.ALIVE) return failure('inactive-target');
    if (this.entityManager && this.entityManager.getFishById(targetId) !== target) {
      return failure('missing-target');
    }
    if (!canConsumeFish(consumer, target)) return failure('incompatible');
    if (this.isConsumed('fish', targetId)) return failure('already-consumed');

    const key = this.targetKey('fish', targetId);
    this.consumedTargets.add(key);
    const removed = this.removeFish?.(target, { reason: FISH_REMOVAL_REASONS.DEVOUR });
    if (!removed) {
      this.consumedTargets.delete(key);
      return failure('remove-failed');
    }

    const effectiveWeight = target.stats?.effectiveWeight;
    this.applyEffects(consumer, effectiveWeight, GROWTH_INTAKE_RATIO.PREY);
    return {
      consumed: true,
      type: 'fish',
      targetId,
      effectiveWeight,
      ingestedWeight: effectiveWeight,
      ratio: GROWTH_INTAKE_RATIO.PREY,
    };
  }

  applyEffects(consumer, effectiveWeight, ratio) {
    this.growthSystem?.registerIntake(consumer, effectiveWeight, ratio);
    this.hungerSystem?.recover(consumer);
    this.onConsumed?.(consumer);
  }
}
