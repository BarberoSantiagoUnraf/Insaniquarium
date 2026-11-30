import { COIN_TYPES, FISH_RULES, GROWTH_STAGES, SPECIES } from './constants.js';

function isValidNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function generateIndividualScale() {
  const { MIN, MAX } = FISH_RULES.SCALE;
  return Number((MIN + Math.random() * (MAX - MIN)).toFixed(2));
}

export const PROVISIONAL_FISH_VALUES = Object.freeze({
  BASE_FOOD_WEIGHT: 5,
  BASE_WEIGHT_BY_SPECIES: Object.freeze({
    [SPECIES.MOJARRITA]: Object.freeze({
      [GROWTH_STAGES.LARV]: 10,
      [GROWTH_STAGES.JUVENILE]: 30,
      [GROWTH_STAGES.ADULT]: 90,
      [GROWTH_STAGES.OLD]: 160,
    }),
    [SPECIES.SURUBI]: Object.freeze({
      [GROWTH_STAGES.LARV]: 15,
      [GROWTH_STAGES.JUVENILE]: 180,
      [GROWTH_STAGES.ADULT]: 460,
      [GROWTH_STAGES.OLD]: 1200,
    }),
    [SPECIES.DIENTUDO]: Object.freeze({
      [GROWTH_STAGES.LARV]: 12,
      [GROWTH_STAGES.JUVENILE]: 85,
      [GROWTH_STAGES.ADULT]: 220,
      [GROWTH_STAGES.OLD]: 660,
    }),
  }),
  HABITUAL_SPEED: Object.freeze({
    [SPECIES.MOJARRITA]: 62,
    [SPECIES.SURUBI]: 46,
    [SPECIES.DIENTUDO]: 54,
  }),
  DIRECTION_CHANGE_INTERVAL: Object.freeze({
    [SPECIES.MOJARRITA]: 1800,
    [SPECIES.SURUBI]: 2400,
    [SPECIES.DIENTUDO]: 2100,
  }),
  VISION_RANGE: Object.freeze({
    [SPECIES.MOJARRITA]: 180,
    [SPECIES.SURUBI]: 220,
    [SPECIES.DIENTUDO]: 200,
  }),
  VISUAL_RECOVERY_TIME: Object.freeze({
    [SPECIES.MOJARRITA]: 2500,
    [SPECIES.SURUBI]: 2500,
    [SPECIES.DIENTUDO]: 2500,
  }),
  // Provisional: duración base de evasión en ms. Pendiente de ajuste/balance.
  EVASION_DURATION_BASE: Object.freeze({
    [SPECIES.MOJARRITA]: 2500,
    [SPECIES.SURUBI]: 3000,
    [SPECIES.DIENTUDO]: 2800,
  }),
  // Pendiente de definición: relación Instinct (2-8) -> probabilidad de activar evasión.
  // null significa que no hay regla acordada; no se inventa fórmula.
  EVASION_INSTINCT_CHANCE: null,
  SCHOOL: Object.freeze({
    cohesionDistance: 110,
    separationMargin: 6,
    preferredDistanceFactor: 0.5,
    cohesionWeight: 1,
    separationWeight: 2.2,
    inertiaWeight: 0.6,
    joinDuration: 900,
  }),
  COMFORT: Object.freeze({
    ACTIVITY_DURATION: Object.freeze({
      [SPECIES.MOJARRITA]: 6000,
      [SPECIES.SURUBI]: 8000,
      [SPECIES.DIENTUDO]: 7000,
    }),
    REST_DURATION: Object.freeze({
      [SPECIES.MOJARRITA]: 3500,
      [SPECIES.SURUBI]: 4500,
      [SPECIES.DIENTUDO]: 4000,
    }),
    DURATION_VARIANCE: Object.freeze({ min: 0.7, max: 1.3 }),
    OSCILLATION: Object.freeze({ amplitude: 2.5, period: 1800 }),
    PREFERENCE_PATIENCE: 0.4,
    PREFERENCE: Object.freeze({
      [SPECIES.MOJARRITA]: Object.freeze({
        companionCount: 1,
        companionDistance: 160,
        hidingZones: null,
      }),
      [SPECIES.SURUBI]: Object.freeze({ shadeZones: null }),
      [SPECIES.DIENTUDO]: Object.freeze({ depthRatio: 0.6 }),
    }),
  }),
  SURRENDER: Object.freeze({
    RESISTANCE: Object.freeze({
      [SPECIES.MOJARRITA]: 1600,
      [SPECIES.DIENTUDO]: 1900,
      [SPECIES.SURUBI]: 2200,
    }),
    DURATION: Object.freeze({
      [SPECIES.MOJARRITA]: 3000,
      [SPECIES.DIENTUDO]: 3500,
      [SPECIES.SURUBI]: 4000,
    }),
    OSCILLATION: Object.freeze({ amplitude: 1.5, period: 2200 }),
  }),
  HUNGER: Object.freeze({
    MAX: 100,
    DECAY_INTERVAL: 500,
    SEEK_THRESHOLD: 30,
    RECOVERY_AMOUNT: null,
  }),
  SURVIVAL: Object.freeze({
    MAX_DURATION: 180000,
  }),
  DEATH: Object.freeze({
    ROTATION: Math.PI,
    ROTATION_DURATION: 700,
    ASCENT_SPEED: 35,
  }),
});

