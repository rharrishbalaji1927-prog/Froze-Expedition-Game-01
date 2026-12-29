const ACHIEVEMENT_DEFS = [
  { id: 'first_crystal', title: 'Crystal Seeker', desc: 'Collect your first ice crystal.', category: 'Exploration' },
  { id: 'first_shelter', title: 'Warm Hearth', desc: 'Light an Arctic shelter.', category: 'Survival' },
  { id: 'first_craft', title: 'Resourceful', desc: 'Craft a campfire, coat, or medkit.', category: 'Crafting' },
  { id: 'first_slay', title: 'Frost Hunter', desc: 'Defeat an Arctic enemy.', category: 'Combat' },
  { id: 'artifact_hunter', title: 'Relic Finder', desc: 'Discover a Rare Artifact.', category: 'Exploration' },
  { id: 'summit_victor', title: 'Aurora Conqueror', desc: 'Complete all 10 levels.', category: 'Exploration' },
];

class AchievementSystem {
  constructor() {
    this.storageKey = 'frozen_expedition_achievements_v1';
    this.unlocked = new Set(this.load());
    this.onUnlock = null;
  }

  load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify([...this.unlocked]));
    } catch (_) {}
  }

  unlock(id) {
    if (this.unlocked.has(id)) return false;
    const def = ACHIEVEMENT_DEFS.find((a) => a.id === id);
    if (!def) return false;
    this.unlocked.add(id);
    this.save();
    if (this.onUnlock) this.onUnlock(def);
    return true;
  }

  getAll() {
    return ACHIEVEMENT_DEFS.map((a) => ({
      ...a,
      unlocked: this.unlocked.has(a.id),
    }));
  }
}
