export const LEVELS = [
  { id: 1, name: 'Frostbite Trail', biome: 'Pine Foothills', chill: 1.0 },
  { id: 2, name: 'Frozen Creek', biome: 'Glacial Valley', chill: 1.15 },
  { id: 3, name: 'Whispering Pines', biome: 'Taiga Woods', chill: 1.25 },
  { id: 4, name: 'Shattered Iceberg', biome: 'Coastal Shelf', chill: 1.4 },
  { id: 5, name: 'Howling Ridge', biome: 'Windy Pass', chill: 1.55 },
  { id: 6, name: 'Crystal Cavern', biome: 'Ice Caves', chill: 1.35 },
  { id: 7, name: 'Blizzard Basin', biome: 'Whiteout Tundra', chill: 1.8 },
  { id: 8, name: 'wolfpack Gorge', biome: 'Obsidian Crags', chill: 1.9 },
  { id: 9, name: 'Glacier Spire', biome: 'High Altitude', chill: 2.1 },
  { id: 10, name: 'Summit of the Aurora', biome: 'Northern Peak', chill: 2.3 },
];

export class LevelManager {
  constructor() {
    this.currentIndex = 0;
  }

  get currentLevel() {
    return LEVELS[this.currentIndex];
  }

  setLevel(levelNumber) {
    const idx = Math.max(0, Math.min(LEVELS.length - 1, levelNumber - 1));
    this.currentIndex = idx;
    return this.currentLevel;
  }

  nextLevel() {
    if (this.currentIndex < LEVELS.length - 1) {
      this.currentIndex += 1;
    }
    return this.currentLevel;
  }
}
