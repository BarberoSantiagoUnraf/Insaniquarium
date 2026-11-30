import { BEHAVIOR_STATES } from '../ai/behaviorStates.js';
import { deriveBaseGrowthRequirement, deriveFishStats, generateIndividualScale } from '../config/fishConfig.js';
import { FISH_RULES, GROWTH_STAGES, LIFE_STATES, SPECIES } from '../config/constants.js';

function randomFloat(min, max) {
  return min + Math.random() * (max - min);
}

function randomInteger(min, max) {
  return Math.floor(randomFloat(min, max + 1));
}

export function createFishData({ id, species, x, y }) {
  const scale = generateIndividualScale();
  const growthRequirement = deriveBaseGrowthRequirement(species, scale, GROWTH_STAGES.LARV);
  const fish = {
    persistent: {
      id,
      species,
      growthStage: GROWTH_STAGES.LARV,
      scale,
      instinct: randomInteger(FISH_RULES.INSTINCT.MIN, FISH_RULES.INSTINCT.MAX),
      growthProgress: 0,
      growthRequirement,
      lifeState: LIFE_STATES.ALIVE,
    },
    transient: {
      hunger: null,
      hungerTimer: 0,
      survivalTimer: 0,
      coinDrop: {
        delay: null,
        elapsed: 0,
      },
      isHungry: false,
      isSeekingFood: false,
      position: { x, y },
      orientation: -1,
      behaviorState: BEHAVIOR_STATES.ROAM,
      vision: {
        contacts: new Map(),
      },
      evasion: {
        active: false,
        timer: 0,
        duration: 0,
        threatId: null,
        threatLastPosition: null,
        boostActive: false,
        boostTimer: 0,
        boostCooldownTimer: 0,
      },
      feeding: {
        targetId: null,
        targetLastPosition: null,
        boostActive: false,
        boostTimer: 0,
        boostCooldownTimer: 0,
      },
      prey: {
        targetId: null,
        targetLastPosition: null,
      },
      school: species === SPECIES.MOJARRITA
        ? {
            active: false,
            joinProgress: 0,
            companionIds: [],
          }
        : null,
      comfort: {
        phase: 'activity',
        phaseElapsed: 0,
        phaseDuration: null,
        anchor: null,
        interrupted: false,
      },
      surrender: {
        active: false,
        timer: 0,
        duration: null,
        threatId: null,
        anchor: null,
      },
      chase: {
        active: false,
        timer: 0,
        duration: null,
        targetId: null,
      },
      charge: {
        active: false,
        timer: 0,
        duration: null,
        targetId: null,
        cooldownTimer: 0,
      },
      death: {
        active: false,
        elapsed: 0,
        rotation: 0,
        surfaceY: null,
      },
    },
    references: {
      shape: null,
      targets: [],
    },
  };

  Object.defineProperty(fish, 'stats', {
    enumerable: true,
    get: () => deriveFishStats(
      fish.persistent.species,
      fish.persistent.scale,
      fish.persistent.growthStage,
      fish.persistent.growthRequirement,
    ),
  });

  return fish;
}
