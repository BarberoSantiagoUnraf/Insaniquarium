import { BEHAVIOR_STATES } from './behaviorStates.js';
import { VISION_CATEGORIES } from './visionTypes.js';
import { PROVISIONAL_FISH_VALUES, canConsumeFish } from '../config/fishConfig.js';
import { LIFE_STATES, SPECIES } from '../config/constants.js';

function isFishAlive(fish) {
  return fish?.persistent?.lifeState === LIFE_STATES.ALIVE;
}

function isValidNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function normalizeVector(x, y) {
  if (!isValidNumber(x) || !isValidNumber(y)) return null;
  const length = Math.hypot(x, y);
  if (length < 0.001) return null;
  return { x: x / length, y: y / length };
}

function isPositiveNumber(value) {
  return isValidNumber(value) && value > 0;
}

const COMFORT_PHASES = Object.freeze({
  ACTIVITY: 'activity',
  REST: 'rest',
});

function getEvasionChance(instinct) {
  const mapping = PROVISIONAL_FISH_VALUES.EVASION_INSTINCT_CHANCE;
  if (typeof mapping === 'function') {
    return mapping(instinct);
  }
  if (mapping && typeof mapping === 'object' && mapping[instinct] !== undefined) {
    return mapping[instinct];
  }
  // Regla pendiente de definición: sin regla acordada, no se bloquea la activación.
  // Se reporta en informe como decisión provisional pendiente.
  return 1;
}

function shouldTriggerEvasion(fish) {
  const chance = getEvasionChance(fish.persistent.instinct);
  if (chance <= 0) return false;
  if (chance >= 1) return true;
  return Math.random() < chance;
}

function getVisibleThreat(fish) {
  const contacts = fish.transient.vision?.contacts;
  if (!contacts) return null;
  let selected = null;
  for (const contact of contacts.values()) {
    if (!contact.visible || contact.category !== VISION_CATEGORIES.THREAT) continue;
    if (!selected || contact.distance < selected.distance) {
      selected = contact;
    }
  }
  return selected;
}

function getFoodTarget(fish) {
  const contacts = fish.transient.vision?.contacts;
  if (!contacts) return null;
  let selected = null;
  for (const contact of contacts.values()) {
    if (contact.type !== 'food' || contact.category !== VISION_CATEGORIES.FOOD) continue;
    if (contact.consumable !== true) continue;
    const distance = contact.distance ?? Infinity;
    if (!selected || distance < selected.distance) {
      selected = contact;
    }
  }
  return selected;
}

function getPreyTarget(fish, allFishes) {
  const contacts = fish.transient.vision?.contacts;
  if (!contacts) return null;
  let selected = null;
  for (const contact of contacts.values()) {
    if (contact.type !== 'fish' || contact.category !== VISION_CATEGORIES.PREY) continue;
    if (!contact.visible) continue;
    const targetFish = allFishes.find((candidate) => candidate.persistent.id === contact.id);
    if (!targetFish) continue;
    if (!canConsumeFish(fish, targetFish)) continue;
    const distance = contact.distance ?? Infinity;
    if (!selected || distance < selected.distance) {
      selected = contact;
    }
  }
  return selected;
}

export default class FishAIController {
  constructor({
    movementController,
    hungerSystem,
    feedingSystem,
    entityManager,
    growthSystem = null,
    consumptionSystem = null,
    onDeath = null,
  } = {}) {
    this.movementController = movementController;
    this.hungerSystem = hungerSystem;
    this.feedingSystem = feedingSystem;
    this.entityManager = entityManager;
    this.growthSystem = growthSystem;
    this.consumptionSystem = consumptionSystem;
    this.onDeath = onDeath;
  }

