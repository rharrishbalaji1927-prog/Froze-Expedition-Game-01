export const LEVELS = [
  { id: 1, name: 'Frostbite Trail', biome: 'Pine Foothills', chill: 1.0 },
  { id: 2, name: 'Frozen Creek', biome: 'Glacial Valley', chill: 1.15 },
  { id: 3, name: 'Whispering Pines', biome: 'Taiga Woods', chill: 1.25 },
  { id: 4, name: 'Shattered Iceberg', biome: 'Coastal Shelf', chill: 1.4 },
  { id: 5, name: 'Howling Ridge', biome: 'Windy Pass', chill: 1.55 },
  { id: 6, name: 'Crystal Cavern', biome: 'Ice Caves', chill: 1.35 },
  { id: 7, name: 'Blizzard Basin', biome: 'Whiteout Tundra', chill: 1.8 },
  { id: 8, name: 'Wolfpack Gorge', biome: 'Obsidian Crags', chill: 1.9 },
  { id: 9, name: 'Glacier Spire', biome: 'High Altitude', chill: 2.1 },
  { id: 10, name: 'Summit of the Aurora', biome: 'Northern Peak', chill: 2.3 },
];

export function buildLevel1(groundY) {
  const levelWidth = 3200;

  // Ground segments (leaving gaps to jump over) + elevated platforms + ice walls
  const solids = [
    // Starting ground
    { x: 0, y: groundY, width: 620, height: 260, type: 'ground' },
    // Gap 1: 620 -> 760 (140px)
    { x: 760, y: groundY, width: 520, height: 260, type: 'ground' },
    // Elevated ice platforms over/after segment 2
    { x: 920, y: groundY - 95, width: 150, height: 24, type: 'platform' },
    { x: 1120, y: groundY - 165, width: 160, height: 24, type: 'platform' },
    // Gap 2: 1280 -> 1460 (180px)
    { x: 1460, y: groundY, width: 680, height: 260, type: 'ground' },
    // Ice wall / step-up obstacle
    { x: 1740, y: groundY - 75, width: 54, height: 75, type: 'wall' },
    { x: 1920, y: groundY - 115, width: 140, height: 24, type: 'platform' },
    // Gap 3: 2140 -> 2320 (180px) with mid-air stepping platform
    { x: 2175, y: groundY - 70, width: 110, height: 24, type: 'platform' },
    // Final stretch to beacon
    { x: 2320, y: groundY, width: 880, height: 260, type: 'ground' },
    { x: 2560, y: groundY - 105, width: 160, height: 24, type: 'platform' },
  ];

  // Collectible ice crystals
  const crystals = [
    { x: 320, y: groundY - 46, collected: false },
    { x: 460, y: groundY - 46, collected: false },
    { x: 675, y: groundY - 95, collected: false },
    { x: 985, y: groundY - 140, collected: false },
    { x: 1190, y: groundY - 210, collected: false },
    { x: 1365, y: groundY - 100, collected: false },
    { x: 1620, y: groundY - 46, collected: false },
    { x: 1758, y: groundY - 125, collected: false },
    { x: 1980, y: groundY - 160, collected: false },
    { x: 2220, y: groundY - 118, collected: false },
    { x: 2630, y: groundY - 150, collected: false },
    { x: 2840, y: groundY - 46, collected: false },
  ];

  // Collectible survival resources (food, wood, medkit)
  const resources = [
    { x: 390, y: groundY - 26, type: 'food', collected: false },
    { x: 840, y: groundY - 26, type: 'wood', collected: false },
    { x: 1180, y: groundY - 190, type: 'medkit', collected: false },
    { x: 1550, y: groundY - 26, type: 'food', collected: false },
    { x: 1970, y: groundY - 140, type: 'wood', collected: false },
    { x: 2450, y: groundY - 26, type: 'medkit', collected: false },
    { x: 2710, y: groundY - 26, type: 'food', collected: false },
  ];

  const goal = {
    x: 3020,
    y: groundY - 92,
    width: 44,
    height: 92,
  };

  return {
    id: 1,
    name: 'Frostbite Trail',
    width: levelWidth,
    spawn: { x: 100, y: groundY - 60 },
    solids,
    crystals,
    resources,
    goal,
  };
}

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
