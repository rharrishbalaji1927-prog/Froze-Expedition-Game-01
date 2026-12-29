const RESOURCE_TYPES = {
  FOOD: 'food',
  WOOD: 'wood',
  MEDKIT: 'medkit',
};

const CRAFTING_RECIPES = {
  campfire: {
    id: 'campfire',
    name: 'Campfire',
    cost: { wood: 2 },
  },
  warming_coat: {
    id: 'warming_coat',
    name: 'Warm Coat',
    cost: { wood: 1, food: 1 },
  },
  medkit: {
    id: 'medkit',
    name: 'Medkit',
    cost: { food: 2 },
  },
};

class InventorySystem {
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

  useItem(id, survivalSystem) {
    if (this.getCount(id) <= 0) return false;

    if (id === RESOURCE_TYPES.FOOD) {
      this.removeItem(id, 1);
      survivalSystem.restoreHunger(35);
      survivalSystem.restoreHealth(5);
      return true;
    }
    if (id === RESOURCE_TYPES.WOOD) {
      this.removeItem(id, 1);
      survivalSystem.restoreWarmth(40);
      return true;
    }
    if (id === RESOURCE_TYPES.MEDKIT) {
      this.removeItem(id, 1);
      survivalSystem.restoreHealth(45);
      return true;
    }
    return false;
  }

  clear() {
    this.items.clear();
  }

  canCraft(recipeId) {
    const recipe = CRAFTING_RECIPES[recipeId];
    if (!recipe) return false;
    for (const [res, amt] of Object.entries(recipe.cost)) {
      if (this.getCount(res) < amt) return false;
    }
    return true;
  }

  craft(recipeId, survivalSystem) {
    if (!this.canCraft(recipeId)) return false;
    const recipe = CRAFTING_RECIPES[recipeId];
    for (const [res, amt] of Object.entries(recipe.cost)) {
      this.removeItem(res, amt);
    }

    if (recipeId === 'campfire') {
      survivalSystem.restoreWarmth(55);
    } else if (recipeId === 'warming_coat') {
      survivalSystem.warmthChillFactor = 0.7;
    } else if (recipeId === 'medkit') {
      this.addItem(RESOURCE_TYPES.MEDKIT, 1);
    }
    return true;
  }
}
