// THE LAST LIGHT OF MERROW — a point-and-click adventure for make.fun.
// Pip, apprentice to the vanished Keeper Aldous, has one night — midnight
// to dawn — to relight the lighthouse of Merrow before the mail ship
// Cormorant runs aground. 7 scenes, 3 NPCs, 12 inventory items, 6 chained
// puzzles, a ticking dawn clock, hints, saves, 2 endings. Node builtins
// only in main.ts; this game is plain browser JS, no libraries.

const DAWN = 360; // minutes after midnight; 6:00 AM
const $ = (s) => document.querySelector(s);

const ITEMS = {
  rope:       { icon: '🪢', name: 'Coiled Rope' },
  'sea-glass':{ icon: '🔷', name: 'Sea-glass' },
  'tide-chart':{ icon: '📜', name: 'Tide Chart' },
  lantern:    { icon: '🏮', name: 'Lantern (unlit)' },
  oil:        { icon: '🛢️', name: 'Oil Flask' },
  flint:      { icon: '🪨', name: 'Flint' },
  pipe:       { icon: '🪈', name: "Bram's Pipe" },
  'brass-key':{ icon: '🔑', name: 'Brass Key' },
  'lens-crank':{ icon: '⚙️', name: 'Lens Crank' },
  'lit-lantern':{ icon: '🔦', name: 'Lit Lantern' },
  wick:       { icon: '🕯️', name: 'New Wick' },
  'aldous-note':{ icon: '✉️', name: "Aldous's Note" },
};

