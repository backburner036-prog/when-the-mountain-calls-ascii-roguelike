// world.js — one job: build the seeded mountain pass (nine connected regions)
// and change it again on the way back (the rockslide). Pure data: it returns
// a world object; game.js decides what the player may do in it.
import { MAP_W, MAP_H, REGION_COLS, REGION_ROWS, REGION_W, REGION_H, REGIONS, QUESTS, GEAR, BEASTS, TILES } from './config.js';
import { makeRng, roll, pick, shuffle, chance } from './random.js';

// Region index (0-8) of a tile, or -1 outside the map.
export function regionAt(x, y) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return -1;
  const cx = Math.min(REGION_COLS - 1, Math.floor(x / REGION_W));
  const cy = Math.min(REGION_ROWS - 1, Math.floor(y / REGION_H));
  return cy * REGION_COLS + cx;
}

// Rectangle of map tiles a region owns.
export function regionRect(i) {
  const cx = i % REGION_COLS;
  const cy = Math.floor(i / REGION_COLS);
  return { x0: cx * REGION_W, y0: cy * REGION_H, x1: Math.min(MAP_W - 1, (cx + 1) * REGION_W - 1), y1: Math.min(MAP_H - 1, (cy + 1) * REGION_H - 1) };
}

function newTiles() {
  const tiles = [];
  for (let y = 0; y < MAP_H; y++) tiles.push(new Array(MAP_W).fill(TILES.wall));
  return tiles;
}

function carveRoom(tiles, x0, y0, x1, y1, glyph) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) tiles[y][x] = glyph;
  }
}

function carveHCorridor(tiles, x0, x1, y, glyph) {
  const a = Math.min(x0, x1);
  const b = Math.max(x0, x1);
  for (let x = a; x <= b; x++) {
    if (x >= 0 && x < MAP_W && y >= 0 && y < MAP_H) tiles[y][x] = glyph;
  }
}

function carveVCorridor(tiles, y0, y1, x, glyph) {
  const a = Math.min(y0, y1);
  const b = Math.max(y0, y1);
  for (let y = a; y <= b; y++) {
    if (x >= 0 && x < MAP_W && y >= 0 && y < MAP_H) tiles[y][x] = glyph;
  }
}

// A free floor tile inside a region, away from its border (for placements).
function freeSpotIn(rng, tiles, region, avoid) {
  const r = regionRect(region);
  for (let tries = 0; tries < 200; tries++) {
    const x = roll(rng, r.x0 + 2, r.x1 - 2);
    const y = roll(rng, r.y0 + 2, r.y1 - 2);
    if (tiles[y][x] !== TILES.floor && tiles[y][x] !== TILES.trail) continue;
    if (avoid.some((p) => Math.abs(p.x - x) + Math.abs(p.y - y) < 3)) continue;
    return { x, y };
  }
  return { x: Math.floor((r.x0 + r.x1) / 2), y: Math.floor((r.y0 + r.y1) / 2) };
}

