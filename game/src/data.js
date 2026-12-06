// THE LAST LIGHT OF MERROW — the world: items, scenes, people, endings.
// One clear job: every fact the game can show, as plain data. The rules that
// use these facts live in engine.js; the painting lives in render.js.

// Items the player can carry. glyph is the name of the little drawing
// render.js paints for the item in the inventory strip.
export const ITEMS = {
  lantern: { name: "Wren's Lantern", glyph: 'lantern', blurb: 'Your own lamp. It has never gone out.' },
  notebook: { name: "Keeper's Notebook", glyph: 'notebook', blurb: 'Six beacons. Five scenes. One dawn.' },
  flint: { name: 'Flint', glyph: 'flint', blurb: 'A sharp grey stone. It remembers fire.' },
  oil: { name: 'Oil Can', glyph: 'oil', blurb: 'Lamp oil, smelling faintly of sardines.' },
  needle: { name: 'Net Needle', glyph: 'needle', blurb: 'Bone needle for mending nets.' },
  wick: { name: 'Lantern Wick', glyph: 'wick', blurb: 'A fresh cotton wick, still stiff.' },
  feather: { name: 'Gull Feather', glyph: 'feather', blurb: 'White, wind-bent, faintly salty.' },
  matchbox: { name: 'Matchbox', glyph: 'matchbox', blurb: 'Six matches left. Do not waste them.' },
  candle: { name: 'Votive Candle', glyph: 'candle', blurb: 'Beeswax, unlit, patient.' },
  coal: { name: 'Lump of Coal', glyph: 'coal', blurb: 'Black as the inside of a chimney.' },
  chart: { name: 'Tide Chart', glyph: 'chart', blurb: 'Currents, shoals and one circled islet.' },
  glass: { name: 'Lantern Glass', glyph: 'glass', blurb: 'A curved chimney glass, clear as gin.' },
  key: { name: 'Brass Key', glyph: 'key', blurb: 'Heavy, warm, and cut for one door.' },
};

// Conditions are tiny strings the engine reads: has:<item>, beacon:<id>,
// beacons>=<n>, !flag:<name>, flag:<name>, always.
export const SCENES = [
  {
    id: 'dock',
    name: 'Harbor Dock',
    exits: [{ to: 'market', x: 1210, y: 300, label: 'To the Fish Market' }],
    hotspots: [
      { id: 'docklamp', kind: 'device', x: 180, y: 300, r: 46, label: 'Dock Lamp' },
      { id: 'bram', kind: 'npc', x: 420, y: 430, r: 52, label: 'Old Bram' },
      { id: 'needle', kind: 'item', x: 640, y: 520, r: 30, label: 'Net Needle', item: 'needle' },
      { id: 'ferryman', kind: 'npc', x: 880, y: 430, r: 52, label: 'Corin the Ferryman' },
      { id: 'boats', kind: 'look', x: 1080, y: 470, r: 60, label: 'Fishing Boats',
        line: 'The boats knock softly against the pier. Nobody sails tonight.' },
    ],
  },
  {
    id: 'market',
    name: 'Fish Market',
    exits: [
      { to: 'dock', x: 70, y: 300, label: 'Back to the Dock' },
      { to: 'chapel', x: 1210, y: 300, label: 'To the Old Chapel' },
    ],
    hotspots: [
      { id: 'stall', kind: 'item', x: 300, y: 470, r: 44, label: 'Oil Can on the Stall', item: 'oil' },
      { id: 'miri', kind: 'npc', x: 520, y: 430, r: 52, label: 'Miri the Net-Mender' },
      { id: 'tobin', kind: 'npc', x: 760, y: 450, r: 48, label: 'Tobin the Boy' },
      { id: 'hessa', kind: 'npc', x: 980, y: 430, r: 52, label: 'Captain Hessa' },
      { id: 'marketlantern', kind: 'device', x: 150, y: 280, r: 44, label: 'Market Lantern' },
    ],
  },
  {
    id: 'chapel',
    name: 'Old Chapel',
    exits: [
      { to: 'market', x: 70, y: 300, label: 'Back to the Market' },
      { to: 'cliff', x: 1210, y: 300, label: 'To the Cliff Path' },
    ],
    hotspots: [
      { id: 'pew', kind: 'item', x: 330, y: 500, r: 36, label: 'Votive Candle', item: 'candle' },
      { id: 'anselm', kind: 'npc', x: 560, y: 420, r: 52, label: 'Sister Anselm' },
      { id: 'votive', kind: 'device', x: 800, y: 380, r: 44, label: 'Votive Stand' },
      { id: 'sanctuary', kind: 'device', x: 1010, y: 300, r: 46, label: 'Sanctuary Lamp' },
      { id: 'window', kind: 'look', x: 1130, y: 180, r: 44, label: 'Stained Window',
        line: 'Blue glass, a saint, a fish. The last light of day comes through in pieces.' },
    ],
  },
  {
    id: 'cliff',
    name: 'Cliff Path',
    exits: [
      { to: 'chapel', x: 70, y: 300, label: 'Back to the Chapel' },
      { to: 'lighthouse', x: 1210, y: 300, label: 'To the Lighthouse' },
    ],
    hotspots: [
      { id: 'coal', kind: 'item', x: 260, y: 520, r: 34, label: 'Lump of Coal', item: 'coal' },
      { id: 'feather', kind: 'item', x: 470, y: 480, r: 30, label: 'Gull Feather', item: 'feather' },
      { id: 'mag', kind: 'npc', x: 680, y: 430, r: 52, label: 'Old Mag the Herbalist' },
      { id: 'pip', kind: 'npc', x: 900, y: 380, r: 44, label: 'Pip the Gull' },
      { id: 'brazier', kind: 'device', x: 1090, y: 420, r: 48, label: 'Cliff Brazier' },
    ],
  },
  {
    id: 'lighthouse',
    name: 'Lighthouse Top',
    exits: [{ to: 'cliff', x: 70, y: 300, label: 'Back to the Cliff Path' }],
    hotspots: [
      { id: 'warden', kind: 'npc', x: 380, y: 430, r: 54, label: 'The Warden' },
      { id: 'lampdoor', kind: 'device', x: 640, y: 330, r: 48, label: 'Lamp Room Door' },
      { id: 'greatlamp', kind: 'device', x: 830, y: 300, r: 52, label: 'The Great Lamp' },
      { id: 'bell', kind: 'device', x: 1080, y: 320, r: 50, label: 'The Dawn Bell' },
    ],
  },
];

