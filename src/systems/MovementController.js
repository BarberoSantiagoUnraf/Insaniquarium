import { FISH_CONFIG } from '../config/fishConfig.js';
import { LIFE_STATES } from '../config/constants.js';

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export default class MovementController {
  constructor() {
    this.entries = new Map();
  }

  registerFish(fish, bounds) {
    const existing = this.entries.get(fish.persistent.id);
    if (existing) {
      existing.bounds = bounds;
      return existing;
    }

    const entry = {
      fish,
      bounds,
      heading: { x: 1, y: 0 },
      targetHeading: { x: 1, y: 0 },
      directionElapsed: 0,
      speedOffset: 0,
      speedElapsed: 0,
      evadeHeadingSet: false,
    };

    this.entries.set(fish.persistent.id, entry);
    this.setRandomHeading(entry, true);
    this.refreshSpeedOffset(entry, true);
    return entry;
  }

  syncFishToArena(fish, bounds) {
    const entry = this.registerFish(fish, bounds);
    if (!entry) return null;
    if (fish.persistent.lifeState === LIFE_STATES.DYING) {
      if (fish.transient.death && isFiniteNumber(bounds?.y)) {
        fish.transient.death.surfaceY = bounds.y;
      }
      return entry;
    }
    this.constrainToBounds(entry);
    return entry;
  }

  unregisterFish(fishId) {
    this.entries.delete(fishId);
  }


  clear() {
    this.entries.clear();
  }

  update(delta, bounds) {
    for (const entry of this.entries.values()) {
      entry.bounds = bounds;
      this.updateRoam(entry, delta);
    }
  }

  updateSeekFood(entry, delta, targetPosition) {
    this.updateApproachTarget(entry, delta, targetPosition, this.getSeekFoodSpeed(entry, delta));
  }

  updateApproachPrey(entry, delta, targetPosition) {
    this.updateApproachTarget(entry, delta, targetPosition);
  }

  updateChase(entry, delta, targetPosition) {
    this.updateApproachTarget(entry, delta, targetPosition, this.getChaseSpeed(entry, delta));
  }

  updateCharge(entry, delta, targetPosition) {
    this.updateApproachTarget(entry, delta, targetPosition, this.getChargeSpeed(entry, delta));
  }

  updateApproachTarget(entry, delta, targetPosition, speedOverride = null) {
    if (targetPosition) {
      const shape = entry.fish.references.shape;
      const dx = targetPosition.x - shape.x;
      const dy = targetPosition.y - shape.y;
      const len = Math.hypot(dx, dy);
      if (len > 0.001) {
        entry.targetHeading = { x: dx / len, y: dy / len };
        entry.heading = { ...entry.targetHeading };
        entry.directionElapsed = 0;
      }
    }

    this.updateHeading(entry, delta);
    const speed = speedOverride ?? this.getCurrentSpeed(entry, delta);
    this.moveFish(entry, speed, delta);
    this.constrainToBounds(entry);
  }

  getSeekFoodSpeed(entry, delta) {
    const base = this.getCurrentSpeed(entry, delta);
    if (base === null) return null;
    const fish = entry.fish;
    if (fish.transient.feeding?.boostActive) {
      const boostSpeed = fish.stats?.boostSpeed;
      if (boostSpeed !== null && boostSpeed !== undefined) {
        return Math.max(base, boostSpeed);
      }
    }
    return base;
  }

  getChaseSpeed(entry, delta) {
    const base = this.getCurrentSpeed(entry, delta);
    if (base === null) return null;
    const multiplier = entry.fish.stats?.chaseSpeedMultiplier;
    if (isFiniteNumber(multiplier) && multiplier > 0) {
      return base * multiplier;
    }
    return base;
  }

  getChargeSpeed(entry, delta) {
    const base = this.getCurrentSpeed(entry, delta);
    if (base === null) return null;
    const chargeSpeed = entry.fish.stats?.chargeSpeed;
    if (isFiniteNumber(chargeSpeed) && chargeSpeed > 0) {
      return Math.max(base, chargeSpeed);
    }
    return base;
  }

  updateRoam(entry, delta, desiredHeading = null) {
    const config = FISH_CONFIG[entry.fish.persistent.species];
    const directionChangeInterval = config?.directionChangeInterval ?? 2000;

    if (desiredHeading && isFiniteNumber(desiredHeading.x) && isFiniteNumber(desiredHeading.y)) {
      entry.targetHeading = { x: desiredHeading.x, y: desiredHeading.y };
      entry.directionElapsed = 0;
    } else {
      entry.directionElapsed += delta;
      if (entry.directionElapsed >= directionChangeInterval) {
        this.setRandomHeading(entry);
        entry.directionElapsed = 0;
      }
    }

    this.updateHeading(entry, delta);
    const speed = this.getCurrentSpeed(entry, delta);
    this.moveFish(entry, speed, delta);
    this.constrainToBounds(entry);
  }

  updateComfort(entry, comfort, elapsed) {
    const fish = entry.fish;
    const shape = fish.references.shape;
    const oscillation = comfort?.oscillation;
    if (!shape || !isFiniteNumber(oscillation?.amplitude) || !isFiniteNumber(oscillation?.period) || oscillation.period <= 0) {
      return;
    }

    const comfortState = fish.transient.comfort;
    if (!comfortState.anchor) {
      const limits = this.getBounds(entry);
      comfortState.anchor = {
        x: Math.min(limits.maxX, Math.max(limits.minX, shape.x)),
        y: Math.min(limits.maxY, Math.max(limits.minY, shape.y)),
      };
    }

    const phase = (elapsed / oscillation.period) * Math.PI * 2;
    const limits = this.getBounds(entry);
    shape.x = Math.min(limits.maxX, Math.max(limits.minX, comfortState.anchor.x + Math.sin(phase) * oscillation.amplitude));
    shape.y = Math.min(
      limits.maxY,
      Math.max(limits.minY, comfortState.anchor.y + Math.cos(phase * 0.7) * oscillation.amplitude * 0.5),
    );

    this.syncFish(entry);
  }

  beginSurrender(entry) {
    const fish = entry.fish;
    fish.transient.surrender.anchor = null;
    const shape = fish.references.shape;
    if (shape) {
      shape.rotation = 0;
    }
  }

  updateSurrender(entry, surrender, elapsed) {
    const fish = entry.fish;
    const shape = fish.references.shape;
    const oscillation = surrender?.oscillation;
    if (!shape || !isFiniteNumber(oscillation?.amplitude) || !isFiniteNumber(oscillation?.period) || oscillation.period <= 0) {
      return;
    }

    const surrenderState = fish.transient.surrender;
    if (!surrenderState.anchor) {
      const limits = this.getBounds(entry);
      surrenderState.anchor = {
        x: Math.min(limits.maxX, Math.max(limits.minX, shape.x)),
        y: Math.min(limits.maxY, Math.max(limits.minY, shape.y)),
      };
    }

    const phase = (elapsed / oscillation.period) * Math.PI * 2;
    const limits = this.getBounds(entry);
    shape.x = Math.min(limits.maxX, Math.max(limits.minX, surrenderState.anchor.x + Math.sin(phase) * oscillation.amplitude));
    shape.y = Math.min(
      limits.maxY,
      Math.max(limits.minY, surrenderState.anchor.y + Math.cos(phase * 0.7) * oscillation.amplitude * 0.5),
    );

    this.syncFish(entry);
  }

  endSurrender(entry) {
    const fish = entry.fish;
    fish.transient.surrender.anchor = null;
    const shape = fish.references?.shape;
    if (shape) {
      shape.rotation = 0;
    }
  }

  beginDeath(entry, surfaceY) {
    const death = entry.fish.transient.death;
    if (!death || death.active) return false;
    death.active = true;
    death.elapsed = 0;
    death.rotation = 0;
    death.surfaceY = isFiniteNumber(surfaceY) ? surfaceY : 0;
    const shape = entry.fish.references.shape;
    if (shape) {
      shape.rotation = 0;
    }
    return true;
  }

  updateDeath(entry, delta, deathConfig) {
    const death = entry.fish.transient.death;
    if (!death?.active) return false;
    const shape = entry.fish.references.shape;
    if (!shape) {
      death.active = false;
      return true;
    }

    const elapsed = Math.max(0, delta);
    death.elapsed += elapsed;
    const duration = isFiniteNumber(deathConfig?.rotationDuration) && deathConfig.rotationDuration > 0
      ? deathConfig.rotationDuration
      : 0;
    const totalRotation = isFiniteNumber(deathConfig?.rotation) ? deathConfig.rotation : 0;
    const progress = duration > 0 ? Math.min(1, death.elapsed / duration) : 1;
    death.rotation = totalRotation * progress;
    shape.rotation = death.rotation;

    if (shape.y <= death.surfaceY) {
      death.active = false;
      return true;
    }

    const speed = isFiniteNumber(deathConfig?.ascentSpeed) ? Math.max(0, deathConfig.ascentSpeed) : 0;
    shape.y -= (speed * elapsed) / 1000;
    if (shape.y <= death.surfaceY) {
      shape.y = death.surfaceY;
      death.active = false;
      return true;
    }
    return false;
  }

  endDeath(entry) {
    const death = entry.fish.transient.death;
    if (!death) return;
    death.active = false;
    death.elapsed = 0;
    death.rotation = 0;
    death.surfaceY = null;
  }

  beginEvade(entry, threatPosition) {
    entry.evadeHeadingSet = false;
    this.setEvadeHeading(entry, threatPosition);
  }

  endEvade(entry) {
    entry.evadeHeadingSet = false;
    entry.directionElapsed = 0;
    // No recuperar rumbo anterior: mantener heading actual; siguiente roam elegirá nuevo rumbo al vencer intervalo.
  }

  updateEvade(entry, delta) {
    const threatPosition = entry.fish.transient.evasion?.threatLastPosition;
    if (threatPosition) {
      const shouldReact = this.isThreatAhead(entry, threatPosition) || !entry.evadeHeadingSet;
      if (shouldReact) {
        this.setEvadeHeading(entry, threatPosition);
      }
    }

    this.updateHeading(entry, delta);
    const speed = this.getEvadeSpeed(entry, delta);
    this.moveFish(entry, speed, delta);
    this.constrainToBounds(entry);
  }

  getEvadeSpeed(entry, delta) {
    const base = this.getCurrentSpeed(entry, delta);
    if (base === null) return null;
    const fish = entry.fish;
    const evasion = fish.transient.evasion;
    if (evasion?.boostActive) {
      const boostSpeed = fish.stats?.boostSpeed;
      if (boostSpeed !== null && boostSpeed !== undefined) {
        return Math.max(base, boostSpeed);
      }
    }
    return base;
  }

  isThreatAhead(entry, threatPosition) {
    const shape = entry.fish.references.shape;
    const toThreatX = threatPosition.x - shape.x;
    const toThreatY = threatPosition.y - shape.y;
    const heading = entry.heading;
    const dot = toThreatX * heading.x + toThreatY * heading.y;
    if (dot <= 0) {
      return false;
    }
    const threatLen = Math.hypot(toThreatX, toThreatY) || 1;
    const headingLen = Math.hypot(heading.x, heading.y) || 1;
    const cos = dot / (threatLen * headingLen);
    return cos > Math.cos(Math.PI / 3);
  }

  setEvadeHeading(entry, threatPosition) {
    const shape = entry.fish.references.shape;
    const awayX = shape.x - threatPosition.x;
    const awayY = shape.y - threatPosition.y;
    const baseAngle = Math.atan2(awayY || (Math.random() - 0.5), awayX || (Math.random() - 0.5));

    for (let attempt = 0; attempt < 12; attempt += 1) {
      const spread = Math.PI * 0.9;
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const candidate = { x: Math.cos(angle), y: Math.sin(angle) };
      const probeX = shape.x + candidate.x * shape.displayWidth;
      const probeY = shape.y + candidate.y * shape.displayHeight;
      if (!this.findBlockingObstacle(entry, probeX, probeY) && this.isInsideBounds(entry, probeX, probeY)) {
        entry.targetHeading = candidate;
        entry.heading = { ...candidate };
        entry.evadeHeadingSet = true;
        entry.directionElapsed = 0;
        return;
      }
    }

    this.setHeadingTowardCenter(entry);
    entry.evadeHeadingSet = true;
  }

  moveFish(entry, speed, delta) {
    const { fish } = entry;
    const shape = fish.references.shape;
    if (!shape || speed === null) {
      return;
    }

    const distance = (speed * delta) / 1000;
    const nextX = shape.x + entry.heading.x * distance;
    const nextY = shape.y + entry.heading.y * distance;
    const probe = this.getProbePoint(entry, nextX, nextY);
    const obstacle = this.findBlockingObstacle(entry, probe.x, probe.y);

    if (obstacle) {
      this.avoidObstacle(entry, obstacle);
      return;
    }

    shape.x = nextX;
    shape.y = nextY;
    this.syncFish(entry);
  }

  syncFish(entry) {
    const { fish } = entry;
    const shape = fish.references.shape;
    fish.transient.position.x = shape.x;
    fish.transient.position.y = shape.y;
    this.syncFacingFromHeading(entry);
  }

  syncFacingFromHeading(entry) {
    const horizontal = entry.heading?.x ?? 0;
    if (horizontal < 0) {
      entry.fish.transient.orientation = -1;
    } else if (horizontal > 0) {
      entry.fish.transient.orientation = 1;
    }

    const shape = entry.fish.references.shape;
    if (shape) {
      shape.setFlipX(entry.fish.transient.orientation > 0);
    }
  }

  setFacingOrientation(entry, orientation) {
    if (orientation !== -1 && orientation !== 1) {
      return;
    }
    entry.fish.transient.orientation = orientation;
    const shape = entry.fish.references.shape;
    if (shape) {
      shape.setFlipX(orientation > 0);
    }
  }

  resetComfortOrientation(fish) {
    const shape = fish?.references?.shape;
    if (shape) {
      shape.rotation = 0;
    }
  }

  getCurrentSpeed(entry, delta) {
    const baseSpeed = entry.fish.stats?.habitualSpeed;
    if (baseSpeed === null || baseSpeed === undefined) {
      return null;
    }

    entry.speedElapsed += delta;
    if (entry.speedElapsed >= 900) {
      this.refreshSpeedOffset(entry);
      entry.speedElapsed = 0;
    }

    return Math.max(10, baseSpeed * (1 + entry.speedOffset));
  }

  refreshSpeedOffset(entry, immediate = false) {
    const target = (Math.random() * 0.16) - 0.08;
    entry.speedOffset = immediate
      ? target
      : entry.speedOffset + (target - entry.speedOffset) * 0.45;
  }

  setRandomHeading(entry, immediate = false) {
    const angle = Math.random() * Math.PI * 2;
    entry.targetHeading = { x: Math.cos(angle), y: Math.sin(angle) };
    if (immediate) {
      entry.heading = { ...entry.targetHeading };
    }
  }

  updateHeading(entry, delta) {
    const turnFactor = 1 - Math.exp(-delta / 320);
    entry.heading.x += (entry.targetHeading.x - entry.heading.x) * turnFactor;
    entry.heading.y += (entry.targetHeading.y - entry.heading.y) * turnFactor;
    const length = Math.hypot(entry.heading.x, entry.heading.y) || 1;
    entry.heading.x /= length;
    entry.heading.y /= length;
  }

  getBounds(entry) {
    const shape = entry.fish.references.shape;
    const bounds = entry.bounds;
    const halfWidth = (shape?.displayWidth ?? 0) / 2;
    const halfHeight = (shape?.displayHeight ?? 0) / 2;
    return {
      minX: bounds.x + halfWidth,
      maxX: bounds.x + bounds.width - halfWidth,
      minY: bounds.y + halfHeight,
      maxY: bounds.y + bounds.height - halfHeight,
      centerX: bounds.x + bounds.width / 2,
      centerY: bounds.y + bounds.height / 2,
    };
  }

  constrainToBounds(entry) {
    const shape = entry.fish.references.shape;
    if (!shape) {
      return;
    }

    const bounds = this.getBounds(entry);
    let hitEdge = false;

    if (shape.x <= bounds.minX) { shape.x = bounds.minX; hitEdge = true; }
    if (shape.x >= bounds.maxX) { shape.x = bounds.maxX; hitEdge = true; }
    if (shape.y <= bounds.minY) { shape.y = bounds.minY; hitEdge = true; }
    if (shape.y >= bounds.maxY) { shape.y = bounds.maxY; hitEdge = true; }

    if (hitEdge) {
      this.setHeadingTowardCenter(entry);
    }

    this.syncFish(entry);
  }

  setHeadingTowardCenter(entry) {
    const shape = entry.fish.references.shape;
    const bounds = this.getBounds(entry);
    const dx = bounds.centerX - shape.x;
    const dy = bounds.centerY - shape.y;
    const baseAngle = Math.atan2(dy || (Math.random() - 0.5), dx || (Math.random() - 0.5));
    const jitter = (Math.random() - 0.5) * (Math.PI / 3);
    const angle = baseAngle + jitter;
    entry.targetHeading = { x: Math.cos(angle), y: Math.sin(angle) };
    entry.heading = { ...entry.targetHeading };
    entry.directionElapsed = 0;
  }

  getProbePoint(entry, nextX, nextY) {
    const shape = entry.fish.references.shape;
    const lookAhead = Math.max(shape.displayWidth, shape.displayHeight) * 0.75;
    const length = Math.hypot(entry.heading.x, entry.heading.y) || 1;
    return {
      x: nextX + (entry.heading.x / length) * lookAhead,
      y: nextY + (entry.heading.y / length) * lookAhead,
    };
  }

  getObstacles(entry) {
    return (entry.bounds.obstacles ?? []).filter(Boolean);
  }

  findBlockingObstacle(entry, probeX, probeY) {
    const shape = entry.fish.references.shape;
    const padding = Math.max(shape.displayWidth, shape.displayHeight) * 0.15;
    for (const obstacle of this.getObstacles(entry)) {
      if (probeX >= obstacle.x - padding
        && probeX <= obstacle.x + obstacle.width + padding
        && probeY >= obstacle.y - padding
        && probeY <= obstacle.y + obstacle.height + padding) {
        return obstacle;
      }
    }
    return null;
  }

  avoidObstacle(entry, obstacle) {
    const shape = entry.fish.references.shape;
    const centerX = obstacle.x + obstacle.width / 2;
    const centerY = obstacle.y + obstacle.height / 2;
    const awayX = shape.x - centerX;
    const awayY = shape.y - centerY;
    const baseAngle = Math.atan2(awayY || (Math.random() - 0.5), awayX || (Math.random() - 0.5));

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const angle = baseAngle + (Math.random() - 0.5) * Math.PI;
      const candidate = { x: Math.cos(angle), y: Math.sin(angle) };
      const probeX = shape.x + candidate.x * shape.displayWidth;
      const probeY = shape.y + candidate.y * shape.displayHeight;
      if (!this.findBlockingObstacle(entry, probeX, probeY) && this.isInsideBounds(entry, probeX, probeY)) {
        entry.targetHeading = candidate;
        entry.directionElapsed = 0;
        return;
      }
    }

    this.setHeadingTowardCenter(entry);
  }

  isInsideBounds(entry, x, y) {
    const bounds = this.getBounds(entry);
    return x >= bounds.minX && x <= bounds.maxX && y >= bounds.minY && y <= bounds.maxY;
  }
}
