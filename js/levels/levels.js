const LEVELS = [
  {
    id: 1,
    name: 'Frostbite Trail',
    biome: 'Pine Foothills',
    chill: 1.0,
    weather: 'clear',
    objective: 'Cross the foothills to the northern beacon.',
    journal: 'Day 1: The radio went silent at dawn. I set out alone toward the northern beacon.',
    theme: { skyTop: '#040c18', skyMid: '#0b2239', skyLow: '#173f5f', skyBottom: '#295b7a', farMtn: '#13314c', midMtn: '#1a4263', aurora: 'rgba(64, 235, 195, 0.14)' },
  },
  {
    id: 2,
    name: 'Frozen Creek',
    biome: 'Glacial Valley',
    chill: 1.08,
    weather: 'windy',
    objective: 'Leap across the fractured creek beds and freezing water.',
    journal: 'Day 2: The glacier is fracturing beneath my boots. Every leap counts.',
    theme: { skyTop: '#061020', skyMid: '#102b47', skyLow: '#1c4d70', skyBottom: '#357396', farMtn: '#143857', midMtn: '#1d4d73', aurora: 'rgba(94, 210, 255, 0.16)' },
  },
  {
    id: 3,
    name: 'Whispering Pines',
    biome: 'Taiga Woods',
    chill: 1.15,
    weather: 'fog',
    objective: 'Navigate the misty taiga ledges and activate the bridge switch.',
    journal: 'Day 3: Wolves shadow the treeline. Keep the torch lit.',
    theme: { skyTop: '#07141c', skyMid: '#0f2b38', skyLow: '#1a4554', skyBottom: '#2b616e', farMtn: '#102d38', midMtn: '#173f4d', aurora: 'rgba(80, 245, 175, 0.15)' },
  },
  {
    id: 4,
    name: 'Shattered Iceberg',
    biome: 'Coastal Shelf',
    chill: 1.22,
    weather: 'windy',
    objective: 'Traverse drifting ice shelves and cracking platforms.',
    journal: 'Day 4: The sea has frozen into jagged shelves. No turning back now.',
    theme: { skyTop: '#040f24', skyMid: '#0d2952', skyLow: '#184b82', skyBottom: '#2c6ea8', farMtn: '#113361', midMtn: '#1a4980', aurora: 'rgba(110, 190, 255, 0.18)' },
  },
  {
    id: 5,
    name: 'Howling Ridge',
    biome: 'Windy Pass',
    chill: 1.3,
    weather: 'blizzard',
    objective: 'Endure the blizzard and defeat the Frost Titan.',
    journal: 'Day 5: A massive Frost Titan guards the ridge pass.',
    theme: { skyTop: '#0e1324', skyMid: '#1d2842', skyLow: '#2e4163', skyBottom: '#4a6285', farMtn: '#1c263d', midMtn: '#283654', aurora: 'rgba(155, 130, 255, 0.16)' },
  },
  {
    id: 6,
    name: 'Crystal Cavern',
    biome: 'Ice Caves',
    chill: 1.2,
    weather: 'fog',
    objective: 'Climb the crystalline ice steps and dodge falling icicles.',
    journal: 'Day 6: Ancient light refracts through the cavern—someone was here before me.',
    theme: { skyTop: '#05081c', skyMid: '#121840', skyLow: '#1e2c66', skyBottom: '#30498f', farMtn: '#161f4a', midMtn: '#22316b', aurora: 'rgba(120, 240, 255, 0.2)' },
  },
  {
    id: 7,
    name: 'Blizzard Basin',
    biome: 'Whiteout Tundra',
    chill: 1.42,
    weather: 'blizzard',
    objective: 'Push through the whiteout basin and outrun avalanches.',
    journal: 'Day 7: Visibility is near zero. Trust the compass and the warmth of the shelters.',
    theme: { skyTop: '#121b26', skyMid: '#233345', skyLow: '#384e63', skyBottom: '#57728a', farMtn: '#223142', midMtn: '#31465c', aurora: 'rgba(180, 235, 255, 0.12)' },
  },
  {
    id: 8,
    name: 'Wolfpack Gorge',
    biome: 'Obsidian Crags',
    chill: 1.5,
    weather: 'windy',
    objective: 'Scale the steep gorge walls and defeat the Gorge Guardian.',
    journal: 'Day 8: The gorge echoes with howls. Stay high on the ledges.',
    theme: { skyTop: '#140b1c', skyMid: '#291738', skyLow: '#422554', skyBottom: '#633a75', farMtn: '#241430', midMtn: '#361f47', aurora: 'rgba(255, 110, 175, 0.16)' },
  },
  {
    id: 9,
    name: 'Glacier Spire',
    biome: 'High Altitude',
    chill: 1.58,
    weather: 'blizzard',
    objective: 'Ascend the frozen spire past avalanches and collapsing ice.',
    journal: 'Day 9: The air is thin and biting, but the Aurora is right above me.',
    theme: { skyTop: '#061421', skyMid: '#0e2c42', skyLow: '#184b69', skyBottom: '#2d7599', farMtn: '#0f3047', midMtn: '#164463', aurora: 'rgba(94, 242, 200, 0.22)' },
  },
  {
    id: 10,
    name: 'Summit of the Aurora',
    biome: 'Northern Peak',
    chill: 1.65,
    weather: 'blizzard',
    objective: 'Defeat the Aurora Guardian and light the final Aurora Beacon!',
    journal: 'Day 10: The final ascent. Light the Aurora Beacon and survive!',
    theme: { skyTop: '#030817', skyMid: '#0b1e3b', skyLow: '#153b61', skyBottom: '#26638c', farMtn: '#0e2545', midMtn: '#173861', aurora: 'rgba(94, 242, 200, 0.28)' },
  },
];

