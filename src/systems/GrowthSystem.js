import { GROWTH_STAGES } from '../config/constants.js';
import { GROWTH_REQUIREMENT_MULTIPLIER, GROWTH_STAGE_ORDER } from '../config/fishConfig.js';

function isValidNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function isPositiveNumber(value) {
  return isValidNumber(value) && value > 0;
}

function randomRequirementMultiplier() {
  const { MIN, MAX } = GROWTH_REQUIREMENT_MULTIPLIER;
  return MIN + Math.random() * (MAX - MIN);
}

export default class GrowthSystem {
  constructor({ onGrowthStageChange } = {}) {
    this.onGrowthStageChange = typeof onGrowthStageChange === 'function'
      ? onGrowthStageChange
      : null;
  }

  registerIntake(fish, effectiveWeight, ratio) {
    if (!fish?.persistent) return false;

    const stage = fish.persistent.growthStage;
    if (stage === GROWTH_STAGES.OLD) return false;
    const stageIndex = GROWTH_STAGE_ORDER.indexOf(stage);
    if (stageIndex < 0 || stageIndex >= GROWTH_STAGE_ORDER.length - 1) return false;

    if (!isPositiveNumber(effectiveWeight) || !isPositiveNumber(ratio)) return false;
    const currentThreshold = fish.stats?.growthThreshold;
    if (!isPositiveNumber(currentThreshold)) return false;
    const currentRequirement = isValidNumber(fish.persistent.growthRequirement)
      ? fish.persistent.growthRequirement
      : currentThreshold;

    const currentProgress = isValidNumber(fish.persistent.growthProgress)
      ? Math.max(0, fish.persistent.growthProgress)
      : 0;
    fish.persistent.growthProgress = currentProgress + effectiveWeight * ratio;
    if (fish.persistent.growthProgress < currentThreshold) return false;

    fish.persistent.growthStage = GROWTH_STAGE_ORDER[stageIndex + 1];
    fish.persistent.growthRequirement = Math.ceil(currentRequirement * randomRequirementMultiplier());
    fish.persistent.growthProgress = 0;
    this.onGrowthStageChange?.(fish);
    return true;
  }
}
