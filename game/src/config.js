// config.js — one job: every named thing in the game (regions, quests, gear,
// beasts, hazards, colours). No logic here, only the tables the other files read.
// Nusantara flavour is data, not decoration: the mountains, the relic, the
// beast and the curse are all named from Indonesian mountain lore.

// Map size in tiles. The canvas draws one tile per cell of this grid.
export const MAP_W = 69;
export const MAP_H = 39;

// The pass is a 3x3 grid of regions; each region owns a rectangle of the map.
export const REGION_COLS = 3;
export const REGION_ROWS = 3;
export const REGION_W = Math.floor(MAP_W / REGION_COLS); // 23
export const REGION_H = Math.floor(MAP_H / REGION_ROWS); // 13

// Nine real Indonesian mountains, one per region, row-major (region 1 is the
// base camp at the foot of Semeru; region 9 is the summit approach).
export const REGIONS = [
  { name: 'Semeru', note: 'Base camp — the trailhead' },
  { name: 'Bromo', note: 'Ash fields, thin air' },
  { name: 'Lawu', note: 'Old stone terraces' },
  { name: 'Merapi', note: 'Warm rock, sulphur wind' },
  { name: 'Slamet', note: 'The chasm crossing' },
  { name: 'Kerinci', note: 'Cloud forest, leeches' },
  { name: 'Rinjani', note: 'The dark cave mouth' },
  { name: 'Agung', note: 'Blizzard pass' },
  { name: 'Tambora', note: 'The summit shrine' },
];

// Exactly one quest per seed. The quest text is the run's whole purpose.
export const QUESTS = {
  relic: {
    id: 'relic',
    verb: 'RECOVER THE RELIC',
    target: 'Keris Pusaka',
    desc: 'Recover the Keris Pusaka, the heirloom dagger lost on the summit trail.',
    done: 'The Keris Pusaka is yours. Bring it home down the pass.',
  },
  curse: {
    id: 'curse',
    verb: 'BREAK THE CURSE',
    target: 'Kutukan Gunung',
    desc: 'Break the Kutukan Gunung: smash the cursed altar stone on the high trail.',
    done: 'The curse is broken. The mountain lets you go — get home.',
  },
  beast: {
    id: 'beast',
    verb: 'DRIVE OUT THE BEAST',
    target: 'Buto Ijo',
    desc: 'Drive out the Buto Ijo, the green giant that blocks the summit pass.',
    done: 'The Buto Ijo is driven off. The pass is yours — head home.',
  },
};

// Gear found in the pass. Each one opens exactly one hazard; without it the
// hazard blocks you, so where you go depends on what you carry.
export const GEAR = {
  rope: {
    id: 'rope', glyph: 'R', name: 'Tali Pendaki',
    desc: 'Climbing rope — crosses the chasm at Slamet.',
    opens: 'chasm',
  },
  torch: {
    id: 'torch', glyph: 'T', name: 'Obor Damar',
    desc: 'Resin torch — lights the dark cave at Rinjani.',
    opens: 'dark',
  },
  cloak: {
    id: 'cloak', glyph: 'C', name: 'Mantel Bulu',
    desc: 'Feather cloak — survives the blizzard pass at Agung.',
    opens: 'blizzard',
  },
  stone: {
    id: 'stone', glyph: 'o', name: 'Batu Kali',
    desc: 'A smooth river stone — throw it to lure a beast away.',
    opens: 'lure',
  },
};

// Hazards: tile glyph, the gear that opens it, and the warning shown when blocked.
export const HAZARDS = {
  chasm: { glyph: '=', gear: 'rope', warn: 'A chasm gapes here. You need Tali Pendaki (rope) to cross.' },
  dark: { glyph: '~', gear: 'torch', warn: 'Pitch dark inside. You need Obor Damar (torch) to enter.' },
  blizzard: { glyph: '*', gear: 'cloak', warn: 'Blizzard white-out. You need Mantel Bulu (cloak) to push through.' },
};

// Beasts that roam the pass. hp = hits to kill, dmg = damage per hit taken.
export const BEASTS = {
  wolf: { glyph: 'w', name: 'Serigala Gunung', hp: 4, dmg: [1, 2], xp: 'a mountain wolf' },
  snake: { glyph: 's', name: 'Ular Tanah', hp: 3, dmg: [1, 3], xp: 'a ground snake' },
  boar: { glyph: 'b', name: 'Babi Hutan', hp: 6, dmg: [2, 3], xp: 'a wild boar' },
  buto: { glyph: 'B', name: 'Buto Ijo', hp: 12, dmg: [2, 4], xp: 'the green giant' },
};

// Tile glyphs of the pass itself.
export const TILES = {
  wall: '#', floor: '.', trail: ',', tree: 'T', peak: '^', rock: 'o',
  shrine: 'A', tablet: '?', door: '+', rubble: '%', flood: '~',
};

// Colours (canvas): one palette for the whole game, so the map reads at a glance.
export const COLORS = {
  bg: '#10141c', panel: '#171d29', panelEdge: '#2c3a52', text: '#d7dee9',
  dim: '#7d8aa0', bright: '#ffd866', good: '#7ee787', bad: '#ff7b72',
  warn: '#ffa657', player: '#ffd866', wall: '#4b5b74', floor: '#8b98ad',
  trail: '#6b7a90', tree: '#3fb950', peak: '#c9d1d9', water: '#58a6ff',
  shrine: '#f778ba', tablet: '#d2a8ff', gear: '#79c0ff', beast: '#ff7b72',
  hazard: '#ffa657', changed: '#ff9bce', quest: '#ffd866',
};

// Keyboard: arrows + WASD + vi keys move; . waits; i = gear list; n = new seed.
export const KEYS = {
  up: ['ArrowUp', 'w', 'W', 'k', 'K'],
  down: ['ArrowDown', 's', 'S', 'j', 'J'],
  left: ['ArrowLeft', 'a', 'A', 'h', 'H'],
  right: ['ArrowRight', 'd', 'D', 'l', 'L'],
  wait: ['.', ' '],
};
