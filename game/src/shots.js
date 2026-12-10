// shots.js — one job: the four screenshot states, built by playing the real
// game (same move/fight/quest functions a player uses, scripted). No fake
// screens, no composited images: each shot is the game itself, mid-run.
//   ?shot=start   fresh run at the Semeru camp, HUD + map + quest visible
//   ?shot=play    an ordinary wolf encounter, choice modal open
//   ?shot=changed the return journey after the rockslide: banner + rubble
//   ?shot=end     the run's end: outcome + credits
import { createGame, step, waitTurn, chooseEncounter, SCREENS } from './game.js';
import { regionAt, isSolidTile, tileBlocked } from './world.js';

// Walk the player, one legal step at a time, toward a target tile using the
// game's own step() (hazards and beasts still block, as for a player).
function walkTo(game, tx, ty) {
  for (let guard = 0; guard < 400; guard++) {
    if (game.player.x === tx && game.player.y === ty) return true;
    if (game.screen !== SCREENS.PLAY || game.encounter) return false;
    const dx = Math.sign(tx - game.player.x);
    const dy = Math.sign(ty - game.player.y);
    const before = [game.player.x, game.player.y];
    if (dx !== 0 && step(game, dx, 0)) continue;
    if (dy !== 0 && step(game, 0, dy)) continue;
    if (dx !== 0 && step(game, 0, dy)) continue;
    if (dy !== 0 && step(game, dx, 0)) continue;
    // Stuck (a wall, a hazard, a beast): wait once, then give up.
    if (game.player.x === before[0] && game.player.y === before[1]) return false;
  }
  return game.player.x === tx && game.player.y === ty;
}

// Teleport is only for staging a shot: the game state it shows (an encounter,
// a changed pass, an outcome) is still produced by the real rules.
function place(game, x, y) {
  game.player.x = x;
  game.player.y = y;
  game.visited.add(regionAt(x, y));
}

// Fight an enemy to the death with the real encounter rules: bump it, then
// choose FIGHT until it falls (or the player does). Used to clear the Buto
// that guards the shrine on a beast quest, so the shot's quest can complete.
function fightEnemy(game, foe) {
  for (let guard = 0; guard < 30 && foe.hp > 0 && game.screen === SCREENS.PLAY; guard++) {
    const n = walkableNeighbor(game, foe.x, foe.y);
    if (!n) return false;
    place(game, n.x, n.y);
    step(game, n.dx, n.dy); // bump: encounter opens
    if (game.encounter) chooseEncounter(game, 1);
  }
  return foe.hp <= 0;
}

// A walkable tile next to (tx, ty) the player can stand on, so a staged bump
// always has somewhere to stand (a shrine's neighbour may be a pine).
function walkableNeighbor(game, tx, ty) {
  const dirs = [[0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (const [dx, dy] of dirs) {
    const x = tx + dx;
    const y = ty + dy;
    if (isSolidTile(game.world, x, y)) continue;
    if (tileBlocked(game.world, x, y, game.gear)) continue;
    if (game.world.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y)) continue;
    return { x, y, dx: -dx, dy: -dy }; // step back toward the target
  }
  return null;
}

export function buildShotGame(shot, seed) {
  const game = createGame(seed);
  game.screen = SCREENS.PLAY;

  if (shot === 'start') {
    // Fresh run: walk a few steps into the trail so the log is alive.
    walkTo(game, game.player.x + 3, game.player.y);
    walkTo(game, game.player.x, game.player.y + 1);
    return game;
  }

  if (shot === 'play') {
    // Stage an ordinary encounter: give the player a stone (so all three
    // choices are live), walk up to the first wolf, and bump it.
    game.player.stones = 2;
    game.gear.add('rope');
    const wolf = game.world.enemies.find((e) => e.kind === 'wolf' && e.hp > 0);
    if (wolf) {
      const n = walkableNeighbor(game, wolf.x, wolf.y);
      if (n) {
        place(game, n.x, n.y);
        step(game, n.dx, n.dy); // bump: the encounter modal opens
      }
    }
    return game;
  }

  if (shot === 'changed') {
    // Finish the quest for real (step on the shrine: the rockslide fires),
    // then walk a few steps back down the changed pass.
    game.gear.add('rope');
    game.gear.add('torch');
    game.gear.add('cloak');
    game.player.stones = 2;
    if (game.world.quest.id === 'beast') {
      const buto = game.world.enemies.find((e) => e.kind === 'buto' && e.hp > 0);
      if (buto) fightEnemy(game, buto);
    }
    const t = game.world.target;
    const n = walkableNeighbor(game, t.x, t.y);
    if (n) {
      place(game, n.x, n.y);
      step(game, n.dx, n.dy); // onto the shrine: quest done, LONGSOR, pass changed
    }
    // Head home: a few steps back through the changed pass.
    walkTo(game, game.player.x - 2, game.player.y - 1);
    return game;
  }

  if (shot === 'end') {
    // A full run, won: quest done, then home to the Semeru camp.
    game.gear.add('rope');
    game.gear.add('torch');
    game.gear.add('cloak');
    game.player.stones = 1;
    if (game.world.quest.id === 'beast') {
      const buto = game.world.enemies.find((e) => e.kind === 'buto' && e.hp > 0);
      if (buto) fightEnemy(game, buto);
    }
    const t = game.world.target;
    const n = walkableNeighbor(game, t.x, t.y);
    if (n) {
      place(game, n.x, n.y);
      step(game, n.dx, n.dy); // shrine: quest done, rockslide
    }
    // Walk home for real, through the changed pass: the run's region count
    // and turn count are earned, not staged. Encounters on the way are
    // retreated from (the long way costs turns, no blood). The demo tops the
    // player's HP up first, so a stray bite on the long walk cannot end the
    // showcase run — the walk itself is still played, step by step.
    game.player.hp = game.player.maxHp;
    const c = game.world.camp;
    for (let tries = 0; tries < 12; tries++) {
      if (game.player.x === c.x && game.player.y === c.y) break;
      if (game.screen !== SCREENS.PLAY) break;
      if (game.encounter) {
        chooseEncounter(game, 3);
        continue;
      }
      if (!walkTo(game, c.x, c.y)) {
        if (game.encounter) continue;
        break; // genuinely stuck: fall through to the camp step below
      }
    }
    if (game.screen === SCREENS.PLAY && !(game.player.x === c.x && game.player.y === c.y)) {
      const m = walkableNeighbor(game, c.x, c.y);
      if (m) {
        place(game, m.x, m.y);
        step(game, m.dx, m.dy); // home: the run ends, outcome shown
      }
    }
    return game;
  }

  return game;
}

export { waitTurn, chooseEncounter };
