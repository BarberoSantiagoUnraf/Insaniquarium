import { BEHAVIOR_STATES, BEHAVIOR_STATE_LABELS } from '../ai/behaviorStates.js';
import { FISH_DISPLAY_NAME, FISH_INSPECTOR, FISH_STAGE_LABELS, GROWTH_STAGES } from '../config/constants.js';

function isValidNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}


export function formatFishTitle(fish) {
  const speciesName = FISH_DISPLAY_NAME[fish?.persistent?.species] ?? fish?.persistent?.species ?? 'Pez';
  return `${speciesName} #${fish?.persistent?.id ?? '?'}`;
}

export function formatGrowthText(fish) {
  const stage = fish?.persistent?.growthStage;
  const stageLabel = FISH_STAGE_LABELS[stage] ?? 'Pez';

  if (stage === GROWTH_STAGES.OLD) {
    return stageLabel;
  }
  if (!FISH_STAGE_LABELS[stage]) {
    return `${stageLabel}: —`;
  }

  const progress = fish?.persistent?.growthProgress;
  const threshold = fish?.stats?.growthThreshold;
  if (!isValidNumber(progress) || !isValidNumber(threshold)) {
    return `${stageLabel}: —`;
  }

  return `${stageLabel}: ${Math.max(0, progress).toFixed(1)}/${threshold.toFixed(1)} g`;
}

export function getStateLabel(state) {
  return BEHAVIOR_STATE_LABELS[state] ?? 'Pensando...';
}

export function getDisplayedStateLabel(fish) {
  if (fish?.transient?.isHungry === true) {
    return BEHAVIOR_STATE_LABELS[BEHAVIOR_STATES.SEEK_FOOD];
  }
  return getStateLabel(fish?.transient?.behaviorState);
}

export function formatDevouredStateText() {
  return FISH_INSPECTOR.DEVOURED_TEXT;
}