  update(delta, bounds, { foods = [], fishes = [] } = {}) {
    if (!this.movementController) {
      return;
    }

    for (const entry of [...this.movementController.entries.values()]) {
      const fish = entry.fish;
      if (!isFishAlive(fish)) continue;
      this.updateSurrenderState(entry, delta);
      this.updateEvasionState(entry, delta);

      this.updateBehaviorState(fish, fishes, delta);
      if (fish.transient.charge?.cooldownTimer > 0) {
        fish.transient.charge.cooldownTimer = Math.max(0, fish.transient.charge.cooldownTimer - delta);
      }

      if (this.hungerSystem) {
        const hungerResult = this.hungerSystem.update(fish, delta, {
          isSeekingFood: fish.transient.behaviorState === BEHAVIOR_STATES.SEEK_FOOD
            || fish.transient.behaviorState === BEHAVIOR_STATES.APPROACH_PREY
            || fish.transient.behaviorState === BEHAVIOR_STATES.CHASE
            || fish.transient.behaviorState === BEHAVIOR_STATES.CHARGE,
        });
        if (hungerResult?.shouldDie && this.onDeath?.(fish)) {
          continue;
        }
      } else {
        fish.transient.isHungry = false;
        fish.transient.isSeekingFood = false;
      }

      if (!isFishAlive(fish)) continue;
      const state = fish.transient.behaviorState;
      if (state === BEHAVIOR_STATES.EVADE) {
        this.movementController.updateEvade(entry, delta);
        continue;
      }

      if (state === BEHAVIOR_STATES.CHARGE) {
        fish.transient.charge.timer += delta;
        const targetInfo = this.getPreyTargetInfo(fish, fishes, fish.transient.charge?.targetId ?? fish.transient.prey?.targetId);
        if (!targetInfo || !this.shouldContinueCharge(fish, fishes)) {
          this.endCharge(fish, { consumed: false });
          this.resolvePostHuntState(fish, fishes, entry, delta);
          continue;
        }
        fish.transient.charge.targetId = targetInfo.id;
        fish.transient.prey.targetId = targetInfo.id;
        fish.transient.prey.targetLastPosition = { ...targetInfo.position };
        if (this.tryConsumePrey(fish, targetInfo)) {
          this.endCharge(fish, { consumed: true });
          this.resolvePostHuntState(fish, fishes, entry, delta);
          continue;
        }
        this.movementController.updateCharge(entry, delta, targetInfo.position);
        continue;
      }

      if (state === BEHAVIOR_STATES.CHASE) {
        fish.transient.chase.timer += delta;
        const targetInfo = this.getPreyTargetInfo(fish, fishes, fish.transient.chase?.targetId ?? fish.transient.prey?.targetId);
        if (!targetInfo || !this.shouldContinueChase(fish, fishes)) {
          this.clearChase(fish);
          this.clearPreyTarget(fish);
          fish.transient.behaviorState = this.canSeekFood(fish) ? BEHAVIOR_STATES.SEEK_FOOD : BEHAVIOR_STATES.ROAM;
          fish.transient.isSeekingFood = fish.transient.behaviorState === BEHAVIOR_STATES.SEEK_FOOD;
          if (fish.transient.behaviorState === BEHAVIOR_STATES.ROAM) {
            this.movementController.updateRoam(entry, delta);
          } else {
            this.movementController.updateSeekFood(entry, delta, this.getSeekFoodTargetPosition(fish));
          }
          continue;
        }
        fish.transient.chase.targetId = targetInfo.id;
        if (this.canStartCharge(fish, targetInfo)) {
          this.startCharge(fish, targetInfo);
          this.movementController.updateCharge(entry, delta, targetInfo.position);
          continue;
        }
        this.movementController.updateChase(entry, delta, targetInfo.position);
        continue;
      }

      if (state === BEHAVIOR_STATES.APPROACH_PREY) {
        const targetPosition = this.getApproachPreyTargetPosition(fish, fishes);
        if (!targetPosition || !this.canApproachPrey(fish)) {
          this.clearPreyTarget(fish);
          this.clearChase(fish);
          fish.transient.behaviorState = this.canSeekFood(fish) ? BEHAVIOR_STATES.SEEK_FOOD : BEHAVIOR_STATES.ROAM;
          fish.transient.isSeekingFood = fish.transient.behaviorState === BEHAVIOR_STATES.SEEK_FOOD;
          if (fish.transient.behaviorState === BEHAVIOR_STATES.ROAM) {
            this.movementController.updateRoam(entry, delta);
          } else {
            this.movementController.updateSeekFood(entry, delta, this.getSeekFoodTargetPosition(fish));
          }
          continue;
        }
        this.movementController.updateApproachPrey(entry, delta, targetPosition);
        continue;
      }

      if (state === BEHAVIOR_STATES.SEEK_FOOD) {
        const targetPosition = this.getSeekFoodTargetPosition(fish);
        this.movementController.updateSeekFood(entry, delta, targetPosition);
        this.tryConsumeFood(fish, foods);
        this.resolvePostFeedingState(fish);
        continue;
      }

      if (state === BEHAVIOR_STATES.SURRENDER) {
        this.movementController.updateSurrender(entry, fish.stats.surrender, fish.transient.surrender.timer);
        continue;
      }

      if (state === BEHAVIOR_STATES.COMFORT) {
        this.movementController.updateComfort(entry, fish.stats.comfort, fish.transient.comfort.phaseElapsed);
        continue;
      }

      if (state === BEHAVIOR_STATES.ROAM) {
        this.movementController.updateRoam(entry, delta, this.getSchoolHeading(fish, fishes, entry, delta));
      }
    }

    this.applySchoolSeparation(fishes);
  }

  applySchoolSeparation(fishes) {
    for (let pass = 0; pass < 4; pass += 1) {
      const candidates = this.collectSchoolOverlaps(fishes);
      if (candidates.length === 0) return;

      const offsets = new Map();
      for (const candidate of candidates) {
        const offset = this.getSchoolSeparationOffset(
          candidate.fish,
          candidate.shape,
          candidate.radius,
          candidate.margin,
          candidate.companions,
        );
        if (offset.x !== 0 || offset.y !== 0) offsets.set(candidate.entry, offset);
      }
      if (offsets.size === 0) return;

      for (const candidate of candidates) {
        const offset = offsets.get(candidate.entry);
        if (!offset) continue;
        const limits = this.movementController.getBounds(candidate.entry);
        candidate.shape.x = Math.min(limits.maxX, Math.max(limits.minX, candidate.shape.x + offset.x));
        candidate.shape.y = Math.min(limits.maxY, Math.max(limits.minY, candidate.shape.y + offset.y));
        this.movementController.syncFish(candidate.entry);
        if (candidate.fish.transient.behaviorState === BEHAVIOR_STATES.COMFORT) {
          candidate.fish.transient.comfort.anchor = {
            x: candidate.shape.x,
            y: candidate.shape.y,
          };
        }
      }
    }
  }

  collectSchoolOverlaps(fishes) {
    const candidates = [];
    for (const entry of this.movementController.entries.values()) {
      const fish = entry.fish;
      const state = fish.transient.behaviorState;
      if (!isFishAlive(fish)
        || (state !== BEHAVIOR_STATES.ROAM && state !== BEHAVIOR_STATES.COMFORT)
        || !this.canSchool(fish)) continue;
      const shape = fish.references?.shape;
      const radius = this.getFishRadius(fish);
      const config = fish.stats.school;
      if (!shape || radius === null || !config || !entry.bounds) continue;
      const margin = isValidNumber(config.separationMargin) ? Math.max(0, config.separationMargin) : 0;
      const companions = [];

      for (const other of fishes) {
        if (other === fish || !isFishAlive(other) || other.persistent.species !== fish.persistent.species) continue;
        const otherPosition = this.getPhysicalPosition(other);
        const otherRadius = this.getFishRadius(other);
        if (!otherPosition || otherRadius === null) continue;
        const distance = Math.hypot(shape.x - otherPosition.x, shape.y - otherPosition.y);
        const breathingRoom = ((fish.persistent.id + other.persistent.id) % 4) * 0.5;
        if (distance >= radius + otherRadius + margin + breathingRoom) continue;
        companions.push({ fish: other, radius: otherRadius });
      }

      if (companions.length > 0) candidates.push({ entry, fish, shape, radius, margin, companions });
    }
    return candidates;
  }

  getSchoolSeparationOffset(fish, shape, radius, margin, companions) {
    let x = 0;
    let y = 0;
    for (const companion of companions) {
      const otherPosition = this.getPhysicalPosition(companion.fish);
      if (!otherPosition) continue;
      const dx = shape.x - otherPosition.x;
      const dy = shape.y - otherPosition.y;
      const distance = Math.hypot(dx, dy);
      const breathingRoom = ((fish.persistent.id + companion.fish.persistent.id) % 4) * 0.5;
      const minDistance = radius + companion.radius + margin + breathingRoom;
      if (distance >= minDistance) continue;
      const overlap = minDistance - distance;
      const angle = distance > 0.001
        ? Math.atan2(dy, dx)
        : (fish.persistent.id < companion.fish.persistent.id ? 0 : Math.PI);
      x += Math.cos(angle) * overlap;
      y += Math.sin(angle) * overlap;
    }
    return { x, y };
  }

