import { canConsumeBaseFood } from '../config/fishConfig.js';
import { LIFE_STATES } from '../config/constants.js';

function isFishAlive(fish) {
  return fish?.persistent?.lifeState === LIFE_STATES.ALIVE;
}

export default class FeedingSystem {
  constructor({ distance = 18, consumptionSystem = null } = {}) {
    this.distance = distance;
    this.consumptionSystem = consumptionSystem;
  }

  findConsumableTarget(fish) {
    if (!isFishAlive(fish) || !canConsumeBaseFood(fish)) return null;
    const contacts = fish.transient.vision?.contacts;
    if (!contacts) return null;

    let selected = null;
    for (const contact of contacts.values()) {
      if (contact.type !== 'food' || contact.category !== 'food' || contact.consumable !== true) continue;
      if (!selected || contact.distance < selected.distance) {
        selected = contact;
      }
    }
    return selected;
  }

  tryConsume(fish, foods) {
    if (!isFishAlive(fish) || !canConsumeBaseFood(fish)) {
      return { consumed: false, reason: 'incompatible' };
    }
    if (!this.consumptionSystem) {
      return { consumed: false, reason: 'consumption-unavailable' };
    }

    const target = this.findConsumableTarget(fish);
    if (!target || !target.visible) {
      return { consumed: false, reason: 'no-target' };
    }
    if (target.distance > this.distance) {
      return { consumed: false, reason: 'out-of-range' };
    }

    const food = foods.find((candidate) => (candidate.id ?? candidate.shape) === target.id);
    if (!food) {
      return { consumed: false, reason: 'missing-food' };
    }

    const result = this.consumptionSystem.consumeFood(fish, food, foods);
    if (!result.consumed) {
      return result;
    }
    return { ...result, food };
  }
}