export const GROWTH_STAGE_ORDER = Object.freeze([
  GROWTH_STAGES.LARV,
  GROWTH_STAGES.JUVENILE,
  GROWTH_STAGES.ADULT,
  GROWTH_STAGES.OLD,
]);

const [COIN_005, COIN_010, COIN_025, COIN_050] = COIN_TYPES;

export const FISH_COIN_DROPS = Object.freeze({
  [SPECIES.MOJARRITA]: Object.freeze({
    [GROWTH_STAGES.LARV]: null,
    [GROWTH_STAGES.JUVENILE]: COIN_005,
    [GROWTH_STAGES.ADULT]: COIN_010,
    [GROWTH_STAGES.OLD]: COIN_025,
  }),
  [SPECIES.SURUBI]: Object.freeze({
    [GROWTH_STAGES.LARV]: null,
    [GROWTH_STAGES.JUVENILE]: COIN_010,
    [GROWTH_STAGES.ADULT]: COIN_025,
    [GROWTH_STAGES.OLD]: COIN_050,
  }),
  [SPECIES.DIENTUDO]: Object.freeze({
    [GROWTH_STAGES.LARV]: null,
    [GROWTH_STAGES.JUVENILE]: COIN_010,
    [GROWTH_STAGES.ADULT]: COIN_025,
    [GROWTH_STAGES.OLD]: COIN_050,
  }),
});

export function getFishCoinType(fish) {
  const species = fish?.persistent?.species;
  const stage = fish?.persistent?.growthStage;
  return FISH_COIN_DROPS[species]?.[stage] ?? null;
}

function upToStage(maxStage) {
  const maxIndex = GROWTH_STAGE_ORDER.indexOf(maxStage);
  return Object.freeze(GROWTH_STAGE_ORDER.slice(0, maxIndex + 1));
}

export const FISH_DIETS = Object.freeze({
  [SPECIES.MOJARRITA]: Object.freeze({
    [GROWTH_STAGES.LARV]: Object.freeze({ baseFood: true, fish: Object.freeze([]) }),
    [GROWTH_STAGES.JUVENILE]: Object.freeze({ baseFood: true, fish: Object.freeze([]) }),
    [GROWTH_STAGES.ADULT]: Object.freeze({ baseFood: true, fish: Object.freeze([]) }),
    [GROWTH_STAGES.OLD]: Object.freeze({ baseFood: true, fish: Object.freeze([]) }),
  }),
  [SPECIES.DIENTUDO]: Object.freeze({
    [GROWTH_STAGES.LARV]: Object.freeze({
      baseFood: true,
      fish: Object.freeze([{ species: SPECIES.MOJARRITA, stages: upToStage(GROWTH_STAGES.LARV) }]),
    }),
    [GROWTH_STAGES.JUVENILE]: Object.freeze({
      baseFood: true,
      fish: Object.freeze([{ species: SPECIES.MOJARRITA, stages: upToStage(GROWTH_STAGES.JUVENILE) }]),
    }),
    [GROWTH_STAGES.ADULT]: Object.freeze({
      baseFood: true,
      fish: Object.freeze([
        { species: SPECIES.MOJARRITA, stages: upToStage(GROWTH_STAGES.OLD) },
        { species: SPECIES.SURUBI, stages: upToStage(GROWTH_STAGES.LARV) },
      ]),
    }),
    [GROWTH_STAGES.OLD]: Object.freeze({
      baseFood: true,
      fish: Object.freeze([
        { species: SPECIES.MOJARRITA, stages: upToStage(GROWTH_STAGES.OLD) },
        { species: SPECIES.SURUBI, stages: upToStage(GROWTH_STAGES.JUVENILE) },
      ]),
    }),
  }),
  [SPECIES.SURUBI]: Object.freeze({
    [GROWTH_STAGES.LARV]: Object.freeze({ baseFood: true, fish: Object.freeze([]) }),
    [GROWTH_STAGES.JUVENILE]: Object.freeze({
      baseFood: false,
      fish: Object.freeze([
        { species: SPECIES.MOJARRITA, stages: upToStage(GROWTH_STAGES.LARV) },
        { species: SPECIES.DIENTUDO, stages: upToStage(GROWTH_STAGES.LARV) },
      ]),
    }),
    [GROWTH_STAGES.ADULT]: Object.freeze({
      baseFood: false,
      fish: Object.freeze([
        { species: SPECIES.MOJARRITA, stages: upToStage(GROWTH_STAGES.JUVENILE) },
        { species: SPECIES.DIENTUDO, stages: upToStage(GROWTH_STAGES.LARV) },
      ]),
    }),
    [GROWTH_STAGES.OLD]: Object.freeze({
      baseFood: false,
      fish: Object.freeze([
        { species: SPECIES.MOJARRITA, stages: upToStage(GROWTH_STAGES.OLD) },
        { species: SPECIES.DIENTUDO, stages: upToStage(GROWTH_STAGES.JUVENILE) },
      ]),
    }),
  }),
});