// Each scene: an inline SVG backdrop + hotspot rectangles (percent coords)
// + exits to other scenes. Hotspot behaviour lives in ACTIONS below.
const SCENES = {
  dock: {
    name: 'The Dock', sub: 'Black water, cold stars, one old fisherman.',
    exits: [{ to: 'square', label: '→ Village Square' }],
    svg: `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0b1030"/><stop offset=".6" stop-color="#1b2a52"/><stop offset="1" stop-color="#2c3d63"/></linearGradient>
      <linearGradient id="sea1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#16233f"/><stop offset="1" stop-color="#0a1226"/></linearGradient></defs>
      <rect width="1280" height="560" fill="url(#sky1)"/>
      <circle cx="1050" cy="110" r="52" fill="#f4e9c8"/><circle cx="1032" cy="96" r="10" fill="#d9cba4"/><circle cx="1070" cy="128" r="7" fill="#d9cba4"/>
      <g fill="#fff" opacity=".8"><circle cx="120" cy="80" r="2"/><circle cx="300" cy="140" r="2"/><circle cx="520" cy="60" r="2"/><circle cx="700" cy="120" r="2"/><circle cx="880" cy="50" r="2"/><circle cx="60" cy="220" r="2"/><circle cx="420" cy="200" r="1.6"/><circle cx="1150" cy="230" r="2"/></g>
      <path d="M0 560 L1280 560 L1280 800 L0 800 Z" fill="url(#sea1)"/>
      <g stroke="#3d5a86" stroke-width="3" opacity=".7"><path d="M80 620 q60 -12 120 0 t120 0 t120 0" fill="none"/><path d="M700 680 q60 -12 120 0 t120 0 t120 0" fill="none"/><path d="M300 730 q60 -12 120 0 t120 0" fill="none"/></g>
      <g><rect x="60" y="500" width="520" height="34" fill="#4a3823"/><rect x="90" y="534" width="16" height="120" fill="#3a2c1b"/><rect x="300" y="534" width="16" height="120" fill="#3a2c1b"/><rect x="500" y="534" width="16" height="120" fill="#3a2c1b"/>
      <path d="M120 500 q40 -70 110 -70 q90 0 120 70 z" fill="#5d4a2e"/><path d="M150 470 l14 -34 l14 34 z" fill="#6b5836"/></g>
      <g><rect x="470" y="330" width="90" height="170" fill="#2c2113"/><rect x="460" y="318" width="110" height="16" fill="#3a2c1b"/><rect x="490" y="360" width="50" height="60" fill="#e8dcc0" opacity=".9"/><text x="515" y="398" font-size="22" text-anchor="middle" fill="#2c2113">✦</text></g>
      <g><circle cx="820" cy="430" r="26" fill="#c99b6b"/><path d="M794 456 q26 -14 52 0 l6 84 q-32 12 -64 0 z" fill="#4a3b2a"/><path d="M800 420 q20 -26 40 0 l4 14 q-24 10 -48 0 z" fill="#6b5a3e"/><rect x="846" y="470" width="8" height="46" fill="#6b5a3e"/><circle cx="858" cy="452" r="7" fill="#c99b6b"/></g>
      <g><circle cx="1060" cy="700" r="5" fill="#9fe8ff"/><circle cx="1090" cy="716" r="4" fill="#9fe8ff"/><circle cx="1030" cy="722" r="3.4" fill="#cfe9ff"/></g>
      <g><ellipse cx="120" cy="640" rx="34" ry="12" fill="none" stroke="#8a6f45" stroke-width="7"/><ellipse cx="120" cy="640" rx="20" ry="7" fill="none" stroke="#8a6f45" stroke-width="5"/></g>
    </svg>`,
    hotspots: [
      { id: 'bram', x: 62, y: 54, w: 8, h: 16, label: 'Old Bram' },
      { id: 'boat', x: 14, y: 60, w: 22, h: 12, label: 'Rowboat' },
      { id: 'seaglass', x: 81, y: 86, w: 8, h: 8, label: 'Something glints' },
      { id: 'notice', x: 37, y: 42, w: 9, h: 20, label: 'Notice board' },
      { id: 'rope', x: 8, y: 78, w: 8, h: 12, label: 'Coiled rope' },
    ],
  },
  square: {
    name: 'Village Square', sub: 'The well, the notice board, and a cat who knows things.',
    exits: [
      { to: 'dock', label: '→ The Dock' },
      { to: 'market', label: '→ Chandler’s Shop' },
      { to: 'mill', label: '→ The Old Mill' },
      { to: 'woods', label: '→ Foggy Woods' },
      { to: 'base', label: '→ Lighthouse' },
    ],
    svg: `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d1132"/><stop offset="1" stop-color="#27395e"/></linearGradient></defs>
      <rect width="1280" height="800" fill="url(#sky2)"/>
      <circle cx="180" cy="100" r="44" fill="#f4e9c8"/>
      <g fill="#fff" opacity=".7"><circle cx="420" cy="90" r="2"/><circle cx="640" cy="60" r="2"/><circle cx="900" cy="130" r="2"/><circle cx="1120" cy="70" r="2"/></g>
      <rect y="560" width="1280" height="240" fill="#232a3d"/>
      <g><rect x="80" y="180" width="180" height="380" fill="#1a2033"/><polygon points="60,180 170,110 280,180" fill="#2a3350"/><rect x="140" y="300" width="60" height="80" fill="#f2b544" opacity=".85"/><rect x="140" y="420" width="60" height="60" fill="#f2b544" opacity=".6"/></g>
      <g><rect x="1020" y="220" width="180" height="340" fill="#1a2033"/><polygon points="1000,220 1110,150 1220,220" fill="#2a3350"/><rect x="1080" y="330" width="60" height="80" fill="#f2b544" opacity=".7"/></g>
      <g><ellipse cx="640" cy="560" rx="150" ry="26" fill="#313a52"/><rect x="560" y="420" width="160" height="140" fill="#3d4a68"/><rect x="540" y="400" width="200" height="26" fill="#4a5878"/><rect x="560" y="330" width="14" height="80" fill="#4a3823"/><rect x="706" y="330" width="14" height="80" fill="#4a3823"/><polygon points="540,340 640,280 740,340" fill="#2c2113"/><circle cx="640" cy="392" r="14" fill="#f2b544"/></g>
      <g><rect x="270" y="380" width="110" height="150" fill="#2c2113"/><rect x="258" y="368" width="134" height="14" fill="#3a2c1b"/><rect x="292" y="398" width="66" height="72" fill="#e8dcc0" opacity=".92"/></g>
      <g><ellipse cx="1010" cy="620" rx="46" ry="16" fill="#313a52"/><path d="M980 600 q10 -26 30 -24 q6 -14 16 -6 q22 -2 24 22 q14 2 10 18 q-6 14 -40 14 q-34 0 -40 -24z" fill="#1a1626"/><circle cx="1016" cy="596" r="3" fill="#f2b544"/><circle cx="1032" cy="596" r="3" fill="#f2b544"/></g>
      <path d="M0 640 q160 -18 320 0 t320 0 t320 0 t320 0" stroke="#2f3a55" stroke-width="4" fill="none"/>
    </svg>`,
    hotspots: [
      { id: 'lantern', x: 48, y: 46, w: 6, h: 9, label: 'Lantern on the well' },
      { id: 'cat', x: 77, y: 76, w: 8, h: 8, label: 'Mackerel the cat' },
      { id: 'board', x: 22, y: 50, w: 10, h: 18, label: 'Notice board' },
      { id: 'well', x: 46, y: 62, w: 10, h: 12, label: 'The old well' },
    ],
  },
  market: {
    name: "The Chandler's Shop", sub: 'Oil, rope, candles — and Mistress Wren, who misses nothing.',
    exits: [{ to: 'square', label: '→ Village Square' }],
    svg: `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
      <rect width="1280" height="800" fill="#1c1420"/>
      <rect y="520" width="1280" height="280" fill="#2a1e16"/>
      <rect x="90" y="90" width="1100" height="16" fill="#4a3823"/><rect x="90" y="240" width="1100" height="16" fill="#4a3823"/><rect x="90" y="390" width="1100" height="16" fill="#4a3823"/>
      <g><circle cx="200" cy="200" r="34" fill="#c98f4e"/><circle cx="300" cy="200" r="34" fill="#8a6f45"/><circle cx="400" cy="200" r="34" fill="#c98f4e"/><circle cx="500" cy="200" r="34" fill="#7a5a34"/><circle cx="600" cy="200" r="34" fill="#c98f4e"/><rect x="180" y="176" width="440" height="10" fill="#f2b544" opacity=".5"/></g>
      <g><rect x="820" y="150" width="60" height="90" fill="#f2e2b8"/><rect x="920" y="150" width="60" height="90" fill="#d9cba4"/><rect x="1020" y="150" width="60" height="90" fill="#f2e2b8"/><circle cx="850" cy="130" r="12" fill="#f2b544"/><circle cx="950" cy="130" r="12" fill="#f2b544"/><circle cx="1050" cy="130" r="12" fill="#f2b544"/></g>
      <g><rect x="200" y="330" width="70" height="60" fill="#5d7a4a"/><rect x="300" y="330" width="70" height="60" fill="#8a6f45"/><rect x="400" y="330" width="70" height="60" fill="#5d7a4a"/><rect x="500" y="330" width="70" height="60" fill="#8a6f45"/></g>
      <g><rect x="760" y="300" width="180" height="90" fill="#3a2c1b"/><circle cx="800" cy="330" r="16" fill="#f2b544"/><circle cx="850" cy="330" r="16" fill="#e8dcc0"/><circle cx="900" cy="330" r="16" fill="#f2b544"/></g>
      <g><rect x="480" y="470" width="560" height="30" fill="#4a3823"/><rect x="500" y="500" width="30" height="220" fill="#3a2c1b"/><rect x="990" y="500" width="30" height="220" fill="#3a2c1b"/></g>
      <g><circle cx="760" cy="420" r="30" fill="#8a5a3b"/><path d="M730 448 q30 -16 60 0 l8 90 q-38 14 -76 0 z" fill="#5d3a2a"/><path d="M738 388 q22 -30 44 0 l4 16 q-26 12 -52 0 z" fill="#7a4a3a"/></g>
      <g><ellipse cx="180" cy="520" rx="70" ry="80" fill="#2c2113"/><ellipse cx="180" cy="450" rx="56" ry="34" fill="#1c1420"/><rect x="160" y="330" width="40" height="60" fill="#3a2c1b"/></g>
      <g><rect x="1120" y="420" width="26" height="80" fill="#6b5a3e"/><circle cx="1133" cy="404" r="14" fill="#f2b544"/><path d="M1120 404 q13 -18 26 0 z" fill="#f2b544"/></g>
    </svg>`,
    hotspots: [
      { id: 'wren', x: 57, y: 52, w: 9, h: 18, label: 'Mistress Wren' },
      { id: 'oilbarrel', x: 12, y: 58, w: 10, h: 18, label: 'Oil barrel' },
      { id: 'counter', x: 82, y: 40, w: 12, h: 12, label: 'Counter — flints & candles' },
      { id: 'shelves', x: 30, y: 24, w: 30, h: 12, label: 'Shelves of jars' },
    ],
  },
  mill: {
    name: 'The Old Mill', sub: 'The wheel is stuck, the stone is silent, and Miller Tobin is not talking.',
    exits: [{ to: 'square', label: '→ Village Square' }],
    svg: `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d1430"/><stop offset="1" stop-color="#26375c"/></linearGradient></defs>
      <rect width="1280" height="800" fill="url(#sky4)"/>
      <circle cx="1120" cy="90" r="40" fill="#f4e9c8"/>
      <rect y="540" width="1280" height="260" fill="#20283a"/>
      <g><rect x="120" y="200" width="420" height="340" fill="#2c2113"/><polygon points="100,200 330,110 560,200" fill="#1c1420"/><rect x="300" y="300" width="70" height="90" fill="#f2b544" opacity=".8"/><rect x="300" y="420" width="70" height="120" fill="#3a2c1b"/></g>
      <g><circle cx="880" cy="480" r="120" fill="none" stroke="#6b5a3e" stroke-width="18"/><circle cx="880" cy="480" r="80" fill="none" stroke="#6b5a3e" stroke-width="10"/><g stroke="#6b5a3e" stroke-width="10"><line x1="880" y1="360" x2="880" y2="600"/><line x1="760" y1="480" x2="1000" y2="480"/><line x1="795" y1="395" x2="965" y2="565"/><line x1="965" y1="395" x2="795" y2="565"/></g><circle cx="880" cy="480" r="18" fill="#4a3823"/></g>
      <path d="M820 600 q60 30 120 0 l0 200 -120 0 z" fill="#16233f"/>
      <g><ellipse cx="330" cy="600" rx="110" ry="24" fill="#3d4a68"/><ellipse cx="330" cy="580" rx="80" ry="16" fill="#4a5878"/></g>
      <g><rect x="640" y="430" width="90" height="110" fill="#3a2c1b"/><rect x="628" y="418" width="114" height="14" fill="#4a3823"/><rect x="662" y="448" width="46" height="52" fill="#e8dcc0" opacity=".9"/></g>
      <g><circle cx="1060" cy="470" r="24" fill="#c99b6b"/><path d="M1036 494 q24 -12 48 0 l6 76 q-30 10 -60 0 z" fill="#4a3b2a"/><path d="M1040 446 q20 -22 40 0 l4 12 q-24 8 -48 0 z" fill="#6b5a3e"/></g>
      <g><ellipse cx="620" cy="660" rx="60" ry="34" fill="#8a6f45"/><ellipse cx="700" cy="670" rx="50" ry="28" fill="#6b5a3e"/></g>
    </svg>`,
    hotspots: [
      { id: 'tobin', x: 81, y: 58, w: 8, h: 16, label: 'Miller Tobin' },
      { id: 'wheel', x: 66, y: 58, w: 10, h: 20, label: 'Waterwheel (stuck)' },
      { id: 'hatch', x: 51, y: 54, w: 8, h: 14, label: 'Rusted hatch' },
      { id: 'millstone', x: 24, y: 72, w: 12, h: 10, label: 'Millstone' },
      { id: 'grain', x: 49, y: 82, w: 10, h: 8, label: 'Sacks of grain' },
    ],
  },
  woods: {
    name: 'The Foggy Woods', sub: 'The fog swallows sound. Something glows between the trees.',
    exits: [{ to: 'square', label: '→ Village Square' }],
    svg: `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="sky5" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0a1226"/><stop offset="1" stop-color="#1d2f45"/></linearGradient>
      <radialGradient id="fog" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#9fb4c8" stop-opacity=".28"/><stop offset="1" stop-color="#9fb4c8" stop-opacity="0"/></radialGradient></defs>
      <rect width="1280" height="800" fill="url(#sky5)"/>
      <circle cx="640" cy="120" r="36" fill="#e8dfc0" opacity=".8"/>
      <g fill="#0c1424"><polygon points="80,620 180,180 280,620"/><polygon points="220,640 330,240 440,640"/><polygon points="1020,640 1120,200 1220,640"/><polygon points="880,640 980,260 1080,640"/></g>
      <g fill="#101c30"><polygon points="380,640 470,300 560,640"/><polygon points="720,640 800,320 880,640"/></g>
      <rect y="600" width="1280" height="200" fill="#16241a"/>
      <g><ellipse cx="640" cy="560" rx="90" ry="130" fill="#1a2a1a"/><ellipse cx="640" cy="560" rx="46" ry="80" fill="#05080a"/><circle cx="640" cy="560" r="10" fill="#f2b544"/></g>
      <g><circle cx="300" cy="700" r="8" fill="#cfe9a8"/><circle cx="330" cy="712" r="6" fill="#cfe9a8"/><circle cx="950" cy="700" r="8" fill="#cfe9a8"/><circle cx="980" cy="714" r="6" fill="#cfe9a8"/></g>
      <g fill="#f2e9a8" opacity=".9"><circle cx="420" cy="420" r="3"/><circle cx="520" cy="360" r="2.4"/><circle cx="760" cy="400" r="3"/><circle cx="860" cy="330" r="2.4"/><circle cx="600" cy="300" r="2.6"/><circle cx="940" cy="470" r="2.4"/></g>
      <rect width="1280" height="800" fill="url(#fog)"/>
    </svg>`,
    hotspots: [
      { id: 'oak', x: 48, y: 66, w: 8, h: 20, label: 'Hollow oak' },
      { id: 'mushrooms', x: 23, y: 86, w: 8, h: 8, label: 'Glowcap mushrooms' },
      { id: 'fireflies', x: 64, y: 46, w: 12, h: 12, label: 'Fireflies' },
      { id: 'deepwoods', x: 82, y: 56, w: 10, h: 16, label: 'Deeper into the fog' },
    ],
  },
  base: {
    name: 'Lighthouse Base', sub: 'The tower stands dark against the stars. The door is old iron.',
    exits: [
      { to: 'square', label: '→ Village Square' },
      { to: 'lamp', label: '↑ Climb to the lamp room', when: (s) => s.flags.doorUnlocked },
    ],
    svg: `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="sky6" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0a0f28"/><stop offset="1" stop-color="#22345a"/></linearGradient></defs>
      <rect width="1280" height="800" fill="url(#sky6)"/>
      <circle cx="1080" cy="110" r="46" fill="#f4e9c8"/>
      <g fill="#fff" opacity=".7"><circle cx="200" cy="90" r="2"/><circle cx="420" cy="140" r="2"/><circle cx="700" cy="70" r="2"/></g>
      <rect y="600" width="1280" height="200" fill="#1a2233"/>
      <g><polygon points="520,620 560,180 720,180 760,620" fill="#e8dcc0"/><polygon points="548,300 732,300 724,360 556,360" fill="#2c2113"/><polygon points="540,420 740,420 732,480 548,480" fill="#2c2113"/><rect x="560" y="180" width="160" height="70" fill="#2c2113"/><rect x="580" y="200" width="120" height="34" fill="#0a0f28"/><rect x="600" y="540" width="80" height="80" fill="#1c1420"/><circle cx="668" cy="580" r="5" fill="#f2b544"/></g>
      <g><rect x="220" y="420" width="150" height="180" fill="#3a2c1b"/><rect x="208" y="408" width="174" height="14" fill="#4a3823"/><rect x="240" y="450" width="110" height="30" fill="#2c2113"/><rect x="240" y="500" width="110" height="30" fill="#2c2113"/><rect x="240" y="550" width="110" height="30" fill="#2c2113"/></g>
      <g><rect x="900" y="440" width="120" height="160" fill="#2c2113"/><rect x="890" y="428" width="140" height="14" fill="#3a2c1b"/><rect x="920" y="466" width="80" height="66" fill="#e8dcc0" opacity=".9"/></g>
      <path d="M60 700 q120 -20 240 0 t240 0 t240 0" stroke="#2f3a55" stroke-width="4" fill="none"/>
    </svg>`,
    hotspots: [
      { id: 'door', x: 48, y: 70, w: 10, h: 14, label: 'Iron door' },
      { id: 'drawer', x: 21, y: 60, w: 12, h: 20, label: 'Keeper’s drawer' },
      { id: 'notice2', x: 73, y: 58, w: 10, h: 16, label: 'Framed notice' },
      { id: 'tower', x: 48, y: 36, w: 12, h: 22, label: 'The dark tower' },
    ],
  },
  lamp: {
    name: 'The Lamp Room', sub: 'The great lens waits in the dark, cold as a held breath.',
    exits: [{ to: 'base', label: '↓ Down the stairs' }],
    svg: `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
      <rect width="1280" height="800" fill="#0d0a18"/>
      <rect x="0" y="0" width="1280" height="120" fill="#141021"/>
      <g><rect x="180" y="60" width="920" height="500" fill="#1a1430"/><rect x="200" y="80" width="880" height="460" fill="#0a0f28"/>
      <g stroke="#2a3350" stroke-width="4"><line x1="420" y1="80" x2="420" y2="540"/><line x1="640" y1="80" x2="640" y2="540"/><line x1="860" y1="80" x2="860" y2="540"/></g>
      <circle cx="640" cy="130" r="30" fill="#f4e9c8" opacity=".9"/></g>
      <g><circle cx="640" cy="430" r="130" fill="none" stroke="#8a7a4a" stroke-width="10"/><circle cx="640" cy="430" r="100" fill="#0d1428" stroke="#8a7a4a" stroke-width="4"/><circle cx="640" cy="430" r="60" fill="#111c38" stroke="#8a7a4a" stroke-width="4"/><circle cx="640" cy="430" r="22" fill="#1a2444"/></g>
      <rect x="560" y="560" width="160" height="60" fill="#3a2c1b"/><rect x="520" y="620" width="240" height="26" fill="#4a3823"/>
      <g><rect x="980" y="430" width="140" height="130" fill="#2c2113"/><rect x="970" y="418" width="160" height="14" fill="#3a2c1b"/><rect x="1000" y="452" width="100" height="60" fill="#e8dcc0" opacity=".9"/></g>
      <g><rect x="180" y="430" width="120" height="130" fill="#2c2113"/><rect x="200" y="452" width="80" height="60" fill="#e8dcc0" opacity=".85"/></g>
      <rect y="660" width="1280" height="140" fill="#1a1430"/>
    </svg>`,
    hotspots: [
      { id: 'lens', x: 48, y: 52, w: 14, h: 22, label: 'The great lens' },
      { id: 'housing', x: 48, y: 74, w: 14, h: 10, label: 'Lamp housing' },
      { id: 'logbook', x: 80, y: 60, w: 10, h: 16, label: "Keeper's logbook" },
      { id: 'window', x: 48, y: 20, w: 20, h: 16, label: 'Window — the black sea' },
    ],
  },
};