// NPC dialogue. Each entry is tried in order; the first whose `when` holds
// wins. `give` hands the player an item (once, tracked by flag give:<npc>).
// `take` removes an item from the player. `line` is what the box shows.
export const NPCS = {
  bram: {
    name: 'Old Bram',
    color: '#8a6f4d',
    lines: [
      { when: '!has:flint', give: 'flint',
        text: ['Old Bram: "The light went out at dusk, Wren. Take my flint — a keeper strikes her own fire."',
               'You pocket the flint. It is warm from his hand.'] },
      { when: '!beacon:docklamp',
        text: ['Old Bram: "That dock lamp needs oil before any flint will bite. The market stall keeps a can."'] },
      { when: 'beacon:docklamp',
        text: ['Old Bram: "There she burns! I can see my own boots again. The market lantern is next, girl."'] },
    ],
  },
  ferryman: {
    name: 'Corin the Ferryman',
    color: '#4d6f8a',
    lines: [
      { when: 'has:chart', take: 'chart', give: 'glass',
        text: ['Corin the Ferryman: "A tide chart! Fair trade — take this lantern glass. It sailed with me thirty years."',
               'You trade the tide chart for a curved lantern glass.'] },
      { when: 'has:glass',
        text: ['Corin the Ferryman: "That glass belongs in the Great Lamp, Wren. Mind the wind up there."'] },
      { when: 'always',
        text: ['Corin the Ferryman: "No chart, no glass. The sea does not give gifts, and neither do I."'] },
    ],
  },
  miri: {
    name: 'Miri the Net-Mender',
    color: '#7a4d8a',
    lines: [
      { when: 'has:needle', take: 'needle', give: 'wick',
        text: ['Miri: "My needle! I dropped it mending the big net. Here — a fresh wick, for the market lantern."',
               'You trade the net needle for a lantern wick.'] },
      { when: 'has:wick',
        text: ['Miri: "Fit that wick in the market lantern, then a match. I will watch the light from my stall."'] },
      { when: 'always',
        text: ['Miri: "A lantern without a wick is a bucket. Find my bone needle — I lost it down by the dock."'] },
    ],
  },
  tobin: {
    name: 'Tobin the Boy',
    color: '#4d8a5f',
    lines: [
      { when: 'has:feather', take: 'feather', give: 'matchbox',
        text: ['Tobin: "A gull feather! For my collection! Take my matches — all six, I counted."',
               'You trade the gull feather for a matchbox.'] },
      { when: 'has:matchbox',
        text: ['Tobin: "Six matches. Do not waste them on the wind, Wren."'] },
      { when: 'always',
        text: ['Tobin: "Matches for a feather. A white one. The gulls drop them on the cliff path."'] },
    ],
  },
  hessa: {
    name: 'Captain Hessa',
    color: '#a33d3d',
    lines: [
      { when: 'beacon:docklamp', give: 'chart', flag: '!flag:hessaChart',
        text: ['Captain Hessa: "The dock lamp burns again. A keeper keeps her word — take my tide chart."',
               'You take the tide chart. One islet on it is circled twice.'] },
      { when: 'has:chart',
        text: ['Captain Hessa: "That chart is worth more than my ship. The ferryman has been asking after one."'] },
      { when: 'always',
        text: ['Captain Hessa: "Charts are for keepers who keep the lights. Light the dock lamp first."'] },
    ],
  },
  anselm: {
    name: 'Sister Anselm',
    color: '#5f6a8a',
    lines: [
      { when: 'always',
        text: ['Sister Anselm: "Two lights live here, child. The votive takes a candle and a match; the sanctuary lamp takes oil and flint."',
               '"Prayers help. Fire helps more."'] },
    ],
  },
  mag: {
    name: 'Old Mag',
    color: '#6f8a4d',
    lines: [
      { when: 'always',
        text: ['Old Mag: "The cliff brazier eats coal and flint, nothing else. Mind the gull — Pip steals anything shiny."',
               '"And Wren? When four beacons burn, the Warden will speak to you."'] },
    ],
  },
  pip: {
    name: 'Pip the Gull',
    color: '#d8d8d8',
    lines: [
      { when: 'always',
        text: ['Pip the Gull: "KRAK!"',
               'The gull eyes your pockets, then the sky. It has decided you are not food.'] },
    ],
  },
  warden: {
    name: 'The Warden',
    color: '#9a8a5f',
    lines: [
      { when: 'beacons>=4', give: 'key',
        text: ['The Warden: "Four lights. You are no apprentice anymore, Wren. Take the brass key — the lamp room is yours."',
               'The old keeper presses a warm brass key into your hand.'] },
      { when: 'has:key',
        text: ['The Warden: "The door waits. The Great Lamp waits. The bell waits longest of all."'] },
      { when: 'always',
        text: ['The Warden: "I keep the door until four beacons burn. The dark respects a count, child. Go and light them."'] },
    ],
  },
};