  updateBehaviorState(fish, fishes, delta) {
    const state = fish.transient.behaviorState;
    const protectedStates = new Set([
      BEHAVIOR_STATES.EVADE,
      BEHAVIOR_STATES.SURRENDER,
      BEHAVIOR_STATES.CHARGE,
    ]);

    if (state === BEHAVIOR_STATES.COMFORT) {
      if (this.canApproachPrey(fish) && this.hasValidPreyTarget(fish, fishes)) {
        this.endComfort(fish);
        this.clearFeedingTarget(fish);
        fish.transient.behaviorState = BEHAVIOR_STATES.APPROACH_PREY;
        fish.transient.isSeekingFood = true;
        if (this.canStartChase(fish, fishes)) {
          this.startChase(fish);
        }
        return;
      }
      if (this.canSeekFood(fish)) {
        this.endComfort(fish);
        this.clearFeedingTarget(fish);
        fish.transient.behaviorState = BEHAVIOR_STATES.SEEK_FOOD;
        fish.transient.isSeekingFood = true;
        return;
      }
      this.advanceComfortCycle(fish, delta);
      if (fish.transient.comfort.phase !== COMFORT_PHASES.REST) {
        this.endComfort(fish);
      }
      return;
    }

    if (protectedStates.has(state)) {
      return;
    }

    if (state === BEHAVIOR_STATES.CHARGE) {
      if (this.shouldContinueCharge(fish, fishes)) {
        fish.transient.isSeekingFood = true;
        return;
      }
      this.endCharge(fish, { consumed: false });
      this.setPostHuntBehaviorState(fish, fishes);
      return;
    }

    if (state === BEHAVIOR_STATES.CHASE) {
      if (this.shouldContinueChase(fish, fishes)) {
        const targetInfo = this.getPreyTargetInfo(fish, fishes, fish.transient.chase?.targetId ?? fish.transient.prey?.targetId);
        if (targetInfo && this.canStartCharge(fish, targetInfo)) {
          this.startCharge(fish, targetInfo);
          return;
        }
        fish.transient.isSeekingFood = true;
        return;
      }
      this.clearChase(fish);
      this.clearPreyTarget(fish);
      if (this.canSeekFood(fish)) {
        this.clearFeedingTarget(fish);
        fish.transient.behaviorState = BEHAVIOR_STATES.SEEK_FOOD;
        fish.transient.isSeekingFood = true;
        return;
      }
      this.clearFeedingTarget(fish);
      fish.transient.isSeekingFood = false;
      fish.transient.behaviorState = BEHAVIOR_STATES.ROAM;
      return;
    }

    if (state === BEHAVIOR_STATES.APPROACH_PREY) {
      if (this.canApproachPrey(fish) && this.hasValidPreyTarget(fish, fishes)) {
        if (this.canStartChase(fish, fishes)) {
          this.startChase(fish);
          return;
        }
        fish.transient.isSeekingFood = true;
        return;
      }
      this.clearPreyTarget(fish);
      this.clearChase(fish);
    }

    if (this.canApproachPrey(fish) && this.hasValidPreyTarget(fish, fishes)) {
      this.clearFeedingTarget(fish);
      fish.transient.behaviorState = BEHAVIOR_STATES.APPROACH_PREY;
      fish.transient.isSeekingFood = true;
      if (this.canStartChase(fish, fishes)) {
        this.startChase(fish);
      }
      return;
    }

    if (this.canSeekFood(fish)) {
      this.clearPreyTarget(fish);
      this.clearChase(fish);
      fish.transient.behaviorState = BEHAVIOR_STATES.SEEK_FOOD;
      fish.transient.isSeekingFood = true;
      return;
    }

    if (state === BEHAVIOR_STATES.SEEK_FOOD || state === BEHAVIOR_STATES.APPROACH_PREY) {
      this.clearFeedingTarget(fish);
      this.clearPreyTarget(fish);
      this.clearChase(fish);
      fish.transient.isSeekingFood = false;
      fish.transient.behaviorState = BEHAVIOR_STATES.ROAM;
    }

    if (fish.transient.behaviorState === BEHAVIOR_STATES.ROAM && this.shouldStartComfort(fish, fishes, delta)) {
      this.startComfort(fish);
    }
  }

  isComfortConfigured(fish) {
    const comfort = fish.stats?.comfort;
    const variance = comfort?.durationVariance;
    return isPositiveNumber(comfort?.activityDuration)
      && isPositiveNumber(comfort?.restDuration)
      && isPositiveNumber(comfort?.oscillation?.amplitude)
      && isPositiveNumber(comfort?.oscillation?.period)
      && isValidNumber(variance?.min)
      && isValidNumber(variance?.max)
      && variance.min <= variance.max;
  }

  getRandomComfortDuration(fish, phase) {
    const comfort = fish.stats.comfort;
    const variance = comfort.durationVariance;
    const base = phase === COMFORT_PHASES.REST ? comfort.restDuration : comfort.activityDuration;
    return base * (variance.min + Math.random() * (variance.max - variance.min));
  }

  advanceComfortCycle(fish, delta) {
    if (!this.isComfortConfigured(fish)) return false;
    const comfort = fish.transient.comfort;
    if (!isPositiveNumber(comfort.phaseDuration)) {
      comfort.phase = Math.random() < 0.35 ? COMFORT_PHASES.REST : COMFORT_PHASES.ACTIVITY;
      comfort.phaseDuration = this.getRandomComfortDuration(fish, comfort.phase);
      comfort.phaseElapsed = Math.random() * comfort.phaseDuration;
    }

    comfort.phaseElapsed += delta;
    if (comfort.phaseElapsed >= comfort.phaseDuration) {
      comfort.phase = comfort.phase === COMFORT_PHASES.REST ? COMFORT_PHASES.ACTIVITY : COMFORT_PHASES.REST;
      comfort.phaseElapsed = 0;
      comfort.phaseDuration = this.getRandomComfortDuration(fish, comfort.phase);
      comfort.anchor = null;
    }
    return true;
  }