export function canConsumeFish(observer, target) {
  if (!observer || !target || observer.persistent.id === target.persistent.id) {
    return false;
  }

  const diet = FISH_DIETS[observer.persistent.species]?.[observer.persistent.growthStage];
  if (!diet) {
    return false;
  }

  return diet.fish.some(
    (entry) => entry.species === target.persistent.species && entry.stages.includes(target.persistent.growthStage),
  );
}

export function canConsumeBaseFood(fish) {
  const diet = FISH_DIETS[fish?.persistent?.species]?.[fish?.persistent?.growthStage];
  return Boolean(diet?.baseFood);
}

function createSpeciesConfig(species) {
  return {
    habitualSpeed: PROVISIONAL_FISH_VALUES.HABITUAL_SPEED[species],
    directionChangeInterval: PROVISIONAL_FISH_VALUES.DIRECTION_CHANGE_INTERVAL[species],
    visionRange: PROVISIONAL_FISH_VALUES.VISION_RANGE[species],
    visualRecoveryTime: PROVISIONAL_FISH_VALUES.VISUAL_RECOVERY_TIME[species],
    boost: {
      speedMultiplier: 1.6,
      duration: 600,
      cooldown: 3000,
    },
    chase: {
      speedMultiplier: 2.3,
      activationDistance: 200,
      maxDuration: 1200,
    },
    charge: {
      speedMultiplier: species === SPECIES.DIENTUDO ? 1.8 : species === SPECIES.SURUBI ? 2.0 : null,
      maxDuration: species === SPECIES.DIENTUDO ? 1300 : species === SPECIES.SURUBI ? 1500 : null,
      cooldown: species === SPECIES.DIENTUDO ? 3000 : species === SPECIES.SURUBI ? 3500 : null,
    },
    evadeDuration: PROVISIONAL_FISH_VALUES.EVASION_DURATION_BASE[species],
    school: species === SPECIES.MOJARRITA ? { ...PROVISIONAL_FISH_VALUES.SCHOOL } : null,
    comfort: {
      activityDuration: PROVISIONAL_FISH_VALUES.COMFORT.ACTIVITY_DURATION[species],
      restDuration: PROVISIONAL_FISH_VALUES.COMFORT.REST_DURATION[species],
      durationVariance: { ...PROVISIONAL_FISH_VALUES.COMFORT.DURATION_VARIANCE },
      oscillation: { ...PROVISIONAL_FISH_VALUES.COMFORT.OSCILLATION },
      preferencePatience: PROVISIONAL_FISH_VALUES.COMFORT.PREFERENCE_PATIENCE,
      preference: { ...PROVISIONAL_FISH_VALUES.COMFORT.PREFERENCE[species] },
    },
    surrender: {
      resistanceDuration: PROVISIONAL_FISH_VALUES.SURRENDER.RESISTANCE[species],
      duration: PROVISIONAL_FISH_VALUES.SURRENDER.DURATION[species],
      oscillation: { ...PROVISIONAL_FISH_VALUES.SURRENDER.OSCILLATION },
    },
    baseWeightByStage: { ...PROVISIONAL_FISH_VALUES.BASE_WEIGHT_BY_SPECIES[species] },
    hunger: {
      max: PROVISIONAL_FISH_VALUES.HUNGER.MAX,
      decayInterval: PROVISIONAL_FISH_VALUES.HUNGER.DECAY_INTERVAL,
      seekThreshold: PROVISIONAL_FISH_VALUES.HUNGER.SEEK_THRESHOLD,
      recoveryAmount: PROVISIONAL_FISH_VALUES.HUNGER.RECOVERY_AMOUNT,
    },
    survival: {
      maxDuration: PROVISIONAL_FISH_VALUES.SURVIVAL.MAX_DURATION,
    },
    death: {
      rotation: PROVISIONAL_FISH_VALUES.DEATH.ROTATION,
      rotationDuration: PROVISIONAL_FISH_VALUES.DEATH.ROTATION_DURATION,
      ascentSpeed: PROVISIONAL_FISH_VALUES.DEATH.ASCENT_SPEED,
    },
  };
}