// ---------------- dialogs ----------------
// Nodes: { who, text, choices: [{ label, goto, when, do }] }
// `do` runs a game action; `goto` moves to another node; missing goto closes.
const DIALOGS = {
  bram: {
    start: 'start',
    nodes: {
      start: {
        who: 'Old Bram',
        text: 'Pip. So the lamp’s dark and Aldous has done a runner, has he? The Cormorant comes in at dawn, and without that light she’ll kiss the rocks. I’d help, but my knees are older than this jetty.',
        choices: [
          { label: '“What does the lamp need?”', goto: 'lamp' },
          { label: '“Can I borrow your rowboat?”', goto: 'boat' },
          { label: '“Have you seen Keeper Aldous?”', goto: 'aldous' },
          { label: '“I found your pipe.”', goto: 'pipe', when: (s) => s.inv.includes('pipe') },
          { label: '“I’ll let you get back to your fishing.”', goto: null },
        ],
      },
      lamp: {
        who: 'Old Bram',
        text: 'Oil, a fresh wick, and the lens crank — the crank lives in the hollow oak past the woods, last I heard, and you’ll want a lit lantern to see a thing in there. Wren at the chandler’s has oil and flint. Mind the clock, lad. Dawn waits for no keeper.',
        choices: [
          { label: '“Where would I find a wick?”', goto: 'wick' },
          { label: '“Back to it, then.”', goto: null },
        ],
      },
      wick: {
        who: 'Old Bram',
        text: 'Aldous kept spares in the drawer by the tower door. He wrote everything down, that one — check his logbook up in the lamp room when you get there.',
        choices: [{ label: '“Thanks, Bram.”', goto: null }],
      },
      boat: {
        who: 'Old Bram',
        text: 'The rowboat? She leaks like a sieve since the autumn gale. You’d be bailing more than rowing. Walk, lad — Merrow’s small, and the night’s smaller still.',
        choices: [{ label: '“Fair enough.”', goto: null }],
      },
      aldous: {
        who: 'Old Bram',
        text: 'Aldous? Saw him at dusk, muttering about “the light going out of the world” and carrying his logbook like a bible. He left his pipe behind at the mill, the old fool. Bring it to me and I’ll owe you a favour — and I keep my favours in brass.',
        choices: [{ label: '“His pipe is at the mill?”', goto: 'pipehint' }, { label: '“I’ll keep an eye out.”', goto: null }],
      },
      pipehint: {
        who: 'Old Bram',
        text: 'Aye — behind the rusted hatch by the millstone, Tobin’s been meaning to fix it for a year. The wheel’s stuck too, so the stone won’t turn. A bit of oil and a strong rope might sort both.',
        choices: [{ label: '“Got it.”', goto: null }],
      },
      pipe: {
        who: 'Old Bram',
        text: 'My pipe! You found her! Here — take the brass key to the tower. It’s yours now, and the lighthouse with it. Make that light burn, Pip. Make it burn like the sun owes us one.',
        choices: [{ label: 'Take the brass key.', goto: null, do: (s) => { takeItem(s, 'brass-key'); removeItem(s, 'pipe'); s.flags.keyGiven = true; } }],
      },
    },
  },
  wren: {
    start: 'start',
    nodes: {
      start: {
        who: 'Mistress Wren',
        text: 'Well, well — the apprentice, out past midnight. Oil? Flint? A shoulder to cry on? I stock the first two, and the third costs extra.',
        choices: [
          { label: '“I need oil for the lamp.”', goto: 'oil' },
          { label: '“I need flint.”', goto: 'flint' },
          { label: '“What happened to Keeper Aldous?”', goto: 'aldous' },
          { label: '“Just browsing.”', goto: null },
        ],
      },
      oil: {
        who: 'Mistress Wren',
        text: 'Oil’s not free, love — but I’ll trade. That sea-glass the tide leaves on the dock fetches a pretty penny with the glassblowers. Bring me a piece and the flask is yours.',
        choices: [
          { label: 'Trade the sea-glass for oil.', goto: 'oildone', when: (s) => s.inv.includes('sea-glass'), do: (s) => { removeItem(s, 'sea-glass'); takeItem(s, 'oil'); } },
          { label: '“I don’t have sea-glass yet.”', goto: null },
        ],
      },
      oildone: {
        who: 'Mistress Wren',
        text: 'Pleasure doing business. Mind you don’t spill it — lamp oil’s dear, and the night’s dearer.',
        choices: [{ label: '“Thanks, Wren.”', goto: null }],
      },
      flint: {
        who: 'Mistress Wren',
        text: 'Flint I keep for friends of the tide. Show me the tide chart from the dock board — proof you’re a proper keeper’s apprentice and not some gull in a coat — and I’ll hand one over.',
        choices: [
          { label: 'Show her the tide chart.', goto: 'flintdone', when: (s) => s.inv.includes('tide-chart'), do: (s) => { takeItem(s, 'flint'); } },
          { label: '“I’ll fetch the tide chart.”', goto: null },
        ],
      },
      flintdone: {
        who: 'Mistress Wren',
        text: 'There. Strike it true, and mind your fingers. The mill hatch is rusted solid, by the by — a drop of that oil would loosen it, if you were going that way.',
        choices: [{ label: '“Noted. Thank you.”', goto: null }],
      },
      aldous: {
        who: 'Mistress Wren',
        text: 'Aldous came in yesterday for a wick and a candle, pale as skimmed milk. Said the dark had started “talking back”. Then he walked up the tower and never walked down. Check his logbook, love. Keepers write what they can’t say.',
        choices: [{ label: '“I’ll check the logbook.”', goto: null }],
      },
    },
  },
  tobin: {
    start: 'start',
    nodes: {
      start: {
        who: 'Miller Tobin',
        text: 'You’ll not be grinding tonight, Pip — wheel’s stuck fast, and the stone’s asleep. If you’re here for the lighthouse, mind the hatch by the stone. Rusted shut. Aldous’s pipe is behind it, or so Bram claims.',
        choices: [
          { label: '“Why is the wheel stuck?”', goto: 'wheel' },
          { label: '“What’s behind the hatch?”', goto: 'hatch' },
          { label: '“Is the fog in the woods safe?”', goto: 'woods' },
          { label: '“Back to work, then.”', goto: null },
        ],
      },
      wheel: {
        who: 'Miller Tobin',
        text: 'The axle’s seized and the rope snapped last thaw. Tie a good rope to the spokes and haul — she’ll turn, slow as treacle, but she’ll turn. Mind your back.',
        choices: [{ label: '“I’ll try.”', goto: null }],
      },
      hatch: {
        who: 'Miller Tobin',
        text: 'That hatch hasn’t opened since my father’s time. The hinges are rusted solid — oil would do it, if you had any to spare. What’s behind it? Bram’s pipe, if the old liar’s to be believed.',
        choices: [{ label: '“Thanks, Tobin.”', goto: null }],
      },
      woods: {
        who: 'Miller Tobin',
        text: 'The fog out there eats light and sound both. Don’t go in without a lit lantern, or the woods will keep you till morning — and morning’s when it all ends, isn’t it?',
        choices: [{ label: '“I’ll bring a lantern.”', goto: null }],
      },
    },
  },
  cat: {
    start: 'start',
    nodes: {
      start: {
        who: 'Mackerel the cat',
        text: 'Mrrp. (The cat stares at you, then at the well, then at the woods, in that exact order. Cats know things. This one knows where the lantern is, where the crank is, and that you are running out of night.)',
        choices: [
          { label: 'Pet the cat.', goto: 'pet' },
          { label: '“You’re right. I should hurry.”', goto: null },
        ],
      },
      pet: {
        who: 'Mackerel the cat',
        text: 'Purr. (The cat headbutts your hand, then pads toward the woods and back, twice. A hint, if ever there was one: the hollow oak, and light to see it by.)',
        choices: [{ label: '“Thanks, Mackerel.”', goto: null }],
      },
    },
  },
};