export function generateWorld(seed) {
  const rng = makeRng(seed);
  const quest = pick(rng, [QUESTS.relic, QUESTS.curse, QUESTS.beast]);
  const tiles = newTiles();
  const rooms = [];

  // 1) One room per region, inset by 1-2 tiles so regions stay distinct.
  for (let i = 0; i < 9; i++) {
    const r = regionRect(i);
    const ix = roll(rng, 1, 2);
    const iy = roll(rng, 1, 2);
    const room = { x0: r.x0 + ix, y0: r.y0 + iy, x1: r.x1 - ix, y1: r.y1 - iy };
    carveRoom(tiles, room.x0, room.y0, room.x1, room.y1, TILES.floor);
    rooms.push(room);
  }

  // 2) Corridors join each region to its right and lower neighbour: the pass
  // is one connected graph, never nine sealed boxes.
  const centres = rooms.map((rm) => ({ x: Math.floor((rm.x0 + rm.x1) / 2), y: Math.floor((rm.y0 + rm.y1) / 2) }));
  const links = [];
  for (let i = 0; i < 9; i++) {
    const cx = i % REGION_COLS;
    const cy = Math.floor(i / REGION_COLS);
    if (cx < REGION_COLS - 1) links.push([i, i + 1, 'h']);
    if (cy < REGION_ROWS - 1) links.push([i, i + REGION_COLS, 'v']);
  }
  for (const [a, b, dir] of links) {
    const pa = centres[a];
    const pb = centres[b];
    if (dir === 'h') {
      carveHCorridor(tiles, pa.x, pb.x, pa.y, TILES.trail);
      carveVCorridor(tiles, pa.y, pb.y, pb.x, TILES.trail);
    } else {
      carveVCorridor(tiles, pa.y, pb.y, pa.x, TILES.trail);
      carveHCorridor(tiles, pa.x, pb.x, pb.y, TILES.trail);
    }
    // A door where the corridor crosses the region border.
    const mx = Math.floor((pa.x + pb.x) / 2);
    const my = Math.floor((pa.y + pb.y) / 2);
    if (dir === 'h') tiles[pa.y][Math.floor((rooms[a].x1 + rooms[b].x0) / 2)] = TILES.door;
    else tiles[Math.floor((rooms[a].y1 + rooms[b].y0) / 2)][pa.x] = TILES.door;
  }

  // 3) Dressing: pines, peaks and loose rock inside rooms (blocking, tactical).
  for (let i = 0; i < 9; i++) {
    const rm = rooms[i];
    const n = roll(rng, 4, 8);
    for (let k = 0; k < n; k++) {
      const x = roll(rng, rm.x0, rm.x1);
      const y = roll(rng, rm.y0, rm.y1);
      if (tiles[y][x] !== TILES.floor) continue;
      if (Math.abs(x - centres[i].x) + Math.abs(y - centres[i].y) < 2) continue;
      tiles[y][x] = chance(rng, 0.55) ? TILES.tree : chance(rng, 0.5) ? TILES.peak : TILES.rock;
    }
  }

  // 4) Hazards, each gated by one piece of gear.
  // Chasm: a horizontal crack across Slamet (region 5), one crossing tile.
  const r5 = rooms[4];
  const chasmY = Math.floor((r5.y0 + r5.y1) / 2);
  for (let x = r5.x0; x <= r5.x1; x++) tiles[chasmY][x] = '=';
  // No free crossing: every '=' tile needs the rope. The chasm gates Slamet.
  const chasm = { x: Math.floor((r5.x0 + r5.x1) / 2), y: chasmY };
  // Dark cave: a walled pocket in Rinjani (region 7) full of '~'.
  const r7 = rooms[6];
  const cave = { x0: r7.x0 + 2, y0: r7.y0 + 2, x1: r7.x1 - 2, y1: r7.y1 - 2 };
  carveRoom(tiles, cave.x0, cave.y0, cave.x1, cave.y1, '~');
  tiles[cave.y0][Math.floor((cave.x0 + cave.x1) / 2)] = TILES.floor; // cave mouth
  // Blizzard: a full-width band of '*' wind across Agung (region 8), so the
  // only way through the region is with the cloak (or around the mountain).
  const r8 = rooms[7];
  const bliz = { x0: r8.x0, y0: r8.y0 + 3, x1: r8.x1, y1: r8.y1 - 3 };
  carveRoom(tiles, bliz.x0, bliz.y0, bliz.x1, bliz.y1, '*');

  // 5) Placements. The player starts at the Semeru camp (region 1).
  const camp = { x: centres[0].x, y: centres[0].y };
  const placed = [camp];
  const targetSpot = freeSpotIn(rng, tiles, 8, placed);
  placed.push(targetSpot);
  tiles[targetSpot.y][targetSpot.x] = TILES.shrine;
  const target = { x: targetSpot.x, y: targetSpot.y, region: 8 };

  // The TRUE clue: a gold-carved tablet in Bromo (region 2) naming the target.
  const clueSpot = freeSpotIn(rng, tiles, 1, placed);
  placed.push(clueSpot);
  tiles[clueSpot.y][clueSpot.x] = TILES.tablet;
  const targetName = REGIONS[8].name;
  const clue = {
    x: clueSpot.x, y: clueSpot.y, region: 1, true: true,
    text: `TRUE CLUE — gold-carved: "The ${quest.target} waits at the shrine of ${targetName}, region 9 of 9. Trust only gold."`,
  };
  // Two decoy tablets: scratched, half-erased, and wrong.
  const decoyRegions = shuffle(rng, [3, 5]).slice(0, 2);
  const decoys = [];
  const wrongNames = shuffle(rng, [REGIONS[1].name, REGIONS[3].name, REGIONS[5].name]);
  decoyRegions.forEach((reg, k) => {
    const s = freeSpotIn(rng, tiles, reg, placed);
    placed.push(s);
    tiles[s.y][s.x] = TILES.tablet;
    decoys.push({
      x: s.x, y: s.y, region: reg, true: false,
      text: `SCRATCHED TABLET — half-erased: "The ${quest.target} lies under ${wrongNames[k]}... (the rest is worn away)"`,
    });
  });

  // Gear: rope before the chasm (Lawu, region 3), torch before the cave
  // (Kerinci, region 6), cloak before the blizzard (inside the cave mouth
  // approach, region 7 edge), stones scattered for throwing.
  const gearSpots = [];
  const gearPlan = [
    { gear: GEAR.rope, region: 2 },
    { gear: GEAR.torch, region: 5 },
    { gear: GEAR.cloak, region: 6 },
  ];
  for (const g of gearPlan) {
    const s = freeSpotIn(rng, tiles, g.region, placed);
    placed.push(s);
    gearSpots.push({ ...s, gear: g.gear.id });
  }
  const stones = [];
  for (let k = 0; k < 5; k++) {
    const s = freeSpotIn(rng, tiles, roll(rng, 0, 8), placed);
    placed.push(s);
    stones.push({ ...s, gear: 'stone' });
  }

  // 6) Beasts: wolves and snakes roam the low regions, a boar guards the high
  // trail, and the Buto Ijo waits at the summit for a beast quest.
  const enemies = [];
  const beastPlan = [
    { kind: 'wolf', region: 1 }, { kind: 'wolf', region: 2 }, { kind: 'snake', region: 3 },
    { kind: 'wolf', region: 4 }, { kind: 'snake', region: 5 }, { kind: 'boar', region: 7 },
  ];
  for (const b of beastPlan) {
    const s = freeSpotIn(rng, tiles, b.region, placed);
    placed.push(s);
    const def = BEASTS[b.kind];
    enemies.push({ id: `e${enemies.length}`, kind: b.kind, x: s.x, y: s.y, hp: def.hp, maxHp: def.hp, name: def.name, glyph: def.glyph, dmg: def.dmg });
  }
  if (quest.id === 'beast') {
    const s = { x: target.x, y: target.y - 1 >= 0 ? target.y - 1 : target.y + 1 };
    if (tiles[s.y][s.x] === TILES.wall) s.y = target.y + 1;
    const def = BEASTS.buto;
    enemies.push({ id: 'buto', kind: 'buto', x: s.x, y: s.y, hp: def.hp, maxHp: def.hp, name: def.name, glyph: def.glyph, dmg: def.dmg, boss: true });
  } else {
    const s = freeSpotIn(rng, tiles, 8, placed);
    placed.push(s);
    const def = BEASTS.boar;
    enemies.push({ id: 'boar9', kind: 'boar', x: s.x, y: s.y, hp: def.hp, maxHp: def.hp, name: def.name, glyph: def.glyph, dmg: def.dmg });
  }

  return {
    seed, quest, tiles, rooms, centres, camp, target, clue, decoys, gearSpots,
    stones, enemies, chasm, cave, bliz,
    changed: false, // set by the rockslide, once, on the return journey
    changeLog: [],
  };
}

