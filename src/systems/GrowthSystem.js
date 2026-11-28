import { GROWTH_STAGES } from '../config/constants.js';
import { GROWTH_STAGE_ORDER } from '../config/fishConfig.js';

function isValidNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function isPositiveNumber(value) {
  return isValidNumber(value) && value > 0;
}

export default class GrowthSystem {
  registerIntake(fish, effectiveWeight, ratio) {
    if (!fish?.persistent) return false;

    const stage = fish.persistent.growthStage;
    if (stage === GROWTH_STAGES.OLD) return false;
    const stageIndex = GROWTH_STAGE_ORDER.indexOf(stage);
    if (stageIndex < 0 || stageIndex >= GROWTH_STAGE_ORDER.length - 1) return false;

    if (!isPositiveNumber(effectiveWeight) || !isPositiveNumber(ratio)) return false;
    if (!isPositiveNumber(fish.stats?.growthThreshold)) return false;

    const currentProgress = isValidNumber(fish.persistent.growthProgress)
      ? Math.max(0, fish.persistent.growthProgress)
      : 0;
    fish.persistent.growthProgress = currentProgress + effectiveWeight * ratio;
    if (fish.persistent.growthProgress < fish.stats.growthThreshold) return false;

    fish.persistent.growthStage = GROWTH_STAGE_ORDER[stageIndex + 1];
    fish.persistent.growthProgress = 0;
    return true;
  }
}