// ---------------- hotspot actions ----------------
// Each action receives the state and returns narration text (or opens a
// dialog by returning { dialog: 'bram' }). `use` maps an inventory item
// id to a handler for using that item on the hotspot.
const ACTIONS = {
  dock: {
    bram: { talk: 'bram' },
    boat: { text: 'The rowboat leaks like a sieve — Bram was right. Walking it is. (+2 min)', cost: 2 },
    seaglass: {
      take: 'sea-glass',
      text: 'A shard of sea-glass, smoothed by a hundred tides. It catches the moonlight like a held breath. Wren would trade for this. (+5 min)',
    },
    notice: {
      take: 'tide-chart',
      text: 'Pinned to the board: the tide chart for tonight, and a notice — “MAIL SHIP CORMORANT ARRIVES AT DAWN. KEEP THE LIGHT.” You take the tide chart. (+5 min)',
    },
    rope: {
      take: 'rope',
      text: 'A coil of good hemp rope, left by the mooring post. Never know when a rope will save a night. (+5 min)',
    },
  },
  square: {
    lantern: {
      take: 'lantern',
      text: 'The well lantern, cold and unlit. It will need oil and flint before it earns its name. (+5 min)',
    },
    cat: { talk: 'cat' },
    board: { text: 'Notices: a lost dog (found), a dance (last week), and in Aldous’s hand — “IF THE LIGHT FAILS, THE SHIP FAILS. — A.” (+2 min)', cost: 2 },
    well: { text: 'Dark water far below. Something glints, but it is only the moon, twice removed. (+2 min)', cost: 2 },
  },
  market: {
    wren: { talk: 'wren' },
    oilbarrel: { text: 'Barrels of lamp oil, sealed and stamped. Wren does not give oil away — but she trades. (+2 min)', cost: 2 },
    counter: { text: 'Flints, candles, wicks and wick-trimming shears, all in neat rows. Wren watches your hands. (+2 min)', cost: 2 },
    shelves: { text: 'Jars of everything the sea has ever spat out: rope, tar, salt, glass, and one jar labelled only “DO NOT OPEN”. You do not open it. (+2 min)', cost: 2 },
  },
  mill: {
    tobin: { talk: 'tobin' },
    wheel: {
      text: 'The waterwheel is seized solid, its axle rusted and its rope snapped. (+2 min)',
      cost: 2,
      use: {
        rope: (s) => {
          if (s.flags.wheelFixed) return 'The wheel already turns, slow and steady.';
          s.flags.wheelFixed = true; removeItem(s, 'rope');
          return 'You tie the rope to the spokes and haul — the axle groans, the wheel shudders, and slowly, slowly, the millstone begins to turn. The hatch by the stone rattles loose in its frame. (+5 min)';
        },
      },
    },
    hatch: {
      text: 'A rusted iron hatch set into the wall by the millstone. It will not budge. (+2 min)',
      cost: 2,
      use: {
        oil: (s) => {
          if (!s.flags.wheelFixed) return 'The hatch is rusted shut — and the millstone above it has not turned in a year. Something needs to move first.';
          if (s.flags.hatchOiled) return 'The hinges are already oiled and loose.';
          s.flags.hatchOiled = true;
          return 'You work a few drops of oil into the hinges until they weep rust. The hatch swings open with a sigh — and there, on a shelf inside, is a carved wooden pipe. Bram’s pipe. (The flask is still nearly full.) (+5 min)';
        },
      },
      open: (s) => {
        if (!s.flags.hatchOiled) return null;
        if (s.flags.pipeTaken) return 'The hatch stands open. Nothing left but dust and old cobwebs.';
        s.flags.pipeTaken = true; takeItem(s, 'pipe');
        return 'Inside the hatch: a carved wooden pipe, still smelling faintly of cherry tobacco. Bram’s pipe, sure as the tide. (+5 min)';
      },
    },
    millstone: { text: 'The great millstone. It has not turned in a year — the wheel above it is stuck fast. (+2 min)', cost: 2 },
    grain: { text: 'Sacks of grain, milled and waiting. Tobin watches you the way millers watch mice. (+2 min)', cost: 2 },
  },
  woods: {
    oak: {
      text: 'A hollow oak, older than the village. It is pitch black inside. (+2 min)',
      cost: 2,
      open: (s) => {
        if (!s.inv.includes('lit-lantern')) return 'Too dark to see inside the hollow — you need a lit lantern. The fog seems to lean in closer.';
        if (s.flags.crankTaken) return 'The hollow is empty now, save for a nest and an old bird’s grudge.';
        s.flags.crankTaken = true; takeItem(s, 'lens-crank');
        return 'By lantern-light you see it: wedged between the roots, wrapped in oilcloth — the lens crank, greased and ready, with Aldous’s initials scratched into the brass. (+5 min)';
      },
    },
    mushrooms: { text: 'Glowcap mushrooms, pale as moonlight. Pretty, poisonous, and — per the cat — not dinner. (+2 min)', cost: 2 },
    fireflies: { text: 'Fireflies drift through the fog like slow sparks. For a moment the night feels less like an enemy. (+2 min)', cost: 2 },
    deepwoods: { text: 'The fog thickens until the trees are only rumours. Nothing here but cold and the sound of your own breathing. Best turn back. (+2 min)', cost: 2 },
  },
  base: {
    door: {
      text: 'The iron door to the tower. Locked, and the lock is older than you are. (+2 min)',
      cost: 2,
      use: {
        'brass-key': (s) => {
          if (s.flags.doorUnlocked) return 'The door already stands unlocked.';
          s.flags.doorUnlocked = true; removeItem(s, 'brass-key');
          return 'The brass key turns with a deep, satisfying clunk. The tower door swings open, and cold stairwell air breathes out at you. The lamp room waits above. (+5 min)';
        },
      },
    },
    drawer: {
      take: 'wick',
      text: 'The keeper’s drawer: spare wicks, a candle stub, and a folded note in Aldous’s hand. You take a fresh wick — and the note. (+5 min)',
      extra: (s) => { if (!s.inv.includes('aldous-note')) takeItem(s, 'aldous-note'); },
    },
    notice2: { text: 'Framed on the wall: “THE LIGHT IS THE SHIP’S ONLY ROAD. KEEP IT BURNING. — RULE ONE OF THE KEEPERS.” (+2 min)', cost: 2 },
    tower: { text: 'The tower rises into the dark, its lamp room black. Somewhere up there, a ship’s only road waits to be lit. (+2 min)', cost: 2 },
  },
  lamp: {
    lens: {
      text: 'The great lens sits cold and still in its cradle, its drive gear empty. (+2 min)',
      cost: 2,
      use: {
        'lens-crank': (s) => {
          if (s.flags.crankInstalled) return 'The crank is already fitted, its handle waiting for a hand.';
          s.flags.crankInstalled = true; removeItem(s, 'lens-crank');
          return 'You slot the lens crank into the drive gear and wind it once — the great lens shudders, then begins to turn, slow as a waking eye. (+5 min)';
        },
      },
    },
    housing: {
      text: 'The lamp housing: wick, oil and flame, in that order. Check what is missing. (+2 min)',
      cost: 2,
      use: {
        wick: (s) => {
          if (s.flags.wickIn) return 'A fresh wick is already fitted.';
          s.flags.wickIn = true; removeItem(s, 'wick');
          return 'You fit the new wick into the housing and trim it true. (+5 min)';
        },
        oil: (s) => {
          if (!s.flags.wickIn) return 'No wick to drink it — fit a fresh wick first.';
          if (s.flags.oilIn) return 'The reservoir is already full.';
          s.flags.oilIn = true; removeItem(s, 'oil');
          return 'You pour the oil into the reservoir until it glistens at the wick’s foot. (+5 min)';
        },
        flint: (s) => {
          if (!s.flags.crankInstalled) return 'The lens is not turning yet — fit the crank first, or the light will burn in one place and blind the bay.';
          if (!s.flags.wickIn) return 'There is no wick to catch the spark. Fit a fresh wick first.';
          if (!s.flags.oilIn) return 'The wick is dry — it needs oil before a spark will take.';
          return lightTheLamp(s);
        },
      },
    },
    logbook: {
      text: 'Aldous’s logbook, open at the last page: “The dark has started talking back. If you are reading this, the light is yours now. Do not let it go out. — A.” (+2 min)',
      cost: 2,
      extra: (s) => { s.flags.readLogbook = true; },
    },
    window: { text: 'Through the glass: the black sea, the sleeping village, and far out — the running lights of the Cormorant, coming in on the tide. (+2 min)', cost: 2 },
  },
};

