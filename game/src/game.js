// game.js — one job: the rules. Turn-based movement, the tactical encounter,
// gear gating, the one quest per seed, the rockslide on the way back, and
// death ending the run with its outcome. It knows nothing about the canvas.
import { MAP_W, MAP_H, REGIONS, QUESTS, GEAR, BEASTS, TILES } from './config.js';
import { generateWorld, regionAt, tileBlocked, isSolidTile, applyRockslide } from './world.js';
import { makeRng, roll } from './random.js';

export const SCREENS = { TITLE: 'title', PLAY: 'play', DEAD: 'dead', WON: 'won' };

export function createGame(seed) {
  const world = generateWorld(seed);
  const rng = makeRng(seed ^ 0x9e3779b9);
  const game = {
    seed,
    world,
    rng,
    screen: SCREENS.TITLE,
    player: { x: world.camp.x, y: world.camp.y, hp: 20, maxHp: 20, stones: 0, turns: 0 },
    gear: new Set(),
    questDone: false,
    questDoneTurn: -1,
    clueKnown: null,
    clueTrue: null,
    visited: new Set([0]),
    log: [
      `Seed ${seed} — the mountain calls.`,
      `Quest: ${world.quest.verb} — ${world.quest.target}.`,
      'Find the gold-carved tablet. It tells the truth; scratched ones lie.',
    ],
    encounter: null, // { enemy, tile } while a tactical choice is open
    outcome: null, // { result, cause, turns, regions, quest } at run end
    flashes: [], // transient map highlights, e.g. changed tiles after the slide
  };
  return game;
}

function say(game, text) {
  game.log.push(text);
  if (game.log.length > 40) game.log.splice(0, game.log.length - 40);
}

function enemyAt(game, x, y) {
  return game.world.enemies.find((e) => e.hp > 0 && e.x === x && e.y === y) || null;
}

function gearSpotAt(game, x, y) {
  return game.world.gearSpots.find((g) => !g.taken && g.x === x && g.y === y) || null;
}

function stoneAt(game, x, y) {
  return game.world.stones.find((s) => !s.taken && s.x === x && s.y === y) || null;
}

function freeStep(game, fromX, fromY, dx, dy) {
  const nx = fromX + dx;
  const ny = fromY + dy;
  if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H) return null;
  if (isSolidTile(game.world, nx, ny)) return null;
  if (enemyAt(game, nx, ny)) return null;
  const blocked = tileBlocked(game.world, nx, ny, game.gear);
  if (blocked) return null;
  return { x: nx, y: ny };
}

// Enemies shamble one tile toward the player when close, and bite when adjacent.
function enemiesAct(game) {
  for (const e of game.world.enemies) {
    if (e.hp <= 0) continue;
    const d = Math.abs(e.x - game.player.x) + Math.abs(e.y - game.player.y);
    if (d === 1) {
      const dmg = roll(game.rng, e.dmg[0], e.dmg[1]);
      game.player.hp -= dmg;
      say(game, `${e.name} hits you for ${dmg} HP.`);
      if (game.player.hp <= 0) return die(game, `${e.name} (${e.glyph})`);
      continue;
    }
    if (d <= 5) {
      const dx = Math.sign(game.player.x - e.x);
      const dy = Math.sign(game.player.y - e.y);
      const step = game.rng() < 0.5 ? { x: dx, y: 0 } : { x: 0, y: dy };
      const to = freeStep(game, e.x, e.y, step.x, step.y);
      if (to && !(to.x === game.player.x && to.y === game.player.y)) {
        e.x = to.x;
        e.y = to.y;
      }
    }
  }
  return null;
}

function die(game, cause) {
  game.player.hp = 0;
  game.screen = SCREENS.DEAD;
  game.outcome = {
    result: 'THE RUN ENDS — YOU DIED',
    cause,
    turns: game.player.turns,
    regions: game.visited.size,
    quest: game.questDone ? 'Quest done, but the mountain kept you.' : `Quest unfinished: ${game.world.quest.verb}.`,
    gear: [...game.gear].map((id) => GEAR[id].name),
  };
  say(game, `You died — ${cause}. The mountain keeps its silence.`);
  return game.outcome;
}

