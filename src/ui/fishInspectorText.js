import { BEHAVIOR_STATE_LABELS } from '../ai/behaviorStates.js';
import { FISH_DISPLAY_NAME } from '../config/constants.js';

export function formatFishTitle(fish) {
  const speciesName = FISH_DISPLAY_NAME[fish?.persistent?.species] ?? fish?.persistent?.species ?? 'Pez';
  return `${speciesName} #${fish?.persistent?.id ?? '?'}`;
}

export function getStateLabel(state) {
  return BEHAVIOR_STATE_LABELS[state] ?? 'Pensando...';
}
