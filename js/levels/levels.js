const LEVELS = [
  { id: 1, name: 'Frostbite Trail', biome: 'Pine Foothills', chill: 1.0, objective: 'Cross the foothills to the northern beacon.', journal: 'Day 1: The radio went silent at dawn. I set out alone toward the northern beacon.' },
  { id: 2, name: 'Frozen Creek', biome: 'Glacial Valley', chill: 1.08, objective: 'Leap across the fractured creek beds.', journal: 'Day 2: The glacier is fracturing beneath my boots. Every leap counts.' },
  { id: 3, name: 'Whispering Pines', biome: 'Taiga Woods', chill: 1.15, objective: 'Navigate the snow-laden taiga ledges.', journal: 'Day 3: Wolves shadow the treeline. Keep the torch lit.' },
  { id: 4, name: 'Shattered Iceberg', biome: 'Coastal Shelf', chill: 1.22, objective: 'Traverse the drifting ice shelves.', journal: 'Day 4: The sea has frozen into jagged shelves. No turning back now.' },
  { id: 5, name: 'Howling Ridge', biome: 'Windy Pass', chill: 1.3, objective: 'Endure the biting ridge winds.', journal: 'Day 5: A massive Frost Titan guards the ridge pass.' },
  { id: 6, name: 'Crystal Cavern', biome: 'Ice Caves', chill: 1.2, objective: 'Climb the crystalline ice steps.', journal: 'Day 6: Ancient light refracts through the cavern—someone was here before me.' },
  { id: 7, name: 'Blizzard Basin', biome: 'Whiteout Tundra', chill: 1.42, objective: 'Push through the whiteout basin.', journal: 'Day 7: Visibility is near zero. Trust the compass and the warmth of the shelters.' },
  { id: 8, name: 'Wolfpack Gorge', biome: 'Obsidian Crags', chill: 1.5, objective: 'Scale the steep gorge walls.', journal: 'Day 8: The gorge echoes with howls. Stay high on the ledges.' },
  { id: 9, name: 'Glacier Spire', biome: 'High Altitude', chill: 1.58, objective: 'Ascend the frozen spire.', journal: 'Day 9: The air is thin and biting, but the Aurora is right above me.' },
  { id: 10, name: 'Summit of the Aurora', biome: 'Northern Peak', chill: 1.65, objective: 'Reach the final Aurora Beacon!', journal: 'Day 10: The final ascent. Light the Aurora Beacon and survive!' },
];