function win(game) {
  game.screen = SCREENS.WON;
  game.outcome = {
    result: 'THE RUN ENDS — YOU MADE IT HOME',
    cause: game.world.quest.done,
    turns: game.player.turns,
    regions: game.visited.size,
    quest: `Quest complete: ${game.world.quest.verb} — ${game.world.quest.target}.`,
    gear: [...game.gear].map((id) => GEAR[id].name),
  };
  say(game, 'You made it home. The mountain lets you go.');
  return game.outcome;
}

// Stepping onto a tile: pickups, tablets, the shrine, the way home.
function arrive(game, x, y) {
  const world = game.world;
  game.visited.add(regionAt(x, y));

  const gearSpot = gearSpotAt(game, x, y);
  if (gearSpot) {
    gearSpot.taken = true;
    game.gear.add(gearSpot.gear);
    const g = GEAR[gearSpot.gear];
    say(game, `Found ${g.name} (${g.glyph}) — ${g.desc}`);
  }
  const stone = stoneAt(game, x, y);
  if (stone) {
    stone.taken = true;
    game.player.stones = Math.min(5, game.player.stones + 1);
    say(game, `Picked up a Batu Kali (river stone). Stones: ${game.player.stones}.`);
  }
  if (x === world.clue.x && y === world.clue.y) {
    game.clueKnown = world.clue.text;
    game.clueTrue = true;
    say(game, world.clue.text);
  }
  for (const d of world.decoys) {
    if (x === d.x && y === d.y) {
      game.clueKnown = d.text;
      game.clueTrue = false;
      say(game, d.text);
    }
  }
  // The shrine: the quest's end, or the beast's guard.
  if (x === world.target.x && y === world.target.y && !game.questDone) {
    if (world.quest.id === 'beast') {
      const buto = world.enemies.find((e) => e.kind === 'buto' && e.hp > 0);
      if (buto) {
        say(game, 'The Buto Ijo bars the shrine — drive it out first. (Bump it to fight.)');
        return;
      }
    }
    game.questDone = true;
    game.questDoneTurn = game.player.turns;
    say(game, world.quest.done);
    const changes = applyRockslide(world);
    for (const c of changes) say(game, c);
    say(game, 'THE PASS HAS CHANGED. Find a new way home to Semeru (region 1).');
    game.flashes = changes;
  }
  // Home: the camp at Semeru, only after the quest is done.
  if (game.questDone && x === world.camp.x && y === world.camp.y) {
    win(game);
  }
}

// One turn: try to step (dx, dy). Bumping a beast opens the tactical choice.
export function step(game, dx, dy) {
  if (game.screen !== SCREENS.PLAY || game.encounter) return false;
  const nx = game.player.x + dx;
  const ny = game.player.y + dy;
  const foe = enemyAt(game, nx, ny);
  if (foe) {
    game.encounter = { enemy: foe, fromX: game.player.x, fromY: game.player.y };
    say(game, `${foe.name} (${foe.glyph}) blocks the narrow pass! Choose: fight, lure, or retreat.`);
    return true;
  }
  const blocked = tileBlocked(game.world, nx, ny, game.gear);
  if (blocked === null) return false; // solid: silent bump
  if (blocked) {
    say(game, blocked);
    return false;
  }
  game.player.x = nx;
  game.player.y = ny;
  game.player.turns++;
  arrive(game, nx, ny);
  if (game.screen !== SCREENS.PLAY) return true;
  enemiesAct(game);
  return true;
}

export function waitTurn(game) {
  if (game.screen !== SCREENS.PLAY || game.encounter) return false;
  game.player.turns++;
  say(game, 'You wait, listening to the mountain.');
  enemiesAct(game);
  return true;
}