// Is a tile walkable for the player right now (gear gates the hazards)?
export function tileBlocked(world, x, y, gear) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return 'The pass ends here.';
  const t = world.tiles[y][x];
  if (t === TILES.wall || t === TILES.tree || t === TILES.peak || t === TILES.rock || t === TILES.rubble) return null; // solid: null means "cannot enter, no message"
  if (t === '=') return gear.has('rope') ? false : 'A chasm gapes here. You need Tali Pendaki (rope) to cross.';
  if (t === '~') {
    // Flood water after the rockslide is shallow: passable. Cave dark is not.
    // Flood tiles are tracked in world.flood (same glyph, different water).
    if (world.flood && world.flood.has(`${x},${y}`)) return false;
    return gear.has('torch') ? false : 'Pitch dark inside. You need Obor Damar (torch) to enter.';
  }
  if (t === '*') return gear.has('cloak') ? false : 'Blizzard white-out. You need Mantel Bulu (cloak) to push through.';
  return false;
}

export function isSolidTile(world, x, y) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return true;
  const t = world.tiles[y][x];
  return t === TILES.wall || t === TILES.tree || t === TILES.peak || t === TILES.rock || t === TILES.rubble;
}

// The rockslide: the pass CHANGES on the way back. The main corridor between
// Slamet and Kerinci (regions 5-6) collapses into rubble, a new side trail is
// cut along the south edge, and the river floods Lawu's low ground. The
// route home is never the route up.
export function applyRockslide(world) {
  if (world.changed) return [];
  const log = [];
  // 1) Collapse the east corridor out of Slamet: rubble across its mouth.
  const r5 = world.rooms[4];
  const r6 = world.rooms[5];
  const cy = world.centres[4].y;
  for (let x = r5.x1 - 1; x <= r6.x0 + 1; x++) {
    if (world.tiles[cy][x] === TILES.trail || world.tiles[cy][x] === TILES.door || world.tiles[cy][x] === TILES.floor) {
      world.tiles[cy][x] = TILES.rubble;
    }
  }
  log.push('LONGSOR! The east pass out of Slamet collapsed into rubble.');
  // 2) Cut a new side trail through the wall band just below both rooms,
  // with a vertical cut up into each room: the only way home now.
  const ny = Math.max(r5.y1, r6.y1) + 1;
  carveHCorridor(world.tiles, r5.x0 + 2, r6.x1 - 2, ny, TILES.trail);
  carveVCorridor(world.tiles, cy, ny, r5.x1 - 2, TILES.trail);
  carveVCorridor(world.tiles, cy, ny, r6.x0 + 2, TILES.trail);
  log.push('A fresh side trail opened along the south ridge — the only way home.');
  // 3) The river floods Lawu's low ground (region 3): shallow water now.
  const r3 = world.rooms[2];
  const fy = r3.y1 - 1;
  world.flood = new Set();
  for (let x = r3.x0 + 1; x <= r3.x1 - 1; x++) {
    if (world.tiles[fy][x] === TILES.floor) {
      world.tiles[fy][x] = TILES.flood;
      world.flood.add(`${x},${fy}`);
    }
  }
  log.push('The river burst its banks in Lawu — the low trail is flooded.');
  world.changed = true;
  world.changeLog = log;
  return log;
}