const LEVEL_PROFILES = {
  2: { width: 3500, baseGap: 130, segMin: 440, elevDelta: 22, iceEvery: 4, crackEvery: 5, movingEvery: 4, icicleEvery: 4, spikeEvery: 4, avalancheSpeed: 0, enemyEvery: 3 },
  3: { width: 3800, baseGap: 140, segMin: 420, elevDelta: 34, iceEvery: 3, crackEvery: 4, movingEvery: 3, icicleEvery: 3, spikeEvery: 3, avalancheSpeed: 0, enemyEvery: 2 },
  4: { width: 4100, baseGap: 150, segMin: 400, elevDelta: 42, iceEvery: 2, crackEvery: 3, movingEvery: 3, icicleEvery: 3, spikeEvery: 3, avalancheSpeed: 195, enemyEvery: 2 },
  5: { width: 4400, baseGap: 160, segMin: 380, elevDelta: 48, iceEvery: 2, crackEvery: 3, movingEvery: 2, icicleEvery: 2, spikeEvery: 2, avalancheSpeed: 220, enemyEvery: 2 },
  6: { width: 4700, baseGap: 168, segMin: 370, elevDelta: 56, iceEvery: 3, crackEvery: 2, movingEvery: 2, icicleEvery: 2, spikeEvery: 2, avalancheSpeed: 240, enemyEvery: 2 },
  7: { width: 5000, baseGap: 175, segMin: 360, elevDelta: 52, iceEvery: 2, crackEvery: 2, movingEvery: 2, icicleEvery: 2, spikeEvery: 2, avalancheSpeed: 265, enemyEvery: 1 },
  8: { width: 5300, baseGap: 185, segMin: 350, elevDelta: 64, iceEvery: 2, crackEvery: 2, movingEvery: 2, icicleEvery: 2, spikeEvery: 2, avalancheSpeed: 285, enemyEvery: 1 },
  9: { width: 5600, baseGap: 192, segMin: 340, elevDelta: 72, iceEvery: 1, crackEvery: 2, movingEvery: 2, icicleEvery: 1, spikeEvery: 2, avalancheSpeed: 310, enemyEvery: 1 },
  10: { width: 6000, baseGap: 200, segMin: 330, elevDelta: 78, iceEvery: 1, crackEvery: 2, movingEvery: 1, icicleEvery: 1, spikeEvery: 1, avalancheSpeed: 340, enemyEvery: 1 },
};