// Devices: what a click does with nothing selected, and what each item does.
export const DEVICES = {
  docklamp: {
    lit: 'beacon:docklamp',
    hint: 'The dock lamp is dark. It smells of old oil — it needs oil, then flint.',
    litLine: 'The dock lamp burns steady, amber over black water.',
  },
  marketlantern: {
    lit: 'beacon:marketlantern',
    hint: 'The market lantern hangs empty. It needs a wick fitted, then a match.',
    litLine: 'The market lantern glows over the stalls. Someone cheers, far off.',
  },
  votive: {
    lit: 'beacon:votive',
    hint: 'The votive stand is cold wax. A candle and a match would wake it.',
    litLine: 'The votive candle burns small and stubborn.',
  },
  sanctuary: {
    lit: 'beacon:sanctuary',
    hint: 'The sanctuary lamp is dry. Oil, then flint — the sister said so.',
    litLine: 'The sanctuary lamp kindles, and coloured light falls on the stone.',
  },
  brazier: {
    lit: 'beacon:brazier',
    hint: 'The cliff brazier is a cold iron bowl. It wants coal, then flint.',
    litLine: 'The brazier roars up. The cliff path is gold for a hundred steps.',
  },
  lampdoor: {
    lit: 'flag:doorOpen',
    hint: 'The lamp room door is locked. The Warden keeps the key.',
    litLine: 'The lamp room door stands open.',
  },
  greatlamp: {
    lit: 'beacon:greatlamp',
    hint: 'The Great Lamp is a dark eye of glass. It needs its chimney glass, then flint.',
    litLine: 'THE GREAT LAMP IGNITES — its beam sweeps the sea, and Merrow turns its face to the light.',
  },
  bell: {
    lit: 'always',
    hint: 'The Dawn Bell hangs silent. Ring it when you are ready for the ending.',
    litLine: 'You take the rope. The bell answers.',
  },
};

