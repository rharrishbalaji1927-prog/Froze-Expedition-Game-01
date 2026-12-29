import { SURVIVAL_DEFAULTS } from '../config.js';

export class SurvivalSystem {
  constructor() {
    this.health = SURVIVAL_DEFAULTS.MAX_HEALTH;
    this.warmth = SURVIVAL_DEFAULTS.MAX_WARMTH;
    this.stamina = SURVIVAL_DEFAULTS.MAX_STAMINA;
    this.nearHeatSource = false;
  }

  update(dt, windChillMultiplier = 1) {
    if (this.nearHeatSource) {
      this.warmth = Math.min(SURVIVAL_DEFAULTS.MAX_WARMTH, this.warmth + 18 * dt);
    } else {
      this.warmth = Math.max(0, this.warmth - SURVIVAL_DEFAULTS.WARMTH_DECAY_PER_SEC * windChillMultiplier * dt);
    }

    if (this.warmth <= 0) {
      this.health = Math.max(0, this.health - 4 * dt);
    }

    this.stamina = Math.min(
      SURVIVAL_DEFAULTS.MAX_STAMINA,
      this.stamina + SURVIVAL_DEFAULTS.STAMINA_REGEN_PER_SEC * dt
    );
  }

  reset() {
    this.health = SURVIVAL_DEFAULTS.MAX_HEALTH;
    this.warmth = SURVIVAL_DEFAULTS.MAX_WARMTH;
    this.stamina = SURVIVAL_DEFAULTS.MAX_STAMINA;
  }
}