  getComfortPreferenceScore(fish, bounds) {
    const preference = fish.stats?.comfort?.preference;
    if (!preference) return null;
    const shape = fish.references?.shape;

    if (fish.persistent.species === SPECIES.MOJARRITA) {
      const contacts = fish.transient.vision?.contacts;
      if (!contacts || !isPositiveNumber(preference.companionCount) || !isPositiveNumber(preference.companionDistance)) {
        return null;
      }
      let companions = 0;
      for (const contact of contacts.values()) {
        if (!contact.visible || contact.category !== VISION_CATEGORIES.COMPANION) continue;
        if (!isValidNumber(contact.distance) || contact.distance > preference.companionDistance) continue;
        companions += 1;
      }
      return companions >= preference.companionCount ? 1 : 0;
    }

    if (fish.persistent.species === SPECIES.SURUBI) {
      return preference.shadeZones === null ? 1 : null;
    }

    if (fish.persistent.species === SPECIES.DIENTUDO) {
      if (!isValidNumber(preference.depthRatio) || !bounds || !shape) return null;
      return shape.y >= bounds.y + bounds.height * preference.depthRatio ? 1 : 0;
    }

    return null;
  }

  isComfortPlaceAcceptable(fish, fishes, bounds) {
    const score = this.getComfortPreferenceScore(fish, bounds);
    if (score === null || score >= 1) return true;

    const patience = fish.stats?.comfort?.preferencePatience;
    if (!isValidNumber(patience) || patience >= 1) return true;
    if (patience <= 0) return true;

    const comfort = fish.transient.comfort;
    if (!isPositiveNumber(comfort.phaseDuration)) return true;
    return comfort.phaseElapsed >= comfort.phaseDuration * patience;
  }

  shouldStartComfort(fish, fishes, delta) {
    if (!this.advanceComfortCycle(fish, delta)) return false;
    if (fish.transient.comfort.phase !== COMFORT_PHASES.REST) return false;
    const bounds = this.movementController.entries.get(fish.persistent.id)?.bounds;
    return this.isComfortPlaceAcceptable(fish, fishes, bounds);
  }

  startComfort(fish) {
    this.movementController.resetComfortOrientation(fish);
    fish.transient.behaviorState = BEHAVIOR_STATES.COMFORT;
    fish.transient.isSeekingFood = false;
    fish.transient.comfort.interrupted = false;
    fish.transient.comfort.anchor = null;
  }

  endComfort(fish) {
    const comfort = fish.transient.comfort;
    this.movementController.resetComfortOrientation(fish);
    comfort.anchor = null;
    comfort.interrupted = false;
    comfort.phase = COMFORT_PHASES.ACTIVITY;
    comfort.phaseElapsed = 0;
    comfort.phaseDuration = this.isComfortConfigured(fish)
      ? this.getRandomComfortDuration(fish, COMFORT_PHASES.ACTIVITY)
      : null;
    if (fish.transient.behaviorState === BEHAVIOR_STATES.COMFORT) {
      fish.transient.behaviorState = BEHAVIOR_STATES.ROAM;
    }
    fish.transient.isSeekingFood = false;
  }

  activateComfortAfterConsumption(fish) {
    if (!isFishAlive(fish)) return false;
    const state = fish.transient.behaviorState;
    if (state === BEHAVIOR_STATES.EVADE || state === BEHAVIOR_STATES.SURRENDER) return false;
    if (fish.transient.evasion?.active || fish.transient.surrender?.active) return false;

    this.clearFeedingTarget(fish);
    this.clearPreyTarget(fish);
    this.clearChase(fish);
    this.clearCharge(fish);

    const comfort = fish.transient.comfort;
    if (!comfort) return false;
    this.movementController.resetComfortOrientation(fish);
    comfort.phase = COMFORT_PHASES.REST;
    comfort.phaseElapsed = 0;
    comfort.phaseDuration = this.isComfortConfigured(fish)
      ? this.getRandomComfortDuration(fish, COMFORT_PHASES.REST)
      : null;
    comfort.anchor = null;
    comfort.interrupted = false;
    fish.transient.behaviorState = BEHAVIOR_STATES.COMFORT;
    fish.transient.isSeekingFood = false;
    return true;
  }

  suspendComfort(fish) {
    const comfort = fish.transient.comfort;
    if (!comfort) return;
    this.movementController.resetComfortOrientation(fish);
    comfort.anchor = null;
    if (fish.transient.behaviorState === BEHAVIOR_STATES.COMFORT) {
      comfort.interrupted = true;
    }
  }

  isHungerConfigured(fish) {
    return this.hungerSystem?.isConfigured?.(fish) ?? false;
  }

  canSeekFood(fish) {
    if (!this.isHungerConfigured(fish)) return false;
    const stats = fish.stats ?? {};
    if (isValidNumber(fish.transient.hunger) && fish.transient.hunger <= stats.hungerSeekThreshold) {
      return true;
    }
    return fish.transient.isHungry === true;
  }

  canApproachPrey(fish) {
    if (!this.isHungerConfigured(fish)) return false;
    const stats = fish.stats ?? {};
    if (isValidNumber(fish.transient.hunger) && fish.transient.hunger <= stats.hungerSeekThreshold) {
      return true;
    }
    return fish.transient.isHungry === true;
  }

  isChaseConfigured(fish) {
    const stats = fish.stats ?? {};
    return isPositiveNumber(stats.chaseSpeed)
      && isPositiveNumber(stats.chaseActivationDistance)
      && isPositiveNumber(stats.chaseMaxDuration);
  }

  canStartChase(fish, fishes) {
    if (!this.canApproachPrey(fish) || !this.isChaseConfigured(fish)) return false;
    const targetInfo = this.getPreyTargetInfo(fish, fishes);
    if (!targetInfo) return false;
    return targetInfo.distance <= fish.stats.chaseActivationDistance;
  }

  shouldContinueChase(fish, fishes) {
    if (!this.canApproachPrey(fish) || !this.isChaseConfigured(fish)) return false;
    const chase = fish.transient.chase;
    if (!chase?.active) return false;
    if (isPositiveNumber(chase.duration) && chase.timer >= chase.duration) return false;
    return this.getPreyTargetInfo(fish, fishes, chase.targetId) !== null;
  }

  startChase(fish) {
    const chase = fish.transient.chase ?? (fish.transient.chase = { active: false, timer: 0, duration: null, targetId: null });
    chase.active = true;
    chase.timer = 0;
    chase.duration = fish.stats.chaseMaxDuration;
    chase.targetId = fish.transient.prey?.targetId ?? null;
    fish.transient.behaviorState = BEHAVIOR_STATES.CHASE;
    fish.transient.isSeekingFood = true;
  }