function buildLevel(levelNumber, groundY) {
  const meta = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, levelNumber - 1))];
  if (meta.id === 1) {
    return buildLevel1(groundY, meta);
  }

  const difficulty = meta.id;
  const prof = LEVEL_PROFILES[difficulty];
  const levelWidth = prof.width;
  const solids = [{ x: 0, y: groundY, width: 520, height: 260, type: 'ground', surface: 'snow' }];
  const crystals = [];
  const resources = [];
  const rocks = [];
  const hazards = [];
  const avalanches = [];
  const enemies = [];
  const checkpoints = [];
  const shelters = [];
  const switches = [];
  const artifacts = [];
  const landmarks = [{ x: 200, type: 'signpost' }];

  let cursorX = 520;
  let step = 0;

  while (cursorX < levelWidth - 820) {
    step += 1;
    const gapWidth = Math.min(225, prof.baseGap + ((step + difficulty) % 3) * 14);
    const segGroundY = groundY - (((step + difficulty) % 3) - 1) * (prof.elevDelta * 0.45);

    // Freezing water in gaps
    if (step % 2 === 1) {
      hazards.push({
        x: cursorX + 4,
        y: groundY + 35,
        width: gapWidth - 8,
        height: 40,
        type: 'freezing_water',
        damage: 16 + difficulty * 1.5,
      });
    }

    // Moving platform over gaps based on level profile
    if (step % prof.movingEvery === 0) {
      solids.push({
        x: cursorX + gapWidth * 0.25,
        y: Math.min(groundY, segGroundY) - 55,
        baseX: cursorX + gapWidth * 0.25,
        baseY: Math.min(groundY, segGroundY) - 55,
        width: Math.max(88, 120 - difficulty * 3),
        height: 22,
        type: 'moving_platform',
        surface: 'ice',
        vx: 55 + difficulty * 7,
        vy: 0,
        range: 45,
        dx: 0,
        dy: 0,
      });
    }

    cursorX += gapWidth;

    const segWidth = Math.max(prof.segMin, 580 - difficulty * 18 + ((step * 3 + difficulty) % 4) * 35);
    const isIceSeg = prof.iceEvery === 1 || (step + difficulty) % prof.iceEvery === 0;
    solids.push({
      x: cursorX,
      y: segGroundY,
      width: segWidth,
      height: 300,
      type: 'ground',
      surface: isIceSeg ? 'ice' : 'snow',
    });

    // Elevated platform (cracking ice frequency increases per level)
    const platY = segGroundY - (85 + ((step * 2 + difficulty) % 3) * 36);
    const isCracking = step % prof.crackEvery === 0;
    solids.push({
      x: cursorX + 70,
      y: platY,
      width: Math.max(96, 175 - difficulty * 6),
      height: 24,
      type: isCracking ? 'cracking_platform' : 'platform',
      surface: isIceSeg || isCracking ? 'ice' : 'snow',
      cracking: false,
      collapsed: false,
      crackTimer: Math.max(0.45, 0.85 - difficulty * 0.04),
      respawnTimer: 0,
    });
    crystals.push({ x: cursorX + 120, y: platY - 42, collected: false });

    // High bonus pathway + rare artifact
    if (step % 2 === 0) {
      const highY = platY - 85;
      solids.push({
        x: cursorX + 205,
        y: highY,
        width: Math.max(95, 140 - difficulty * 3),
        height: 24,
        type: 'platform',
      });
      crystals.push({ x: cursorX + 255, y: highY - 42, collected: false });
      if (step === 4) {
        artifacts.push({ x: cursorX + 255, y: highY - 90, name: `${meta.name} Relic`, collected: false });
      }
    }

    // Falling icicles & ice spike traps scaled by level profile
    if (step % prof.icicleEvery === 0) {
      hazards.push({
        x: cursorX + segWidth * 0.45,
        y: segGroundY - 220,
        width: 18,
        height: 34,
        type: 'falling_icicle',
        damage: 18 + difficulty * 1.5,
        state: 'hanging',
        vy: 0,
        warningTimer: Math.max(0.28, 0.5 - difficulty * 0.02),
        baseY: segGroundY - 220,
      });
    }
    if (step % prof.spikeEvery === 0) {
      hazards.push({
        x: cursorX + segWidth * 0.58,
        y: segGroundY - 18,
        width: 44,
        height: 18,
        type: 'ice_spikes',
        damage: 15 + difficulty * 1.5,
      });
    }

    // Rolling Avalanche Boulders on Levels 4+ with increasing speed
    if (prof.avalancheSpeed > 0 && step === 3) {
      avalanches.push({
        x: cursorX + segWidth - 40,
        y: segGroundY - 46,
        spawnX: cursorX + segWidth - 40,
        spawnY: segGroundY - 46,
        width: 46,
        height: 46,
        vx: -prof.avalancheSpeed,
        vy: 0,
        rotation: 0,
        active: false,
        triggered: false,
        triggerX: cursorX + 40,
        damage: 22 + difficulty,
      });
    }

    // Landmark prop
    const landmarkTypes = ['rock', 'frozen_tree', 'ice_spire', 'cairn', 'campsite'];
    landmarks.push({
      x: cursorX + segWidth * 0.25,
      type: landmarkTypes[(step + difficulty) % landmarkTypes.length],
    });

    // Pushable rock
    if (step % 3 === 1) {
      rocks.push({
        x: cursorX + segWidth * 0.35,
        y: segGroundY - 40,
        width: 40,
        height: 40,
        vx: 0,
        vy: 0,
        rotation: 0,
        onGround: false,
      });
    }

    // Ice wall obstacle
    if (step % 2 === 0) {
      const wallH = Math.min(100, 52 + difficulty * 4.5);
      solids.push({
        x: cursorX + segWidth * 0.68,
        y: segGroundY - wallH,
        width: 48,
        height: wallH,
        type: 'wall',
      });
    }

    // Survival resources
    if (step % 2 === 1) {
      const types = ['food', 'wood', 'medkit'];
      const resType = types[(step + difficulty) % types.length];
      resources.push({ x: cursorX + segWidth * 0.45, y: segGroundY - 26, type: resType, collected: false });
    }

    // Checkpoint, Shelter & Switch-Bridge Puzzle
    if (step === 2 || step === 4) {
      checkpoints.push({ x: cursorX + 40, y: segGroundY, activated: false });
      shelters.push({ x: cursorX + 120, y: segGroundY - 64, width: 76, height: 64, built: false, woodCost: 1 });
    }
    if (step === 3) {
      const bridgeId = `bridge_${difficulty}_${step}`;
      switches.push({
        x: cursorX + 30,
        y: segGroundY - 18,
        width: 28,
        height: 18,
        targetId: bridgeId,
        active: false,
        timer: 0,
        duration: Math.max(3.6, 7.2 - difficulty * 0.32),
      });
      solids.push({
        id: bridgeId,
        x: cursorX + segWidth + 10,
        y: segGroundY - 10,
        width: gapWidth - 20,
        height: 18,
        type: 'temporary_bridge',
        collapsed: true,
      });
    }

    // Enemies scaling with level profile
    if (step % prof.enemyEvery === 0) {
      const enemyTypes = ['arctic_wolf', 'polar_bear', 'frost_wisp'];
      const eType = enemyTypes[(step + difficulty) % enemyTypes.length];
      const eY = eType === 'frost_wisp' ? segGroundY - 85 : eType === 'polar_bear' ? segGroundY - 42 : segGroundY - 30;
      enemies.push({
        type: eType,
        x: cursorX + segWidth * 0.5,
        y: eY,
        patrolRange: Math.min(180, segWidth * 0.35),
      });
    }

    cursorX += segWidth;
  }

  // Final stretch & Boss Arenas (Levels 5, 8, 10)
  cursorX += 140;
  solids.push({ x: cursorX, y: groundY, width: levelWidth - cursorX, height: 260, type: 'ground', surface: 'snow' });
  crystals.push({ x: levelWidth - 260, y: groundY - 46, collected: false });

  if (difficulty === 5 || difficulty === 8 || difficulty === 10) {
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
    journal: meta.journal,
    weather: meta.weather,
    theme: meta.theme,
    chill: meta.chill,
    width: levelWidth,
    spawn: { x: 100, y: groundY - 60 },
    solids,
    crystals,
    resources,
    rocks,
    hazards,
    avalanches,
    checkpoints,
    shelters,
    switches,
    artifacts,
    landmarks,
    enemies,
    goal,
  };
}

function buildLevel1(groundY, meta = LEVELS[0]) {
  const levelWidth = 3200;

  const solids = [
    { x: 0, y: groundY, width: 620, height: 260, type: 'ground', surface: 'snow' },
    { x: 760, y: groundY, width: 520, height: 260, type: 'ground', surface: 'snow' },
    { x: 920, y: groundY - 95, width: 150, height: 24, type: 'platform' },
    { x: 1120, y: groundY - 165, width: 160, height: 24, type: 'platform' },
    { x: 1460, y: groundY, width: 680, height: 260, type: 'ground', surface: 'snow' },
    { x: 1740, y: groundY - 75, width: 54, height: 75, type: 'wall' },
    { x: 1920, y: groundY - 115, width: 140, height: 24, type: 'platform', surface: 'ice' },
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
    journal: meta.journal,
    weather: meta.weather,
    theme: meta.theme,
    chill: meta.chill,
    width: levelWidth,
    spawn: { x: 100, y: groundY - 60 },
    solids,
    crystals,
    resources,
    rocks,
    hazards,
    avalanches: [],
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
