import { ECONOMY } from '../config/constants.js';

const MONEY_SCALE = 10 ** ECONOMY.DECIMALS;

function roundMoney(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return null;
  }
  return Math.round((value + Number.EPSILON) * MONEY_SCALE) / MONEY_SCALE;
}

export default class Wallet {
  constructor(initialBalance = 0) {
    this.balance = Math.max(0, roundMoney(initialBalance) ?? 0);
    this.listeners = new Set();
  }

  getBalance() {
    return roundMoney(this.balance) ?? 0;
  }

  canAfford(cost) {
    const amount = roundMoney(cost);
    return amount !== null && amount >= 0 && this.getBalance() >= amount;
  }

  spend(cost) {
    const amount = roundMoney(cost);
    if (amount === null || amount < 0 || !this.canAfford(amount)) {
      return false;
    }

    this.balance = roundMoney(this.getBalance() - amount) ?? 0;
    this.notify();
    return true;
  }

  deposit(amount) {
    const value = roundMoney(amount);
    if (value === null || value <= 0) {
      return false;
    }

    this.balance = roundMoney(this.getBalance() + value) ?? 0;
    this.notify();
    return true;
  }

  subscribe(listener) {
    if (typeof listener !== 'function') {
      return () => {};
    }

    this.listeners.add(listener);
    listener(this.getBalance());

    return () => this.listeners.delete(listener);
  }

  notify() {
    const balance = this.getBalance();
    this.listeners.forEach((listener) => listener(balance));
  }
}