  clearChase(fish) {
    const chase = fish.transient.chase;
    if (!chase) return;
    chase.active = false;
    chase.timer = 0;
    chase.duration = null;
    chase.targetId = null;
  }

  getPreyTargetInfo(fish, fishes, preferredId = null) {
    const contacts = fish.transient.vision?.contacts;
    if (!contacts) return null;

    const prey = fish.transient.prey ?? (fish.transient.prey = { targetId: null, targetLastPosition: null });
    const targetId = preferredId ?? prey.targetId;

    if (targetId) {
      const contact = contacts.get(`fish:${String(targetId)}`);
      const targetFish = fishes.find((candidate) => candidate.persistent.id === targetId);
      const validTarget = targetFish && canConsumeFish(fish, targetFish);

      if (validTarget && contact?.visible && contact.category === VISION_CATEGORIES.PREY) {
        const position = contact.position ?? targetFish.transient?.position;
        if (position) {
          const dx = position.x - fish.transient.position.x;
          const dy = position.y - fish.transient.position.y;
          const distance = contact.distance ?? Math.hypot(dx, dy);
          prey.targetId = targetId;
          prey.targetLastPosition = { ...position };
          return { position: { ...position }, distance, id: targetId, remembered: false, target: targetFish };
        }
      }

      if (validTarget
        && contact
        && contact.category === VISION_CATEGORIES.PREY
        && contact.recoveryTimer > 0
        && contact.lastKnownPosition) {
        prey.targetId = targetId;
        prey.targetLastPosition = { ...contact.lastKnownPosition };
        const dx = contact.lastKnownPosition.x - fish.transient.position.x;
        const dy = contact.lastKnownPosition.y - fish.transient.position.y;
        return { position: { ...contact.lastKnownPosition }, distance: Math.hypot(dx, dy), id: targetId, remembered: true, target: targetFish };
      }

      return null;
    }

    const visible = getPreyTarget(fish, fishes);
    if (!visible) return null;
    const targetFish = fishes.find((candidate) => candidate.persistent.id === visible.id) ?? null;
    prey.targetId = visible.id;
    prey.targetLastPosition = { ...visible.position };
    return { position: visible.position, distance: visible.distance ?? Infinity, id: visible.id, remembered: false, target: targetFish };
  }

  hasValidPreyTarget(fish, fishes) {
    return this.getPreyTargetInfo(fish, fishes) !== null;
  }

  getApproachPreyTargetPosition(fish, fishes) {
    const info = this.getPreyTargetInfo(fish, fishes);
    if (info) {
      return info.position;
    }
    this.clearPreyTarget(fish);
    return null;
  }

  clearPreyTarget(fish) {
    if (fish.transient.prey) {
      fish.transient.prey.targetId = null;
      fish.transient.prey.targetLastPosition = null;
    }
  }

  canSchool(fish) {
    return fish?.persistent?.species === SPECIES.MOJARRITA && Boolean(fish.stats?.school);
  }

  clearSchool(fish) {
    const school = fish?.transient?.school;
    if (!school) return;
    school.active = false;
    school.joinProgress = 0;
    school.companionIds = [];
  }

  getVisibleCompanions(fish, fishes) {
    const contacts = fish?.transient?.vision?.contacts;
    if (!isFishAlive(fish) || !contacts) return [];
    const companions = [];
    for (const contact of contacts.values()) {
      if (contact.type !== 'fish' || !contact.visible || contact.category !== VISION_CATEGORIES.COMPANION) continue;
      const position = contact.position;
      if (!position || !isValidNumber(position.x) || !isValidNumber(position.y)) continue;
      const other = fishes.find((candidate) => candidate.persistent.id === contact.id
        && candidate.persistent.species === fish.persistent.species);
      if (!other || other === fish || !isFishAlive(other)) continue;
      companions.push({ id: contact.id, position, fish: other });
    }
    return companions;
  }

  getSchoolHeading(fish, fishes, entry, delta) {
    const school = fish.transient.school;
    const config = fish.stats?.school;
    if (!school || !this.canSchool(fish) || !config) return null;

    const companions = this.getVisibleCompanions(fish, fishes);
    if (companions.length === 0) {
      this.clearSchool(fish);
      return null;
    }

    school.active = true;
    school.companionIds = companions.map((companion) => companion.id);
    const joinDuration = isPositiveNumber(config.joinDuration) ? config.joinDuration : 0;
    school.joinProgress = Math.min(
      joinDuration,
      (isValidNumber(school.joinProgress) ? school.joinProgress : 0) + delta,
    );
    const blend = joinDuration > 0 ? school.joinProgress / joinDuration : 1;

    const selfPosition = this.getPhysicalPosition(fish);
    if (!selfPosition) return null;

    let centerX = 0;
    let centerY = 0;
    for (const companion of companions) {
      centerX += companion.position.x;
      centerY += companion.position.y;
    }
    centerX /= companions.length;
    centerY /= companions.length;

    const centerDistance = Math.hypot(centerX - selfPosition.x, centerY - selfPosition.y);
    const cohesionDistance = isPositiveNumber(config.cohesionDistance) ? config.cohesionDistance : 0;
    const cohesionStrength = cohesionDistance > 0 ? Math.min(1, centerDistance / cohesionDistance) : 0;
    const cohesion = normalizeVector(centerX - selfPosition.x, centerY - selfPosition.y);

    const selfRadius = this.getFishRadius(fish);
    let separationX = 0;
    let separationY = 0;
    for (const companion of companions) {
      const companionRadius = this.getFishRadius(companion.fish);
      if (selfRadius === null || companionRadius === null) continue;
      const margin = isValidNumber(config.separationMargin) ? Math.max(0, config.separationMargin) : 0;
      const minDistance = selfRadius + companionRadius + margin;
      const dx = selfPosition.x - companion.position.x;
      const dy = selfPosition.y - companion.position.y;
      const distance = Math.hypot(dx, dy);
      if (distance >= minDistance) continue;
      const strength = (minDistance - distance) / minDistance;
      const away = distance > 0.001
        ? { x: dx / distance, y: dy / distance }
        : { x: Math.random() - 0.5, y: Math.random() - 0.5 };
      separationX += away.x * strength;
      separationY += away.y * strength;
    }

    const separation = normalizeVector(separationX, separationY);
    const cohesionWeight = isValidNumber(config.cohesionWeight) ? config.cohesionWeight : 0;
    const separationWeight = isValidNumber(config.separationWeight) ? config.separationWeight : 0;
    const inertiaWeight = isValidNumber(config.inertiaWeight) ? config.inertiaWeight : 0;
    const heading = entry.heading;
    const desired = normalizeVector(
      (cohesion ? cohesion.x * cohesionWeight * cohesionStrength : 0)
        + (separation ? separation.x * separationWeight : 0)
        + heading.x * inertiaWeight,
      (cohesion ? cohesion.y * cohesionWeight * cohesionStrength : 0)
        + (separation ? separation.y * separationWeight : 0)
        + heading.y * inertiaWeight,
    );
    if (!desired) return null;
    return normalizeVector(
      heading.x * (1 - blend) + desired.x * blend,
      heading.y * (1 - blend) + desired.y * blend,
    );
  }