// Item-on-device puzzles, tried in order. `when` is a condition string.
// `consume` removes the item; `set` flips a flag or lights a beacon.
export const USES = [
  { item: 'oil', device: 'docklamp', when: '!flag:dockOiled', set: 'dockOiled', consume: true,
    line: 'You pour oil into the dock lamp. Now it only wants a spark.' },
  { item: 'flint', device: 'docklamp', when: 'flag:dockOiled', set: 'beacon:docklamp', consume: false,
    line: 'Flint strikes — the dock lamp catches, and the pier turns gold. Beacon 1 of 6 burns!' },
  { item: 'flint', device: 'docklamp', when: 'always',
    line: 'The flint sparks, but the lamp is dry. It needs oil first.' },
  { item: 'wick', device: 'marketlantern', when: '!flag:lanternWicked', set: 'lanternWicked', consume: true,
    line: 'You fit the wick into the market lantern. It sits proud and ready.' },
  { item: 'matchbox', device: 'marketlantern', when: 'flag:lanternWicked', set: 'beacon:marketlantern', consume: false,
    line: 'A match flares — the market lantern blooms. Beacon 2 of 6 burns!' },
  { item: 'matchbox', device: 'marketlantern', when: 'always',
    line: 'The match gutters out. The lantern has no wick to catch.' },
  { item: 'candle', device: 'votive', when: 'always', set: 'beacon:votive', consume: true,
    line: 'You set the candle in the votive stand. It burns small and stubborn. Beacon 3 of 6 burns!' },
  { item: 'matchbox', device: 'votive', when: 'always',
    line: 'The votive stand is empty wax. It needs a candle first.' },
  { item: 'oil', device: 'sanctuary', when: '!flag:sanctOiled', set: 'sanctOiled', consume: true,
    line: 'You fill the sanctuary lamp with oil.' },
  { item: 'flint', device: 'sanctuary', when: 'flag:sanctOiled', set: 'beacon:sanctuary', consume: false,
    line: 'Flint strikes — the sanctuary lamp kindles. Beacon 4 of 6 burns!' },
  { item: 'flint', device: 'sanctuary', when: 'always',
    line: 'The flint sparks on dry metal. The sanctuary lamp needs oil first.' },
  { item: 'coal', device: 'brazier', when: '!flag:brazierCoaled', set: 'brazierCoaled', consume: true,
    line: 'You heap coal into the brazier. It waits for a spark.' },
  { item: 'flint', device: 'brazier', when: 'flag:brazierCoaled', set: 'beacon:brazier', consume: false,
    line: 'Flint strikes — the brazier roars up the cliff. Beacon 5 of 6 burns!' },
  { item: 'flint', device: 'brazier', when: 'always',
    line: 'The flint sparks on cold iron. The brazier wants coal first.' },
  { item: 'key', device: 'lampdoor', when: 'always', set: 'doorOpen', consume: false,
    line: 'The brass key turns. The lamp room door swings open on its hinges.' },
  { item: 'glass', device: 'greatlamp', when: '!flag:lampGlassed', set: 'lampGlassed', consume: true,
    line: 'You seat the chimney glass in the Great Lamp. It only wants a spark now.' },
  { item: 'flint', device: 'greatlamp', when: 'flag:lampGlassed', set: 'beacon:greatlamp', consume: false,
    line: 'Flint strikes — THE GREAT LAMP IGNITES. Its beam sweeps the sea. Beacon 6 of 6 burns!' },
  { item: 'flint', device: 'greatlamp', when: 'always',
    line: 'The Great Lamp is a dark eye of glass. It needs its chimney glass first.' },
];

export const ENDINGS = {
  six: {
    title: "DAWN'S PROMISE",
    text: 'Six beacons burn, and the dawn comes up over Merrow like a held breath let go. The boats put out. The gulls complain. Wren, keeper of the last light, is keeper of the morning now.',
  },
  five: {
    title: 'HALF-LIGHT',
    text: 'Five beacons burn. It is enough to sail by, enough to hope by. One dark window remains on the cliff, and Wren files it away for tomorrow.',
  },
  four: {
    title: 'THE LONG DARK',
    text: 'Four beacons burn, and the dark keeps the rest. Merrow wakes grey, but it wakes. Wren writes four names in the notebook, and starts again at dusk.',
  },
};

export const INTRO_LINES = [
  "Wren: \"The light went out at dusk, and Merrow went dark with it. Six beacons. Five scenes. One dawn.\"",
  'Click a glowing ring to walk there. Click an item, then a lamp, to use it. Talk to everyone.',
];