function buildLevel(levelNumber, groundY) {
  const meta = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, levelNumber - 1))];
  if (meta.id === 1) {
    return buildLevel1(groundY, meta);
  }

  const difficulty = meta.id;
  const levelWidth = 3600 + difficulty * 260;
  const solids = [{ x: 0, y: groundY, width: 560, height: 260, type: 'ground' }];
  const crystals = [];
  const resources = [];
  const rocks = [];
  const hazards = [];
  const enemies = [];
  const checkpoints = [];
  const shelters = [];
  const switches = [];
  const artifacts = [
    { x: 1180, y: groundY - 260, name: 'Ancient Frost Relic', collected: false },
  ];
  const landmarks = [{ x: 200, type: 'signpost' }];

  let cursorX = 560;
  let step = 0;

  while (cursorX < levelWidth - 700) {
    step += 1;
    const gapWidth = Math.min(210, 125 + difficulty * 7 + (step % 2) * 20);
    cursorX += gapWidth;

    const segWidth = Math.max(380, 620 - difficulty * 16 + (step % 3) * 50);
    const isIceSeg = (step + difficulty) % 3 === 0;
    solids.push({
      x: cursorX,
      y: groundY,
      width: segWidth,
      height: 260,
      type: 'ground',
      surface: isIceSeg ? 'ice' : 'snow',
    });

    // Elevated platform (occasionally cracking ice on higher levels)
    const platY = groundY - (90 + ((step + difficulty) % 3) * 35);
    const isCracking = difficulty >= 2 && step % 3 === 0;
    solids.push({
      x: cursorX + 75,
      y: platY,
      width: Math.max(115, 175 - difficulty * 4),
      height: 24,
      type: isCracking ? 'cracking_platform' : 'platform',
      surface: isIceSeg || isCracking ? 'ice' : 'snow',
      cracking: false,
      collapsed: false,
      crackTimer: 0.75,
      respawnTimer: 0,
    });
    crystals.push({ x: cursorX + 130, y: platY - 42, collected: false });

    // High bonus pathway on every 2nd segment
    if (step % 2 === 0) {
      const highY = platY - 85;
      solids.push({
        x: cursorX + 210,
        y: highY,
        width: 130,
        height: 24,
        type: 'platform',
      });
      crystals.push({ x: cursorX + 275, y: highY - 42, collected: false });
    }

    // Landmark prop on segment
    const landmarkTypes = ['rock', 'frozen_tree', 'ice_spire', 'cairn', 'campsite'];
    landmarks.push({
      x: cursorX + segWidth * 0.25,
      type: landmarkTypes[(step + difficulty) % landmarkTypes.length],
    });

    // Rolling rock on every 3rd segment
    if (step % 3 === 1) {
      rocks.push({
        x: cursorX + segWidth * 0.35,
        y: groundY - 40,
        width: 40,
        height: 40,
        vx: 0,
        vy: 0,
        rotation: 0,
        onGround: false,
      });
    }

    // Occasional ice wall obstacle on higher levels
    if (step % 2 === 0) {
      const wallH = Math.min(95, 55 + difficulty * 4);
      solids.push({
        x: cursorX + segWidth * 0.62,
        y: groundY - wallH,
        width: 48,
        height: wallH,
        type: 'wall',
      });
    }

    // Survival resource every 2nd segment
    if (step % 2 === 1) {
      const types = ['food', 'wood', 'medkit'];
      const resType = types[(step + difficulty) % types.length];
      resources.push({ x: cursorX + segWidth * 0.45, y: groundY - 26, type: resType, collected: false });
    }

    // Checkpoint, Shelter & Switch-Bridge Puzzle
    if (step === 2 || step === 4) {
      checkpoints.push({ x: cursorX + 40, y: groundY, activated: false });
      shelters.push({ x: cursorX + 120, y: groundY - 64, width: 76, height: 64, built: false, woodCost: 1 });
    }
    if (step === 3) {
      const bridgeId = `bridge_${difficulty}_${step}`;
      switches.push({
        x: cursorX + 30,
        y: groundY - 18,
        width: 28,
        height: 18,
        targetId: bridgeId,
        active: false,
        timer: 0,
        duration: Math.max(4.0, 7.0 - difficulty * 0.25),
      });
      solids.push({
        id: bridgeId,
        x: cursorX + segWidth + 10,
        y: groundY - 10,
        width: gapWidth - 20,
        height: 18,
        type: 'temporary_bridge',
        collapsed: true,
      });
    }

    // Spawn enemies scaling with level difficulty
    if (step % 2 === 0 || difficulty >= 5) {
      const enemyTypes = ['arctic_wolf', 'polar_bear', 'frost_wisp'];
      const eType = enemyTypes[(step + difficulty) % enemyTypes.length];
      const eY = eType === 'frost_wisp' ? groundY - 85 : eType === 'polar_bear' ? groundY - 42 : groundY - 30;
      enemies.push({
        type: eType,
        x: cursorX + segWidth * 0.5,
        y: eY,
        patrolRange: Math.min(180, segWidth * 0.35),
      });
    }

    cursorX += segWidth;
  }

  // Final stretch (with Boss Arena on Levels 5 and 10)
  cursorX += 140;
  solids.push({ x: cursorX, y: groundY, width: levelWidth - cursorX, height: 260, type: 'ground' });
  crystals.push({ x: levelWidth - 260, y: groundY - 46, collected: false });

  if (difficulty === 5 || difficulty === 10) {
    enemies.push({
      type: 'frost_titan',
      x: levelWidth - 420,
      y: groundY - 64,
      patrolRange: 220,
    });
  }

  const goal = {
    x: levelWidth - 140,
    y: groundY - 92,
    width: 44,
    height: 92,
  };

  return {
    id: meta.id,
    name: meta.name,
    biome: meta.biome,
    objective: meta.objective,
    chill: meta.chill,
    width: levelWidth,
    spawn: { x: 100, y: groundY - 60 },
    solids,
    crystals,
    resources,
    rocks,
    hazards,
    checkpoints,
    shelters,
    switches,
    artifacts,
    enemies,
    goal,
  };
}