  getSeekFoodTargetPosition(fish) {
    const target = getFoodTarget(fish);
    const feeding = fish.transient.feeding;
    if (target) {
      feeding.targetId = target.id;
      feeding.targetLastPosition = { ...target.position };
      return target.position;
    }

    if (feeding.targetId) {
      const remembered = fish.transient.vision?.contacts?.get(`food:${String(feeding.targetId)}`);
      if (remembered && remembered.recoveryTimer > 0 && remembered.lastKnownPosition) {
        feeding.targetLastPosition = { ...remembered.lastKnownPosition };
        return remembered.lastKnownPosition;
      }
    }

    feeding.targetId = null;
    feeding.targetLastPosition = null;
    return null;
  }

  clearFeedingTarget(fish) {
    if (fish.transient.feeding) {
      fish.transient.feeding.targetId = null;
      fish.transient.feeding.targetLastPosition = null;
    }
  }

  resolvePostFeedingState(fish) {
    if (fish.transient.behaviorState === BEHAVIOR_STATES.COMFORT) return;
    if (fish.transient.behaviorState === BEHAVIOR_STATES.SEEK_FOOD && !this.canSeekFood(fish)) {
      this.clearFeedingTarget(fish);
      fish.transient.isSeekingFood = false;
      fish.transient.behaviorState = BEHAVIOR_STATES.ROAM;
    }
  }

  tryConsumeFood(fish, foods) {
    if (!this.feedingSystem) return;
    const result = this.feedingSystem.tryConsume(fish, foods);
    if (!result.consumed) return;
    this.clearFeedingTarget(fish);
    this.resolvePostFeedingState(fish);
  }

  updateSurrenderState(entry, delta) {
    const fish = entry.fish;
    const surrender = fish.transient.surrender;
    if (!surrender?.active) return;

    surrender.timer += delta;
    if (!isPositiveNumber(surrender.duration) || surrender.timer < surrender.duration) return;

    const threat = getVisibleThreat(fish);
    this.clearSurrender(entry);
    if (threat) {
      this.startEvasion(entry, threat);
      return;
    }
    fish.transient.behaviorState = BEHAVIOR_STATES.ROAM;
    fish.transient.isSeekingFood = false;
  }

  updateEvasionState(entry, delta) {
    const fish = entry.fish;
    const evasion = fish.transient.evasion;
    const threat = getVisibleThreat(fish);
    const surrender = fish.transient.surrender;
    const sameSurrenderThreat = fish.transient.behaviorState === BEHAVIOR_STATES.SURRENDER
      && surrender.active
      && threat
      && threat.id === surrender.threatId;

    if (evasion.active && evasion.boostActive) {
      evasion.boostTimer += delta;
      const boostDuration = fish.stats?.boostDuration;
      if (boostDuration !== null && evasion.boostTimer >= boostDuration) {
        evasion.boostActive = false;
        evasion.boostTimer = 0;
      }
    }
    if (evasion.boostCooldownTimer > 0) {
      evasion.boostCooldownTimer = Math.max(0, evasion.boostCooldownTimer - delta);
    }
    if (evasion.active && this.canActivateBoost(fish)) {
      this.activateBoost(entry);
    }

    if (threat && !sameSurrenderThreat) {
      evasion.threatLastPosition = { ...threat.position };
      if (!evasion.active && shouldTriggerEvasion(fish)) {
        this.startEvasion(entry, threat);
      } else if (evasion.active) {
        evasion.threatId = threat.id;
      }
    }

    if (!evasion.active) {
      return;
    }

    evasion.timer += delta;

    if (this.canStartSurrender(fish) && threat && evasion.timer >= fish.stats.surrender.resistanceDuration) {
      this.startSurrender(entry, threat);
      return;
    }

    if (evasion.timer >= evasion.duration) {
      this.endEvasion(entry);
    }
  }

  canStartSurrender(fish) {
    const surrender = fish.stats?.surrender;
    return isPositiveNumber(surrender?.resistanceDuration) && isPositiveNumber(surrender?.duration);
  }

  startSurrender(entry, threat) {
    const fish = entry.fish;
    if (!this.canStartSurrender(fish) || !threat) return false;

    this.clearEvasion(entry);
    this.clearChase(fish);
    this.clearPreyTarget(fish);
    this.clearFeedingTarget(fish);
    this.clearSchool(fish);
    this.suspendComfort(fish);

    const surrender = fish.transient.surrender;
    surrender.active = true;
    surrender.timer = 0;
    surrender.duration = fish.stats.surrender.duration;
    surrender.threatId = threat.id;
    surrender.anchor = null;
    fish.transient.behaviorState = BEHAVIOR_STATES.SURRENDER;
    fish.transient.isSeekingFood = false;
    this.movementController.beginSurrender(entry);
    return true;
  }

  clearSurrender(entry) {
    const surrender = entry.fish.transient.surrender;
    if (!surrender) return;
    surrender.active = false;
    surrender.timer = 0;
    surrender.duration = null;
    surrender.threatId = null;
    surrender.anchor = null;
    this.movementController.endSurrender(entry);
  }