// The encounter's three choices. Each trades something different:
// 1 FIGHT costs HP, 2 LURE costs a stone, 3 RETREAT costs turns.
export function chooseEncounter(game, choice) {
  const enc = game.encounter;
  if (!enc) return false;
  const foe = enc.enemy;
  if (choice === 1) {
    // Fight: your keris strike, then the beast answers if it lives.
    const dmg = roll(game.rng, 2, 4);
    foe.hp -= dmg;
    game.player.turns++;
    say(game, `You strike ${foe.name} for ${dmg} damage. (${Math.max(0, foe.hp)}/${foe.maxHp} HP left)`);
    if (foe.hp <= 0) {
      say(game, `${foe.name} falls. The pass is quiet again.`);
      game.encounter = null;
      return true;
    }
    const back = roll(game.rng, foe.dmg[0], foe.dmg[1]);
    game.player.hp -= back;
    say(game, `${foe.name} answers for ${back} HP. (You: ${Math.max(0, game.player.hp)}/${game.player.maxHp})`);
    game.encounter = null;
    if (game.player.hp <= 0) die(game, `${foe.name} (${foe.glyph})`);
    return true;
  }
  if (choice === 2) {
    // Lure: throw a stone; the beast chases the sound away from the pass.
    if (game.player.stones <= 0) {
      say(game, 'No stones to throw! (Pick up Batu Kali — small o — first.)');
      return false;
    }
    game.player.stones--;
    game.player.turns++;
    let moved = 0;
    for (let tries = 0; tries < 40 && moved < 3; tries++) {
      const dx = roll(game.rng, -1, 1);
      const dy = roll(game.rng, -1, 1);
      const to = freeStep(game, foe.x, foe.y, dx, dy);
      if (to) {
        foe.x = to.x;
        foe.y = to.y;
        moved++;
      }
    }
    say(game, `You throw a stone — ${foe.name} chases the sound away. (Stones left: ${game.player.stones})`);
    game.encounter = null;
    return true;
  }
  if (choice === 3) {
    // Retreat: step back and take the long way. Safe, but it costs time.
    game.player.turns += 2;
    say(game, 'You slip back and take the long way around. (+2 turns, no blood.)');
    game.encounter = null;
    return true;
  }
  return false;
}

export function startRun(game) {
  if (game.screen === SCREENS.TITLE) {
    game.screen = SCREENS.PLAY;
    say(game, 'You shoulder your pack and step onto the trail. (Arrows / WASD to move.)');
    return true;
  }
  return false;
}

export function newRun(game, seed) {
  const fresh = createGame(seed);
  fresh.screen = SCREENS.PLAY;
  return fresh;
}

// Restart in place (the renderer keeps one game object): swap every field
// of a fresh run onto this one, so Enter on the end screen really restarts.
export function restartInPlace(game, seed) {
  const fresh = newRun(game, seed);
  for (const key of Object.keys(fresh)) game[key] = fresh[key];
  say(game, `A new seed (${seed}) — the mountain calls again.`);
  return true;
}

// Key handling: returns true when the screen should be redrawn.
export function handleKey(game, key) {
  if (game.screen === SCREENS.TITLE) {
    if (key === 'Enter' || key === ' ') return startRun(game);
    return false;
  }
  if (game.screen === SCREENS.DEAD || game.screen === SCREENS.WON) {
    if (key === 'Enter' || key === 'n' || key === 'N') return restartInPlace(game, game.seed + 1);
    return false;
  }
  if (game.encounter) {
    if (key === '1') return chooseEncounter(game, 1);
    if (key === '2') return chooseEncounter(game, 2);
    if (key === '3') return chooseEncounter(game, 3);
    if (key === 'Escape') {
      game.encounter = null;
      return true;
    }
    return false;
  }
  const dirs = [
    [['ArrowUp', 'w', 'W', 'k', 'K'], 0, -1],
    [['ArrowDown', 's', 'S', 'j', 'J'], 0, 1],
    [['ArrowLeft', 'a', 'A', 'h', 'H'], -1, 0],
    [['ArrowRight', 'd', 'D', 'l', 'L'], 1, 0],
  ];
  for (const [keys, dx, dy] of dirs) {
    if (keys.includes(key)) return step(game, dx, dy);
  }
  if (key === '.' || key === ' ') return waitTurn(game);
  return false;
}

// Small helpers the renderer and the screenshot script use.
export function regionName(game, x, y) {
  const i = regionAt(x, y);
  return i < 0 ? '—' : `${REGIONS[i].name} (${i + 1}/9)`;
}

export function gearList(game) {
  return [...game.gear].map((id) => `${GEAR[id].glyph} ${GEAR[id].name}`);
}

export function questStatus(game) {
  const q = game.world.quest;
  if (!game.questDone) return `${q.verb} — ${q.target}`;
  return `DONE: ${q.verb} — return to Semeru camp (region 1)`;
}
