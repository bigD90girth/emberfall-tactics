// maps.js — eleven campaign maps in three acts: village, terraced fields, summit shrine.
// Terrain letters: . grass  p path  f forest  h house  c crops  s stone  r rock
//                  w water  b bridge  g gate   t shrine  o oil-soaked ground
// Height rows are digits 0-3: higher ground hits harder, sees farther, burns last.

export const MAP_W = 12;
export const MAP_H = 9;

export const TERRAIN = {
  '.': { name: 'Grass', cost: 1, cover: 0, flammable: true },
  p: { name: 'Village path', cost: 1, cover: 0, flammable: false },
  f: { name: 'Pine grove', cost: 2, cover: 25, flammable: true },
  h: { name: 'House', cost: 99, cover: 0, flammable: true, blocks: true },
  c: { name: 'Dry crops', cost: 1, cover: 10, flammable: true },
  s: { name: 'Stone terrace', cost: 1, cover: 0, flammable: false },
  r: { name: 'Rock', cost: 99, cover: 0, flammable: false, blocks: true },
  w: { name: 'Stream', cost: 99, cover: 0, flammable: false, blocks: true, douses: true },
  b: { name: 'Bridge', cost: 1, cover: 0, flammable: true },
  g: { name: 'Village gate', cost: 99, cover: 0, flammable: true, blocks: true },
  t: { name: 'Shrine steps', cost: 1, cover: 15, flammable: false },
  o: { name: 'Oil-soaked earth', cost: 1, cover: 0, flammable: true, oily: true },
};