  startEvasion(entry, threat) {
    const fish = entry.fish;
    const evasion = fish.transient.evasion;
    const duration = fish.stats?.evadeDuration;
    if (duration === null || duration === undefined) {
      return;
    }

    if (fish.transient.surrender?.active) {
      this.clearSurrender(entry);
    }
    if (fish.transient.charge?.active) {
      this.endCharge(fish, { consumed: false });
    }
    this.clearChase(fish);
    this.clearPreyTarget(fish);
    this.clearFeedingTarget(fish);
    this.clearSchool(fish);
    this.suspendComfort(fish);
    fish.transient.behaviorState = BEHAVIOR_STATES.EVADE;
    evasion.active = true;
    evasion.timer = 0;
    evasion.duration = duration;
    evasion.threatId = threat.id;
    evasion.threatLastPosition = { ...threat.position };
    evasion.boostActive = false;
    evasion.boostTimer = 0;
    if (this.canActivateBoost(fish)) {
      this.activateBoost(entry);
    }
    this.movementController.beginEvade(entry, threat.position);
  }

  canUseBoost(fish) {
    const { boostSpeed, boostDuration, boostCooldown } = fish.stats ?? {};
    return [boostSpeed, boostDuration, boostCooldown].every(
      (value) => typeof value === 'number' && Number.isFinite(value) && value > 0,
    );
  }

  canActivateBoost(fish) {
    return this.canUseBoost(fish) && (fish.transient.evasion.boostCooldownTimer ?? 0) <= 0;
  }

  activateBoost(entry) {
    const fish = entry.fish;
    const evasion = fish.transient.evasion;
    evasion.boostActive = true;
    evasion.boostTimer = 0;
    evasion.boostCooldownTimer = fish.stats.boostCooldown;
  }

  clearEvasion(entry) {
    const fish = entry.fish;
    const evasion = fish.transient.evasion;
    evasion.active = false;
    evasion.timer = 0;
    evasion.duration = 0;
    evasion.threatId = null;
    evasion.threatLastPosition = null;
    evasion.boostActive = false;
    evasion.boostTimer = 0;
    this.movementController.endEvade(entry);
  }

  endEvasion(entry) {
    const fish = entry.fish;
    this.clearEvasion(entry);
    const fishes = [...this.movementController.entries.values()].map((item) => item.fish);
    this.clearChase(fish);
    if (this.canApproachPrey(fish) && this.hasValidPreyTarget(fish, fishes)) {
      fish.transient.behaviorState = BEHAVIOR_STATES.APPROACH_PREY;
      fish.transient.isSeekingFood = true;
      if (this.canStartChase(fish, fishes)) {
        this.startChase(fish);
      }
    } else if (this.canSeekFood(fish)) {
      fish.transient.behaviorState = BEHAVIOR_STATES.SEEK_FOOD;
      fish.transient.isSeekingFood = true;
    } else {
      fish.transient.behaviorState = BEHAVIOR_STATES.ROAM;
      fish.transient.isSeekingFood = false;
    }
  }

  isValidPreyTarget(fish, targetFish) {
    return isFishAlive(fish) && isFishAlive(targetFish) && canConsumeFish(fish, targetFish);
  }

  getDistance(a, b) {
    if (!a || !b) return Infinity;
    return Math.hypot((a.x ?? 0) - (b.x ?? 0), (a.y ?? 0) - (b.y ?? 0));
  }

  canStartCharge(fish, targetInfo) {
    if (!fish || !targetInfo) return false;
    if (fish.transient.behaviorState !== BEHAVIOR_STATES.CHASE) return false;
    if (!fish.transient.isHungry) return false;
    if (!this.hungerSystem?.isConfigured(fish)) return false;
    if (!this.hasChargeConfig(fish)) return false;
    if ((fish.transient.charge?.cooldownTimer ?? 0) > 0) return false;
    if (!this.isValidPreyTarget(fish, targetInfo.target)) return false;
    const activationDistance = this.getChargeActivationDistance(fish);
    if (activationDistance === null) return false;
    const distance = this.getDistance(fish.transient.position, targetInfo.position);
    return distance <= activationDistance;
  }

  hasChargeConfig(fish) {
    const { chargeSpeed, chargeMaxDuration, chargeCooldown } = fish.stats ?? {};
    return [chargeSpeed, chargeMaxDuration, chargeCooldown].every(
      (value) => typeof value === 'number' && Number.isFinite(value) && value > 0,
    );
  }

  getChargeActivationDistance(fish) {
    const visionRange = fish.stats?.visionRange;
    if (typeof visionRange !== 'number' || !Number.isFinite(visionRange) || visionRange <= 0) {
      return null;
    }
    return visionRange / 3;
  }

  startCharge(fish, targetInfo) {
    this.clearChase(fish);
    fish.transient.behaviorState = BEHAVIOR_STATES.CHARGE;
    fish.transient.isSeekingFood = true;
    fish.transient.charge.active = true;
    fish.transient.charge.timer = 0;
    fish.transient.charge.duration = fish.stats.chargeMaxDuration;
    fish.transient.charge.targetId = targetInfo.id;
    fish.transient.prey.targetId = targetInfo.id;
    fish.transient.prey.targetLastPosition = { ...targetInfo.position };
  }

  shouldContinueCharge(fish, fishes) {
    const charge = fish.transient.charge;
    if (!charge?.active) return false;
    if (!fish.transient.isHungry) return false;
    if (!this.hungerSystem?.isConfigured(fish)) return false;
    if (!this.hasChargeConfig(fish)) return false;
    const duration = charge.duration;
    if (typeof duration === 'number' && Number.isFinite(duration) && duration > 0 && charge.timer >= duration) {
      return false;
    }
    const targetInfo = this.getPreyTargetInfo(fish, fishes, charge.targetId ?? fish.transient.prey?.targetId);
    return Boolean(targetInfo);
  }

  endCharge(fish, { consumed = false } = {}) {
    const charge = fish.transient.charge;
    if (!charge) return;
    const wasActive = charge.active || fish.transient.behaviorState === BEHAVIOR_STATES.CHARGE;
    if (!wasActive && !consumed) {
      charge.targetId = null;
      return;
    }
    charge.active = false;
    charge.timer = 0;
    charge.duration = null;
    charge.targetId = null;
    charge.cooldownTimer = this.hasChargeConfig(fish) ? fish.stats.chargeCooldown : 0;
    if (!consumed) {
      this.clearPreyTarget(fish);
    } else {
      fish.transient.prey.targetId = null;
      fish.transient.prey.targetLastPosition = null;
    }
  }

  clearCharge(fish) {
    const charge = fish.transient.charge;
    if (!charge) return;
    charge.active = false;
    charge.timer = 0;
    charge.duration = null;
    charge.targetId = null;
  }