function lightTheLamp(s) {
  s.flags.lampLit = true;
  return 'WIN';
}

function takeItem(s, id) { if (!s.inv.includes(id)) s.inv.push(id); }
function removeItem(s, id) { s.inv = s.inv.filter((x) => x !== id); if (s.selected === id) s.selected = null; }

// ---------------- engine ----------------
function freshState() {
  return {
    scene: 'dock', minutes: 0, inv: [], selected: null, flags: {},
    actions: 0, hintsUsed: 0, startedAt: Date.now(), won: false, lost: false,
  };
}
let S = freshState();
let dialogNode = null; // { npc, nodeId }

function fmtClock(min) {
  const total = min; // minutes after midnight
  const h24 = Math.floor(total / 60) % 24;
  const m = total % 60;
  const ap = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ap}`;
}
function timeLeft() { return DAWN - S.minutes; }

function narrate(html, who) {
  $('#narrText').innerHTML = who ? `<span class="who">${who}:</span> ${html}` : html;
  $('#status').textContent = $('#narrText').textContent;
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.style.opacity = 1;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.style.opacity = 0; }, 2600);
}

function advance(min) {
  S.minutes += min; S.actions += 1;
  autosave();
  if (!S.won && S.minutes >= DAWN) { loseGame(); return false; }
  renderTop();
  return true;
}

function objectiveText() {
  const f = S.flags;
  if (f.lampLit) return '<b>The light burns!</b> The Cormorant is safe.';
  if (f.crankInstalled && f.wickIn && f.oilIn) return '<b>Light the lamp</b> — strike the flint.';
  if (f.doorUnlocked) return '<b>Up in the lamp room:</b> fit the crank, the wick, the oil — then light it.';
  if (f.crankTaken) return '<b>To the lighthouse:</b> unlock the tower door with the brass key.';
  if (f.keyGiven) return '<b>To the lighthouse:</b> the tower door, the brass key, the lamp room.';
  if (f.pipeTaken) return '<b>Give Bram his pipe</b> — he keeps his favours in brass.';
  if (S.inv.includes('lit-lantern')) return '<b>Into the Foggy Woods:</b> the hollow oak hides the lens crank.';
  if (S.inv.includes('lantern')) return '<b>Light the lantern:</b> oil and flint, from Wren at the chandler’s.';
  return '<b>Relight the lighthouse before dawn.</b> Find oil, flint, a wick and the lens crank.';
}

const HINTS = [
  (s) => !s.inv.includes('sea-glass') ? 'The dock: something glints in the wet sand near the water. Wren trades for sea-glass.' : null,
  (s) => !s.inv.includes('tide-chart') ? 'Read the notice board on the dock and take the tide chart — Wren wants proof you are a real apprentice.' : null,
  (s) => !s.inv.includes('lantern') ? 'The lantern hangs on the well in the Village Square. Take it.' : null,
  (s) => !s.inv.includes('oil') && !s.flags.hatchOiled ? 'Trade the sea-glass to Mistress Wren for oil. Oil also loosens the rusted hatch at the mill.' : null,
  (s) => !s.inv.includes('flint') ? 'Show Wren the tide chart and she will give you a flint.' : null,
  (s) => !s.flags.wheelFixed ? 'At the mill, tie your rope to the stuck waterwheel and haul — then the hatch can be opened.' : null,
  (s) => !s.flags.pipeTaken ? 'Oil the rusted hatch at the mill, then open it: Bram’s pipe is inside.' : null,
  (s) => !s.flags.keyGiven ? 'Give Bram his pipe. He keeps his favours in brass — the tower key.' : null,
  (s) => !s.inv.includes('lit-lantern') ? 'Combine the lantern with flint — but only once you carry oil too. Click the lantern in your satchel, then the flint.' : null,
  (s) => !s.flags.crankTaken ? 'With a lit lantern, look inside the hollow oak in the Foggy Woods.' : null,
  (s) => !s.inv.includes('wick') ? 'Aldous kept spare wicks in the drawer by the lighthouse door.' : null,
  (s) => !s.flags.doorUnlocked ? 'Unlock the tower door with the brass key, then climb to the lamp room.' : null,
  (s) => !s.flags.crankInstalled ? 'Fit the lens crank into the great lens.' : null,
  (s) => !s.flags.wickIn ? 'Fit the new wick into the lamp housing.' : null,
  (s) => !s.flags.oilIn ? 'Pour oil into the housing — the wick must be fitted first.' : null,
  () => 'Strike the flint on the lamp housing. Mind the clock.',
];
function giveHint() {
  if (S.won || S.lost) return;
  const hint = HINTS.map((fn) => fn(S)).find(Boolean) || 'Light the lamp before dawn.';
  S.hintsUsed += 1;
  narrate(`<b>Hint:</b> ${hint} <i>(−10 min)</i>`);
  advance(10);
}

// ---------------- rendering ----------------
function renderTop() {
  const c = $('#clock');
  c.textContent = `🕛 ${fmtClock(S.minutes)} · ${timeLeft()} min to dawn`;
  c.classList.toggle('late', timeLeft() <= 60);
  $('#objective').innerHTML = objectiveText();
  $('#btnHint').disabled = S.won || S.lost;
}
function renderScene() {
  const sc = SCENES[S.scene];
  document.querySelectorAll('#stage .hotspot').forEach((el) => el.remove());
  $('#scene').innerHTML = sc.svg;
  $('#sceneName').innerHTML = `${sc.name}<small>${sc.sub}</small>`;
  const exits = $('#exits');
  exits.innerHTML = '';
  sc.exits.filter((e) => !e.when || e.when(S)).forEach((e) => {
    const b = document.createElement('button');
    b.textContent = e.label;
    b.addEventListener('click', () => goScene(e.to));
    exits.appendChild(b);
  });
  sc.hotspots.forEach((h) => {
    const b = document.createElement('button');
    b.className = 'hotspot';
    b.dataset.hotspot = h.id;
    b.style.left = `${h.x}%`; b.style.top = `${h.y}%`;
    b.style.width = `${h.w}%`; b.style.height = `${h.h}%`;
    b.setAttribute('aria-label', h.label);
    b.innerHTML = `<span class="tag">${h.label}</span>`;
    b.addEventListener('click', () => clickHotspot(h.id));
    $('#stage').appendChild(b);
  });
}
function renderInv() {
  const wrap = $('#invItems');
  wrap.innerHTML = '';
  $('#invEmpty').style.display = S.inv.length ? 'none' : '';
  S.inv.forEach((id) => {
    const it = ITEMS[id];
    const b = document.createElement('button');
    b.className = 'inv' + (S.selected === id ? ' selected' : '');
    b.innerHTML = `<span class="ic">${it.icon}</span><span class="nm">${it.name}</span>`;
    b.title = S.selected === id ? 'Selected — click a thing in the world to use it, or another item to combine' : `Use ${it.name}`;
    b.addEventListener('click', () => clickInventory(id));
    wrap.appendChild(b);
  });
}
function renderAll() { renderTop(); renderScene(); renderInv(); }

function goScene(to) {
  if (S.won || S.lost || dialogNode) return;
  S.scene = to; S.selected = null;
  if (!advance(10)) return;
  narrate(`You make your way to ${SCENES[to].name}. <i>(−10 min)</i>`);
  renderAll();
}

// ---------------- interaction ----------------
function clickInventory(id) {
  if (S.won || S.lost || dialogNode) return;
  if (S.selected && S.selected !== id) {
    tryCombine(S.selected, id);
    return;
  }
  S.selected = S.selected === id ? null : id;
  if (S.selected) narrate(`<b>${ITEMS[id].name}</b> selected — click something in the world to use it, or click another item in your satchel to combine.`);
  else renderInv();
  renderInv();
}
function tryCombine(a, b) {
  const pair = [a, b].sort().join('+');
  const ok = pair === 'flint+lantern' || pair === 'flint+lit-lantern';
  if (!ok) { narrate(`Those two do not belong together.`); S.selected = null; renderInv(); return; }
  if (!S.inv.includes('oil')) {
    narrate('The lantern is dry — it needs oil first. Trade for oil at the chandler’s.'); S.selected = null; renderInv(); return;
  }
  removeItem(S, 'lantern'); takeItem(S, 'lit-lantern');
  S.selected = null;
  narrate('You fill the lantern from the flask, strike the flint — and light catches. The lantern burns warm and steady. The woods need not be so dark now. (+5 min)');
  advance(5); renderAll();
}
function clickHotspot(id) {
  if (S.won || S.lost || dialogNode) return;
  const act = ACTIONS[S.scene][id];
  if (!act) return;
  // Using a selected item on the hotspot.
  if (S.selected) {
    const item = S.selected;
    S.selected = null;
    const useFn = act.use && act.use[item];
    if (useFn) {
      const res = useFn(S);
      if (res === 'WIN') { winGame(); return; }
      narrate(res);
      advance(5); renderAll();
      return;
    }
    narrate(`The ${ITEMS[item].name.toLowerCase()} does nothing useful here.`);
    renderInv();
    return;
  }
  if (act.talk) { openDialog(act.talk); return; }
  if (act.take) {
    if (S.inv.includes(act.take)) { narrate('You already have that.'); return; }
    if (act.open) { const r = act.open(S); narrate(r || act.text); if (r) advance(5); renderAll(); return; }
    takeItem(S, act.take);
    if (act.extra) act.extra(S);
    narrate(act.text);
    advance(5); renderAll();
    return;
  }
  if (act.open) {
    const r = act.open(S);
    narrate(r || act.text);
    if (r && r !== act.text) advance(5);
    renderAll();
    return;
  }
  narrate(act.text);
  advance(act.cost || 2);
  renderAll();
}

// ---------------- dialogs ----------------
function openDialog(npc) {
  dialogNode = { npc, nodeId: DIALOGS[npc].start };
  advance(5);
  renderDialog();
}
function renderDialog() {
  const box = $('#dialog');
  if (!dialogNode) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  const dlg = DIALOGS[dialogNode.npc];
  const node = dlg.nodes[dialogNode.nodeId];
  box.classList.remove('hidden');
  box.innerHTML = `<div class="who">${node.who}</div><div class="line">${node.text}</div><div class="choices"></div>`;
  const wrap = box.querySelector('.choices');
  node.choices.filter((c) => !c.when || c.when(S)).forEach((c) => {
    const b = document.createElement('button');
    b.textContent = c.label;
    b.addEventListener('click', () => {
      if (c.do) c.do(S);
      if (c.goto) { dialogNode.nodeId = c.goto; renderDialog(); }
      else { dialogNode = null; renderDialog(); narrate('The conversation ends. The night goes on.'); advance(0); }
      renderAll();
    });
    wrap.appendChild(b);
  });
}

// ---------------- save / load ----------------
const SAVE_KEY = 'merrow-save-v1';
const AUTO_KEY = 'merrow-autosave-v1';
function saveGame(key) {
  try { localStorage.setItem(key, JSON.stringify(S)); return true; } catch { return false; }
}
function loadGame(key) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
function autosave() { saveGame(AUTO_KEY); }

// ---------------- title & endings ----------------
function showTitle() {
  const save = loadGame(SAVE_KEY) || loadGame(AUTO_KEY);
  const card = $('#overlayCard');
  card.innerHTML = `
    <h1>THE LAST LIGHT<br>OF MERROW</h1>
    <h2>A point-and-click adventure — one night, one lighthouse, one ship at dawn.</h2>
    <p>You are Pip, apprentice to the vanished Keeper Aldous. The lamp is dark, the mail ship
    <i>Cormorant</i> arrives at dawn, and the night is yours: <b>6 hours</b>, <b>7 rooms</b>,
    <b>3 keepers</b> to talk to, <b>12 things</b> to carry, <b>6 puzzles</b> chained end to end —
    and a clock that never stops. Click to look, take and talk. Click an item in your satchel,
    then click the world, to use it. Combine items in the satchel. Ask for a hint if you are stuck —
    it costs 10 minutes of the night.</p>
    <button class="big" id="btnNew">Begin the night</button>
    ${save ? '<button class="ghost" id="btnContinue">Continue — ' + fmtClock(save.minutes) + ', ' + (save.inv || []).length + ' items carried</button>' : ''}
    <button class="ghost" id="btnHow">How to play</button>`;
  $('#overlay').classList.remove('hidden');
  $('#btnNew').addEventListener('click', () => { S = freshState(); $('#overlay').classList.add('hidden'); narrate('Midnight. The lamp is dark, and somewhere out on the black water, the Cormorant is coming. You have until dawn.'); renderAll(); });
  const cont = $('#btnContinue');
  if (cont) cont.addEventListener('click', () => { const s = loadGame(SAVE_KEY) || loadGame(AUTO_KEY); if (s) { S = s; S.selected = null; } $('#overlay').classList.add('hidden'); narrate('The night resumes where you left it. The clock has not waited — but then, it never does.'); renderAll(); });
  $('#btnHow').addEventListener('click', () => {
    card.innerHTML = `<h1>HOW TO PLAY</h1>
      <p>• <b>Click</b> anything in the scene to look at it, take it, or talk to it.<br>
      • <b>Exits</b> (top right) move between rooms — each move costs 10 minutes.<br>
      • <b>Satchel</b> (bottom): click an item to select it, then click the world to use it there.<br>
      • Click a <b>second item</b> in the satchel to combine the two.<br>
      • <b>Hint</b> costs 10 minutes. <b>Save</b> keeps your night. The <b>eye</b> reveals every clickable spot.<br>
      • Dawn comes at <b>6:00 AM</b>. Light the lamp before then — or the Cormorant finds the rocks.</p>
      <button class="big" id="btnBack">Back</button>`;
    $('#btnBack').addEventListener('click', showTitle);
  });
}
function endStats() {
  const mins = Math.max(0, DAWN - S.minutes);
  return `<div class="stats">Time to spare: <b>${mins} minutes</b> · Actions taken: <b>${S.actions}</b> · Hints used: <b>${S.hintsUsed}</b> · Items carried: <b>${S.inv.length}</b></div>`;
}
function winGame() {
  S.won = true;
  autosave();
  const card = $('#overlayCard');
  card.innerHTML = `
    <h1>THE LIGHT BURNS</h1>
    <h2>The lamp turns, the beam sweeps the black water — and the Cormorant answers with her horn.</h2>
    <p>You wind the crank, the lens turns, and the light goes out across the bay like a held breath
    finally let go. Far below, the village wakes to a gold road on the water. Somewhere, a keeper
    who walked away is smiling — or would be, if he could see it. You did it, Pip. The night is yours.</p>
    ${endStats()}
    <button class="big" id="btnAgain">Play again</button>`;
  $('#overlay').classList.remove('hidden');
  $('#btnAgain').addEventListener('click', () => { S = freshState(); $('#overlay').classList.add('hidden'); renderAll(); });
  narrate('<b>The light burns!</b> The Cormorant is safe.');
  renderAll();
}
function loseGame() {
  S.lost = true;
  autosave();
  const card = $('#overlayCard');
  card.innerHTML = `
    <h1>DAWN BREAKS DARK</h1>
    <h2>6:00 AM. The Cormorant’s horn sounds — once, twice — and then the rocks answer.</h2>
    <p>The sun comes up on a lighthouse that never woke. The ship turns back to sea, if she can,
    and the village will talk about this night for a generation. But nights, unlike ships, can be
    lived again. Your last save is waiting.</p>
    ${endStats()}
    <button class="big" id="btnRetry">Try the night again</button>
    <button class="ghost" id="btnRestart">Start over from midnight</button>`;
  $('#overlay').classList.remove('hidden');
  $('#btnRetry').addEventListener('click', () => {
    const s = loadGame(AUTO_KEY);
    if (s && s.minutes < DAWN) { S = s; S.lost = false; S.minutes = Math.max(0, s.minutes - 10); }
    else S = freshState();
    S.selected = null; $('#overlay').classList.add('hidden'); narrate('The night rewinds. Ten minutes back — spend them better.'); renderAll();
  });
  $('#btnRestart').addEventListener('click', () => { S = freshState(); $('#overlay').classList.add('hidden'); renderAll(); });
  renderAll();
}

// ---------------- wiring & screenshots ----------------
$('#btnHint').addEventListener('click', giveHint);
$('#btnSpots').addEventListener('click', () => document.body.classList.toggle('show-hotspots'));
$('#btnSave').addEventListener('click', () => { if (saveGame(SAVE_KEY)) toast('Night saved.'); else toast('Could not save.'); });
$('#btnMenu').addEventListener('click', showTitle);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dialogNode) { dialogNode = null; renderDialog(); } });

// ?shot=cover|dock|market|lamp — fixed states for screenshots / playtests.
function applyShot() {
  const q = new URLSearchParams(location.search);
  const shot = q.get('shot');
  if (!shot) return false;
  if (shot === 'cover') { showTitle(); renderAll(); return true; } // title screen stays up
  const setups = {
    dock: () => { S.scene = 'dock'; },
    market: () => { S.scene = 'market'; S.inv = ['sea-glass', 'tide-chart', 'lantern']; S.minutes = 45; },
    woods: () => { S.scene = 'woods'; S.inv = ['lit-lantern', 'flint']; S.minutes = 150; },
    lamp: () => {
      S.scene = 'lamp'; S.minutes = 280;
      S.inv = ['flint', 'oil', 'wick'];
      S.flags = { wheelFixed: true, hatchOiled: true, pipeTaken: true, keyGiven: true, doorUnlocked: true, crankTaken: true, crankInstalled: true, readLogbook: true };
    },
  };
  const fn = setups[shot];
  if (!fn) return false;
  fn();
  $('#overlay').classList.add('hidden');
  narrate('A moment from the night, held still for the record.');
  renderAll();
  return true;
}

// Debug hooks for the automated playtest (not part of the game UI).
window.__merrow = {
  get state() { return S; },
  clickHotspot, clickInventory, goScene, giveHint,
  setState(ns) { S = ns; renderAll(); },
  dialog(choiceLabel) {
    const btns = [...document.querySelectorAll('#dialog .choices button')];
    const b = btns.find((x) => x.textContent.includes(choiceLabel));
    if (!b) throw new Error(`dialog choice not found: ${choiceLabel}`);
    b.click();
  },
};

const shot = applyShot();
if (!shot) { showTitle(); renderAll(); }
else if (new URLSearchParams(location.search).get('shot') !== 'cover') { /* already rendered */ }
else { renderAll(); }