export const MAPS = [
  {
    name: '1 · First Smoke', act: 'Act I — The Village', objective: 'rout', wind: [1, 0],
    goal: 'Rout the raiders before the fire takes the village',
    terrain: [
      'ff..pp..ff..', 'f..hpp.h..f.', '..ccppcc..r.', '.cc.pppp.cc.', '..h.p..p.h..',
      '.ff.p..p.ff.', '..c.pppp.c..', 'f...pp..h.f.', 'ff..pp...ff.',
    ],
    heights: ['000000000000', '000000000000', '000011000000', '000011000000', '000011110000',
      '000011000000', '000011000000', '000000000000', '000000000000'],
    heroes: [[1, 4], [2, 3], [2, 5], [1, 6]],
    foes: [['raider', 9, 3], ['raider', 10, 5], ['bowman', 9, 2], ['wolf', 9, 6]],
    fires: [[5, 4], [8, 3]],
  },
  {
    name: '2 · Hold the Gate', act: 'Act I — The Village', objective: 'defend', rounds: 6, wind: [1, 0],
    goal: 'Defend the gate for 6 rounds — do not let it burn down',
    terrain: [
      'ff.ccppcc.ff', 'f.h.cppc.h.f', '..ccpppccc..', '.f..pp..f...', '..hhpgghh...',
      '.f..pp..f...', '..ccpppccc..', 'f.h.cppc.h.f', 'ff.ccppcc.ff',
    ],
    heights: ['000011000000', '000011000000', '000011000000', '000011000000', '000111100000',
      '000011000000', '000011000000', '000011000000', '000011000000'],
    heroes: [[4, 3], [4, 5], [4, 4], [3, 3]],
    foes: [['raider', 9, 2], ['raider', 10, 4], ['raider', 9, 6], ['bowman', 11, 3], ['wolf', 10, 7]],
    fires: [[8, 4], [9, 4]],
    reinforcements: [{ round: 3, foes: [['raider', 11, 1], ['wolf', 11, 7]] }],
  },
  {
    name: '3 · Escort the Miller', act: 'Act I — The Village', objective: 'escort', wind: [0, 1],
    goal: 'Escort the miller to the east bridge, alive',
    terrain: [
      'fff..pp..www', 'f.h..pp.hbw.', '..cc.pp.ccbw', '.cc..pp..cbw', '..h.pppp..bw',
      '.ff.pp.h..bw', '..c.pp.cc.bw', 'f...pp..h.w.', 'fff..pp..www',
    ],
    heights: ['000000000000', '000000000000', '000011000000', '000011000000', '000011000000',
      '000011000000', '000011000000', '000000000000', '000000000000'],
    heroes: [[1, 3], [1, 5], [3, 4], [0, 4]],
    foes: [['raider', 7, 2], ['raider', 8, 6], ['bowman', 9, 1], ['wolf', 7, 7], ['raider', 9, 4]],
    fires: [[4, 3], [3, 5]],
    escort: { from: [1, 4], to: [10, 4] },
  },
  {
    name: '4 · Rooftop Ambush', act: 'Act I — The Village', objective: 'rout', wind: [1, 1],
    goal: 'Clear the rooftops — height is range, range is life',
    terrain: [
      '.hh..pp..hh.', '.hh.fppf.hh.', '..f..pp..f..', 'cc...pp...cc', 'cc.h.pppp.hc',
      '..f..pp..f..', '.hh.fppf.hh.', '.hh..pp..hh.', 'ff...pp...ff',
    ],
    heights: ['111000000111', '111000000111', '000011000000', '000011000000', '000011110000',
      '000011000000', '111000000111', '111000000111', '000000000000'],
    heroes: [[4, 4], [5, 3], [5, 5], [4, 6]],
    foes: [['bowman', 2, 1], ['bowman', 9, 1], ['raider', 9, 4], ['raider', 2, 7], ['cultist', 9, 7]],
    fires: [[8, 4]],
  },
  {
    name: '5 · Terraced Fields', act: 'Act II — The Terraces', objective: 'rout', wind: [1, 0],
    goal: 'Fight up the terraces; knock them down, burn them out',
    terrain: [
      'cccssscccsss', 'cccssscccsss', 'ffssscccsssr', 'cccsssffsssc', 'cccssscccsss',
      'cccssscccsss', 'ffssscccsssr', 'cccssscccsss', 'cccssscccsss',
    ],
    heights: ['000111222333', '000111222333', '000111222333', '000111222333', '000111222333',
      '000111222333', '000111222333', '000111222333', '000111222333'],
    heroes: [[1, 3], [1, 5], [0, 4], [2, 4]],
    foes: [['raider', 7, 2], ['bowman', 10, 4], ['raider', 7, 6], ['brute', 9, 4], ['cultist', 10, 1]],
    fires: [[6, 4], [2, 3]],
  },
  {
    name: '6 · The Burning Bridge', act: 'Act II — The Terraces', objective: 'seize', wind: [0, -1],
    goal: 'Cross the bridge and seize the far shrine',
    terrain: [
      'fff..www..ff', 'f.c..www.c.f', '..c..wbw..c.', '.cc..wbw.cc.', '..h..bbb..t.',
      '.cc..wbw.cc.', '..c..wbw..c.', 'f.c..www.c.f', 'fff..www..ff',
    ],
    heights: ['000000000111', '000000000111', '000000000111', '000000000111', '000000000222',
      '000000000111', '000000000111', '000000000111', '000000000111'],
    heroes: [[1, 3], [1, 5], [3, 4], [0, 4]],
    foes: [['raider', 8, 3], ['raider', 8, 5], ['bowman', 10, 2], ['cultist', 9, 6], ['brute', 8, 4]],
    fires: [[5, 4]],
  },
  {
    name: '7 · Oil and Ash', act: 'Act II — The Terraces', objective: 'defend', rounds: 6, wind: [-1, 0],
    goal: 'Hold the storehouse gate 6 rounds — mind the oil',
    terrain: [
      'cc.ooppoo.cc', 'f..ooppoo..f', '..ccppppcc..', '.o..p..p..o.', '..hhpgghh...',
      '.o..p..p..o.', '..ccppppcc..', 'f..ooppoo..f', 'cc.ooppoo.cc',
    ],
    heights: ['000011000000', '000011000000', '000011000000', '000011000000', '000111100000',
      '000011000000', '000011000000', '000011000000', '000011000000'],
    heroes: [[4, 3], [4, 5], [4, 4], [3, 3]],
    foes: [['cultist', 10, 2], ['raider', 10, 4], ['raider', 9, 6], ['wolf', 11, 5], ['bowman', 11, 2]],
    fires: [[8, 1]],
    reinforcements: [{ round: 3, foes: [['brute', 11, 4], ['raider', 11, 7]] }],
  },
  {
    name: '8 · Shrine Steps', act: 'Act III — The Summit', objective: 'seize', wind: [1, 0],
    goal: 'Climb the shrine steps and seize the summit shrine',
    terrain: [
      'rrffssssffrr', 'r.ffssssff.r', '..fssssssf..', '.f.ssttss.f.', '..sstttts s.'.replace(' ', 's'),
      '.f.ssttss.f.', '..fssssssf..', 'r.ffssssff.r', 'rrffssssffrr',
    ],
    heights: ['000111222110', '000111222110', '000111222110', '000112332110', '000123333210',
      '000112332110', '000111222110', '000111222110', '000111222110'],
    heroes: [[1, 3], [1, 5], [0, 4], [2, 4]],
    foes: [['raider', 7, 2], ['raider', 7, 6], ['bowman', 9, 1], ['cultist', 9, 7], ['brute', 8, 4]],
    fires: [[3, 1], [3, 7]],
  },
  {
    name: '9 · The Wind Turns', act: 'Act III — The Summit', objective: 'rout', wind: [-1, 1],
    goal: 'The wind has turned — the fire now hunts you',
    terrain: [
      'ffcc.sss.ccf', 'f.cc.sss.cc.', '..cc.sss.cc.', '.f..ssss..f.', 'cc..s..s..cc',
      '.f..ssss..f.', '..cc.sss.cc.', 'f.cc.sss.cc.', 'ffcc.sss.ccf',
    ],
    heights: ['000011110000', '000011110000', '000011110000', '000011110000', '000011110000',
      '000011110000', '000011110000', '000011110000', '000011110000'],
    heroes: [[9, 3], [9, 5], [10, 4], [8, 4]],
    foes: [['cultist', 2, 2], ['raider', 3, 4], ['raider', 2, 6], ['bowman', 1, 4], ['wolf', 4, 1], ['wolf', 4, 7]],
    fires: [[6, 4], [5, 4]],
  },
  {
    name: '10 · Emberfall Summit', act: 'Act III — The Summit', objective: 'rout', wind: [1, 0],
    goal: 'Defeat Captain Vess on the burning summit',
    terrain: [
      'rrffssssffrr', 'r..fsssst..r', '..fsssttssf.', '.f.ssttttsf.', '..sstttttss.',
      '.f.ssttttsf.', '..fsssttssf.', 'r..fsssst..r', 'rrffssssffrr',
    ],
    heights: ['000111222110', '000111222210', '000111233210', '000112333210', '000123333210',
      '000112333210', '000111233210', '000111222210', '000111222110'],
    heroes: [[1, 3], [1, 5], [0, 4], [2, 4]],
    foes: [['captain', 9, 4], ['brute', 8, 2], ['cultist', 10, 6], ['bowman', 10, 1], ['raider', 7, 6], ['raider', 7, 2]],
    fires: [[3, 4], [1, 3], [1, 5]],
  },
  {
    name: '11 · Ashes of the Summit', act: 'Act III — The Summit', objective: 'rout', wind: [1, 0],
    goal: 'The Emberlord rises from the ashes — put the fire out for good',
    terrain: [
      'ffcc.sst.ccf', 'f.cc.osst.c.', '..cc.ssttcc.', '.f..sstts.f.', 'cc.o.ttt.o.c',
      '.f..sstts.f.', '..cc.ssttcc.', 'f.cc.osst.c.', 'ffcc.sst.ccf',
    ],
    heights: ['000011222100', '000011222100', '000011233210', '000011233210', '000112333210',
      '000011233210', '000011233210', '000011222100', '000011222100'],
    heroes: [[1, 3], [1, 5], [0, 4], [2, 4]],
    foes: [['emberlord', 9, 4], ['raider', 8, 2], ['cultist', 10, 6],
      ['wolf', 7, 7], ['raider', 7, 1]],
    fires: [[4, 1], [4, 7], [3, 4]],
  },
];