  stopBehavior(fish) {
    const state = fish.transient;
    state.behaviorState = BEHAVIOR_STATES.ROAM;
    state.isHungry = false;
    state.isSeekingFood = false;
    state.evasion.active = false;
    state.evasion.timer = 0;
    state.evasion.duration = 0;
    state.evasion.threatId = null;
    state.evasion.threatLastPosition = null;
    state.evasion.boostActive = false;
    state.evasion.boostTimer = 0;
    state.evasion.boostCooldownTimer = 0;
    state.surrender.active = false;
    state.surrender.timer = 0;
    state.surrender.duration = null;
    state.surrender.threatId = null;
    state.surrender.anchor = null;
    state.feeding.targetId = null;
    state.feeding.targetLastPosition = null;
    state.prey.targetId = null;
    state.prey.targetLastPosition = null;
    state.chase.active = false;
    state.chase.timer = 0;
    state.chase.duration = null;
    state.chase.targetId = null;
    state.charge.active = false;
    state.charge.timer = 0;
    state.charge.duration = null;
    state.charge.targetId = null;
    state.charge.cooldownTimer = 0;
    if (state.school) {
      state.school.active = false;
      state.school.joinProgress = 0;
      state.school.companionIds = [];
    }
    if (state.comfort) {
      state.comfort.phase = 'activity';
      state.comfort.phaseElapsed = 0;
      state.comfort.phaseDuration = null;
      state.comfort.anchor = null;
      state.comfort.interrupted = true;
    }
    state.vision?.contacts?.clear();
  }

  forgetFish(fishId) {
    for (const entry of this.movementController?.entries?.values() ?? []) {
      const state = entry.fish.transient;
      if (state.evasion?.threatId === fishId) {
        state.evasion.active = false;
        state.evasion.threatId = null;
        state.evasion.threatLastPosition = null;
      }
      if (state.surrender?.threatId === fishId) {
        state.surrender.active = false;
        state.surrender.threatId = null;
        state.surrender.anchor = null;
      }
      if (state.feeding?.targetId === fishId) {
        state.feeding.targetId = null;
        state.feeding.targetLastPosition = null;
      }
      if (state.prey?.targetId === fishId) {
        state.prey.targetId = null;
        state.prey.targetLastPosition = null;
      }
      if (state.chase?.targetId === fishId) {
        state.chase.active = false;
        state.chase.targetId = null;
      }
      if (state.charge?.targetId === fishId) {
        state.charge.active = false;
        state.charge.targetId = null;
      }
      if (state.school?.companionIds) {
        state.school.companionIds = state.school.companionIds.filter((id) => id !== fishId);
      }
    }
  }

  tryConsumePrey(fish, targetInfo) {
    if (!this.consumptionSystem || !this.entityManager || !targetInfo?.target) return false;
    const targetId = targetInfo.target.persistent?.id;
    const target = this.entityManager.getFishById(targetId);
    if (!target || !this.isValidPreyTarget(fish, target)) return false;
    const predatorPosition = this.getPhysicalPosition(fish);
    const preyPosition = this.getPhysicalPosition(target);
    if (!predatorPosition || !preyPosition) return false;
    const distance = this.getDistance(predatorPosition, preyPosition);
    const predatorRadius = this.getFishRadius(fish);
    const preyRadius = this.getFishRadius(target);
    if (predatorRadius === null || preyRadius === null) return false;
    if (distance > predatorRadius + preyRadius) return false;
    return Boolean(this.consumptionSystem.consumePrey(fish, target).consumed);
  }

  getPhysicalPosition(fish) {
    const shape = fish?.references?.shape;
    if (!shape) return null;
    const { x, y } = shape;
    if (!isValidNumber(x) || !isValidNumber(y)) return null;
    return { x, y };
  }

  getFishRadius(fish) {
    const shape = fish?.references?.shape;
    if (!shape) return null;
    const width = typeof shape.displayWidth === 'number' ? shape.displayWidth : shape.width;
    const height = typeof shape.displayHeight === 'number' ? shape.displayHeight : shape.height;
    if (![width, height].every((value) => typeof value === 'number' && Number.isFinite(value) && value > 0)) {
      return null;
    }
    return Math.max(width, height) / 2;
  }

  resolvePostHuntState(fish, fishes, entry, delta) {
    if (fish.transient.behaviorState === BEHAVIOR_STATES.COMFORT) return;
    this.setPostHuntBehaviorState(fish, fishes);
    const state = fish.transient.behaviorState;
    if (state === BEHAVIOR_STATES.APPROACH_PREY) {
      const target = this.getPreyTargetInfo(fish, fishes, fish.transient.prey?.targetId);
      if (target) {
        this.movementController.updateApproachPrey(entry, delta, target.position);
      } else {
        fish.transient.behaviorState = this.canSeekFood(fish) ? BEHAVIOR_STATES.SEEK_FOOD : BEHAVIOR_STATES.ROAM;
        fish.transient.isSeekingFood = fish.transient.behaviorState === BEHAVIOR_STATES.SEEK_FOOD;
        if (fish.transient.behaviorState === BEHAVIOR_STATES.ROAM) this.movementController.updateRoam(entry, delta);
        else this.movementController.updateSeekFood(entry, delta, this.getSeekFoodTargetPosition(fish));
      }
      return;
    }
    if (state === BEHAVIOR_STATES.SEEK_FOOD) {
      this.movementController.updateSeekFood(entry, delta, this.getSeekFoodTargetPosition(fish));
      return;
    }
    this.movementController.updateRoam(entry, delta);
  }

  setPostHuntBehaviorState(fish, fishes) {
    this.clearChase(fish);
    if (this.canApproachPrey(fish) && this.hasValidPreyTarget(fish, fishes)) {
      this.clearFeedingTarget(fish);
      fish.transient.behaviorState = BEHAVIOR_STATES.APPROACH_PREY;
      fish.transient.isSeekingFood = true;
      if (this.canStartChase(fish, fishes)) {
        this.startChase(fish);
      }
      return;
    }
    this.clearPreyTarget(fish);
    if (this.canSeekFood(fish)) {
      this.clearFeedingTarget(fish);
      fish.transient.behaviorState = BEHAVIOR_STATES.SEEK_FOOD;
      fish.transient.isSeekingFood = true;
      return;
    }
    this.clearFeedingTarget(fish);
    fish.transient.isSeekingFood = false;
    fish.transient.behaviorState = BEHAVIOR_STATES.ROAM;
  }
}
