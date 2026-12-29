import { INVENTORY_DEFAULTS } from '../config.js';

export class InventorySystem {
  constructor(maxSlots = INVENTORY_DEFAULTS.MAX_SLOTS) {
    this.maxSlots = maxSlots;
    this.items = new Map();
  }

  addItem(id, quantity = 1) {
    if (!this.items.has(id) && this.items.size >= this.maxSlots) {
      return false;
    }
    this.items.set(id, (this.items.get(id) || 0) + quantity);
    return true;
  }

  removeItem(id, quantity = 1) {
    const current = this.items.get(id) || 0;
    if (current < quantity) return false;
    const next = current - quantity;
    if (next === 0) {
      this.items.delete(id);
    } else {
      this.items.set(id, next);
    }
    return true;
  }

  getCount(id) {
    return this.items.get(id) || 0;
  }
}