export const FISH_CONFIG = Object.freeze({
  [SPECIES.MOJARRITA]: createSpeciesConfig(SPECIES.MOJARRITA),
  [SPECIES.SURUBI]: createSpeciesConfig(SPECIES.SURUBI),
  [SPECIES.DIENTUDO]: createSpeciesConfig(SPECIES.DIENTUDO),
});

export const FISH_DERIVATION = Object.freeze({
  scaledValue: (value, scale) => (
    value === null || !isValidNumber(scale) ? null : value * scale
  ),
  habitualSpeed: (value, scale) => (value === null ? null : value / scale),
  boostedSpeed: (habitualSpeed, speedMultiplier, scale) => (
    habitualSpeed === null || speedMultiplier === null
      ? null
      : (habitualSpeed * speedMultiplier) / scale
  ),
});

export const GROWTH_INTAKE_RATIO = Object.freeze({
  FOOD: 1,
  PREY: 0.5,
});

export const GROWTH_REQUIREMENT_MULTIPLIER = Object.freeze({
  MIN: 1.05,
  MAX: 1.3,
});

export function deriveFoodStats(scale, baseWeight = PROVISIONAL_FISH_VALUES.BASE_FOOD_WEIGHT) {
  return {
    effectiveWeight: FISH_DERIVATION.scaledValue(baseWeight, scale),
  };
}

export function deriveBaseGrowthRequirement(species, scale, growthStage) {
  const config = FISH_CONFIG[species];
  if (!config) {
    return null;
  }
  return FISH_DERIVATION.scaledValue(config.baseWeightByStage[growthStage] ?? null, scale);
}

export function deriveFishStats(species, scale, growthStage, growthRequirement) {
  const config = FISH_CONFIG[species];
  if (!config) {
    return null;
  }

  const baseRequirement = deriveBaseGrowthRequirement(species, scale, growthStage);
  const persistentThreshold = growthRequirement === undefined
    ? baseRequirement
    : (isValidNumber(growthRequirement) ? growthRequirement : null);

  return {
    habitualSpeed: FISH_DERIVATION.habitualSpeed(config.habitualSpeed, scale),
    effectiveWeight: FISH_DERIVATION.scaledValue(
      config.baseWeightByStage[growthStage] ?? null,
      scale,
    ),
    growthThreshold: persistentThreshold,
    visionRange: FISH_DERIVATION.scaledValue(config.visionRange, scale),
    visualRecoveryTime: config.visualRecoveryTime,
    boostSpeed: FISH_DERIVATION.boostedSpeed(
      config.habitualSpeed,
      config.boost.speedMultiplier,
      scale,
    ),
    boostDuration: config.boost.duration,
    boostCooldown: config.boost.cooldown,
    evadeDuration: FISH_DERIVATION.scaledValue(config.evadeDuration, scale),
    school: config.school
      ? {
          ...config.school,
          cohesionDistance: FISH_DERIVATION.scaledValue(config.school.cohesionDistance, scale),
        }
      : null,
    chaseSpeedMultiplier: config.chase?.speedMultiplier ?? null,
    chaseActivationDistance: FISH_DERIVATION.scaledValue(config.chase?.activationDistance ?? null, scale),
    chaseMaxDuration: FISH_DERIVATION.scaledValue(config.chase?.maxDuration ?? null, scale),
    chargeSpeed: FISH_DERIVATION.boostedSpeed(
      config.habitualSpeed,
      config.charge?.speedMultiplier ?? null,
      scale,
    ),
    chargeMaxDuration: FISH_DERIVATION.scaledValue(config.charge?.maxDuration ?? null, scale),
    chargeCooldown: config.charge?.cooldown ?? null,
    comfort: config.comfort
      ? {
          activityDuration: config.comfort.activityDuration,
          restDuration: config.comfort.restDuration,
          durationVariance: { ...config.comfort.durationVariance },
          oscillation: {
            amplitude: FISH_DERIVATION.scaledValue(config.comfort.oscillation.amplitude, scale),
            period: config.comfort.oscillation.period,
          },
          preferencePatience: config.comfort.preferencePatience,
          preference: { ...config.comfort.preference },
        }
      : null,
    surrender: config.surrender
      ? {
          resistanceDuration: config.surrender.resistanceDuration,
          duration: config.surrender.duration,
          oscillation: {
            amplitude: FISH_DERIVATION.scaledValue(config.surrender.oscillation.amplitude, scale),
            period: config.surrender.oscillation.period,
          },
        }
      : null,
    hungerMax: config.hunger.max,
    hungerDecayInterval: config.hunger.decayInterval,
    hungerSeekThreshold: config.hunger.seekThreshold,
    hungerRecoveryAmount: config.hunger.recoveryAmount,
    survivalMaxDuration: config.survival.maxDuration,
    death: config.death ? { ...config.death } : null,
  };
}
