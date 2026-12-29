import { SURVIVAL_DEFAULTS } from '../config.js';

export class SurvivalSystem {
  constructor() {
    this.maxHealth = SURVIVAL_DEFAULTS.MAX_HEALTH;
    this.maxHunger = SURVIVAL_DEFAULTS.MAX_HUNGER;
    this.maxWarmth = SURVIVAL_DEFAULTS.MAX_WARMTH;
    this.maxStamina = SURVIVAL_DEFAULTS.MAX_STAMINA;

    this.health = this.maxHealth;
    this.hunger = this.maxHunger;
    this.warmth = this.maxWarmth;
    this.stamina = this.maxStamina;
    this.nearHeatSource = false;
  }

  update(dt, windChillMultiplier = 1) {
    // Warmth decay or recovery
    if (this.nearHeatSource) {
      this.warmth = Math.min(this.maxWarmth, this.warmth + 18 * dt);
    } else {
      this.warmth = Math.max(
        0,
        this.warmth - SURVIVAL_DEFAULTS.WARMTH_DECAY_PER_SEC * windChillMultiplier * dt
      );
    }

    // Hunger decay
    this.hunger = Math.max(0, this.hunger - SURVIVAL_DEFAULTS.HUNGER_DECAY_PER_SEC * dt);

    // Health drain when freezing or starving
    let healthDrain = 0;
    if (this.warmth <= 0) healthDrain += 4.5;
    if (this.hunger <= 0) healthDrain += 3.5;

    if (healthDrain > 0) {
      this.health = Math.max(0, this.health - healthDrain * dt);
    }

    // Stamina regeneration
    this.stamina = Math.min(
      this.maxStamina,
      this.stamina + SURVIVAL_DEFAULTS.STAMINA_REGEN_PER_SEC * dt
    );
  }

  restoreHealth(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  restoreHunger(amount) {
    this.hunger = Math.min(this.maxHunger, this.hunger + amount);
  }

  restoreWarmth(amount) {
    this.warmth = Math.min(this.maxWarmth, this.warmth + amount);
  }

  getCriticalWarnings() {
    const warnings = [];
    const t = SURVIVAL_DEFAULTS.CRITICAL_THRESHOLD;
    if (this.health <= t) warnings.push('LOW HEALTH');
    if (this.warmth <= t) warnings.push('FREEZING');
    if (this.hunger <= t) warnings.push('STARVING');
    return warnings;
  }

  isDead() {
    return this.health <= 0;
  }

  reset() {
    this.health = this.maxHealth;
    this.hunger = this.maxHunger;
    this.warmth = this.maxWarmth;
    this.stamina = this.maxStamina;
    this.nearHeatSource = false;
  }
}
