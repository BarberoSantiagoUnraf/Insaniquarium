import { SHOP_UNLOCKS } from '../config/constants.js';

function createLockedState() {
  return { unlocked: false, paidStages: 0 };
}

export default class UnlockSystem {
  constructor(config = SHOP_UNLOCKS) {
    this.sequence = Array.isArray(config?.SEQUENCE) ? [...config.SEQUENCE] : [];
    this.stages = config?.STAGES ?? {};
    this.states = new Map();
    this.sequence.forEach((tool) => this.states.set(tool, createLockedState()));
  }

  getState(tool) {
    if (!this.states.has(tool)) {
      this.states.set(tool, createLockedState());
    }
    return this.states.get(tool);
  }

  getStagePrices(tool) {
    const prices = this.stages?.[tool];
    return Array.isArray(prices) ? prices : [];
  }

  getPaidStages(tool) {
    return this.getState(tool).paidStages;
  }

  getStageCount(tool) {
    return this.getStagePrices(tool).length;
  }

  isUnlocked(tool) {
    return this.getState(tool).unlocked === true;
  }

  getActiveTool() {
    return this.sequence.find((tool) => !this.isUnlocked(tool)) ?? null;
  }

  isActive(tool) {
    return !this.isUnlocked(tool) && this.getActiveTool() === tool;
  }

  getCurrentPrice(tool) {
    if (this.isUnlocked(tool) || !this.isActive(tool)) return null;
    const state = this.getState(tool);
    const prices = this.getStagePrices(tool);
    return prices[state.paidStages] ?? null;
  }

  getFillRatio(tool) {
    const total = this.getStageCount(tool);
    if (total <= 0) return this.isUnlocked(tool) ? 1 : 0;
    if (this.isUnlocked(tool)) return 1;
    return Math.max(0, Math.min(1, this.getPaidStages(tool) / total));
  }

  canPay(tool, wallet) {
    const price = this.getCurrentPrice(tool);
    return Number.isFinite(price) && wallet?.canAfford?.(price) === true;
  }

  attemptPayment(tool, wallet) {
    const price = this.getCurrentPrice(tool);
    if (!Number.isFinite(price)) {
      return { status: 'blocked', tool, reason: 'inactive' };
    }
    if (!wallet?.canAfford?.(price)) {
      return { status: 'blocked', tool, reason: 'insufficient-funds', price };
    }
    if (!wallet.spend(price)) {
      return { status: 'blocked', tool, reason: 'spend-failed', price };
    }

    const state = this.getState(tool);
    state.paidStages += 1;
    const total = this.getStageCount(tool);
    if (state.paidStages >= total) {
      state.unlocked = true;
      state.paidStages = total;
      return {
        status: 'completed',
        tool,
        price,
        paidStages: state.paidStages,
        nextTool: this.getActiveTool(),
      };
    }

    return {
      status: 'paid',
      tool,
      price,
      paidStages: state.paidStages,
      nextPrice: this.getCurrentPrice(tool),
    };
  }

  serialize() {
    const tools = {};
    this.sequence.forEach((tool) => {
      const state = this.getState(tool);
      tools[tool] = {
        unlocked: state.unlocked === true,
        paidStages: Math.max(0, Math.floor(state.paidStages || 0)),
      };
    });
    return { version: 1, tools };
  }

  restore(data) {
    const tools = data?.tools ?? {};
    this.sequence.forEach((tool) => {
      const saved = tools[tool];
      const total = this.getStageCount(tool);
      const paidStages = Math.max(0, Math.min(total, Math.floor(saved?.paidStages || 0)));
      const unlocked = saved?.unlocked === true || paidStages >= total;
      this.states.set(tool, {
        unlocked,
        paidStages: unlocked ? total : paidStages,
      });
    });

    let foundActive = false;
    this.sequence.forEach((tool) => {
      const state = this.getState(tool);
      if (state.unlocked) return;
      if (!foundActive) {
        foundActive = true;
        return;
      }
      state.paidStages = 0;
    });
  }
}