function buildLevel1(groundY, meta = LEVELS[0]) {
  const levelWidth = 3200;

  const solids = [
    { x: 0, y: groundY, width: 620, height: 260, type: 'ground' },
    { x: 760, y: groundY, width: 520, height: 260, type: 'ground' },
    { x: 920, y: groundY - 95, width: 150, height: 24, type: 'platform' },
    { x: 1120, y: groundY - 165, width: 160, height: 24, type: 'platform' },
    { x: 1460, y: groundY, width: 680, height: 260, type: 'ground' },
    { x: 1740, y: groundY - 75, width: 54, height: 75, type: 'wall' },
    { x: 1920, y: groundY - 115, width: 140, height: 24, type: 'platform', surface: 'ice' },
    // Gap 3: 2140 -> 2320 (180px) with moving ice platform
    {
      x: 2175,
      y: groundY - 75,
      baseX: 2175,
      baseY: groundY - 75,
      width: 110,
      height: 24,
      type: 'moving_platform',
      surface: 'ice',
      vx: 65,
      vy: 0,
      range: 65,
      dx: 0,
      dy: 0,
    },
    { x: 2320, y: groundY, width: 880, height: 260, type: 'ground', surface: 'ice' },
    { x: 2560, y: groundY - 105, width: 160, height: 24, type: 'platform' },
  ];

  const rocks = [
    { x: 480, y: groundY - 40, width: 40, height: 40, vx: 0, vy: 0, rotation: 0, onGround: false },
    { x: 1620, y: groundY - 40, width: 40, height: 40, vx: 0, vy: 0, rotation: 0, onGround: false },
  ];

  const hazards = [
    { x: 1650, y: groundY - 18, width: 44, height: 18, type: 'ice_spikes', damage: 15 },
    { x: 630, y: groundY + 35, width: 120, height: 40, type: 'freezing_water', damage: 18 },
    { x: 1020, y: groundY - 220, width: 18, height: 34, type: 'falling_icicle', damage: 20, state: 'hanging', vy: 0, warningTimer: 0.45, baseY: groundY - 220 },
  ];

  const enemies = [
    { type: 'arctic_wolf', x: 960, y: groundY - 30, patrolRange: 130 },
    { type: 'frost_wisp', x: 1840, y: groundY - 85, patrolRange: 140 },
    { type: 'polar_bear', x: 2620, y: groundY - 42, patrolRange: 150 },
  ];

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

  const resources = [
    { x: 390, y: groundY - 26, type: 'food', collected: false },
    { x: 840, y: groundY - 26, type: 'wood', collected: false },
    { x: 1180, y: groundY - 190, type: 'medkit', collected: false },
    { x: 1550, y: groundY - 26, type: 'food', collected: false },
    { x: 1970, y: groundY - 140, type: 'wood', collected: false },
    { x: 2450, y: groundY - 26, type: 'medkit', collected: false },
    { x: 2710, y: groundY - 26, type: 'food', collected: false },
  ];

  const checkpoints = [
    { x: 1500, y: groundY, activated: false },
    { x: 2360, y: groundY, activated: false },
  ];

  const shelters = [
    { x: 820, y: groundY - 64, width: 76, height: 64, built: false, woodCost: 1 },
    { x: 2480, y: groundY - 64, width: 76, height: 64, built: false, woodCost: 1 },
  ];

  const switches = [];

  const artifacts = [
    { x: 1180, y: groundY - 260, name: 'Ancient Frost Relic', collected: false },
  ];

  const goal = {
    x: 3020,
    y: groundY - 92,
    width: 44,
    height: 92,
  };

  return {
    id: meta.id,
    name: meta.name,
    biome: meta.biome,
    objective: meta.objective,
    chill: meta.chill,
    width: levelWidth,
    spawn: { x: 100, y: groundY - 60 },
    solids,
    crystals,
    resources,
    rocks,
    hazards,
    checkpoints,
    shelters,
    switches,
    artifacts,
    enemies,
    goal,
  };
}

class LevelManager {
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

  hasNextLevel() {
    return this.currentIndex < LEVELS.length - 1;
  }

  nextLevel() {
    if (this.hasNextLevel()) {
      this.currentIndex += 1;
    }
    return this.currentLevel;
  }
}
