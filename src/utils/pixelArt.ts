// Authentic 16-bit pixel-art matrix sprites & cached offscreen canvas generator
// Every sprite uses crisp black outlines ('k') and multi-tone shading matching the original aesthetic.

export type PixelGrid = string[];

export const BASE_PALETTE: Record<string, string> = {
  '.': '',
  k: '#0B0D17', // crisp dark outline
  w: '#FFFFFF',
  l: '#E2E8F0', // light steel
  s: '#94A3B8', // steel shadow
  d: '#475569', // dark slate
  n: '#1E293B', // navy dark
  // Hero & warm leather
  h: '#FFFBEB', // cream hood highlight
  H: '#FDE68A', // hood mid
  g: '#D97706', // hood/gold shadow
  p: '#FDBA74', // skin
  P: '#EA8C55', // skin shadow
  e: '#22C55E', // bright green eyes
  b: '#9A4D22', // warm brown leather
  B: '#6B3112', // dark brown leather
  t: '#451A03', // deepest brown
  // Gold & Amber
  y: '#FEF08A', // pale gold
  Y: '#FACC15', // bright gold
  o: '#F59E0B', // amber
  O: '#B45309', // deep orange/amber
  // Reds & Crimson
  r: '#FCA5A5', // light red
  R: '#EF4444', // red
  D: '#B91C1C', // dark red
  m: '#7F1D1D', // maroon
  // Blues & Cyan
  c: '#BAE6FD', // ice cyan
  C: '#38BDF8', // sky cyan
  u: '#2563EB', // cobalt blue
  U: '#1E3A8A', // deep blue
  // Purples & Magenta
  v: '#F0ABFC', // light magenta
  V: '#C084FC', // purple
  M: '#9333EA', // deep purple
  // Greens
  a: '#BBF7D0', // mint highlight
  A: '#4ADE80', // bright green
  G: '#16A34A', // forest green
  E: '#14532D', // dark green
};

export const SPRITE_GRIDS: Record<string, PixelGrid> = {
  // 20x20 Hero Portrait matching IMG_0625 / IMG_0629 / IMG_0658
  hero_portrait: [
    '......kkkkkkk.......',
    '.....khhhhhhhkk.....',
    '....khhHHHHHHHhk....',
    '...khHkkkkkkkkHhk...',
    '...khkppppppppkhk...',
    '...kHkpePppPepkHk...',
    '...kpkppppppppkpk...',
    '..kbbkpPPppPPpkbbk..',
    '..kbBkkbbbbbbkkBbk..',
    '.kbbBBBbbbbbbBBBbk..',
    '.kbkbbbYYYYYYbbkbk..',
    '.kbkbkkkkkkkkkkkbk..',
    'kwwwwwwwwwwwwwwwkYYk',
    'klllllllllllllllkbbk',
    '.kkkkkkkkkkkkkkokbbk',
    '...kbBBBBBBBBBbkBbk.',
    '...kbBkkkkkkkBbkBk..',
    '...kbbk.....kbbkk...',
    '...kttk.....kttk....',
    '...kkk.......kkk....',
  ],

  // 16x16 In-Dungeon Hero
  hero_mini: [
    '.....kkkkkk.....',
    '....khhHHHHk....',
    '...kHkkkkkkHk...',
    '...khkpepekHk...',
    '...kHkppppkHk...',
    '..kbbkbbbbkbbk..',
    '..kbBbbYYbbBbk..',
    '.kbbBbbbbbbBbbk.',
    'kwwwwwwwwwwwwkYk',
    'kllllllllllllkbk',
    '.kkkkkkkkkkkkkk.',
    '...kbbbbbbbbk...',
    '...kbBkkkkBbk...',
    '...kbbk..kbbk...',
    '...kttk..kttk...',
    '...kkk....kkk...',
  ],

  // Enemies (16x16)
  slime: [
    '................',
    '................',
    '......kkkk......',
    '....kkAAAAkk....',
    '...kAAaAAAAAkk..',
    '..kAAaAAGGGAAk..',
    '..kAAGGGGGGAAk..',
    '.kAAGkAGGkAGGk..',
    '.kAAGGAGGGAGGk..',
    '.kGGGGGGGGGGGk..',
    '.kGEEEEEEEEEGk..',
    '..kkkkkkkkkkk...',
    '................',
    '................',
    '................',
    '................',
  ],

  imp: [
    '...kk......kk...',
    '..kRkk....kkRk..',
    '..kRRkkkkkkRRk..',
    '...kRRRRRRRRk...',
    '..kRRyRkRyRRRk..',
    '.kDRRRRRRRRRRDk.',
    'kDDRRkkkkkkRRDDk',
    'kDkRRRRRRRRRRkDk',
    '.kkDRRYYYYRRDkk.',
    '...kRRRRRRRRk...',
    '...kDDkkkkDDk...',
    '...kDDk..kDDk...',
    '..kDDk....kDDk..',
    '..kkk......kkk..',
    '................',
    '................',
  ],

  skeleton: [
    '.....kkkkkk.....',
    '....kwwwwwwk....',
    '...kwwwwwwwwk...',
    '...kwwkkwwkkwk..',
    '...kwwkkwwkkwk..',
    '....kwwwwwwk....',
    '....kwkwkwkk....',
    '...kkllllllkk...',
    '..klkwwkkwwklk..',
    '..kskwwkkwwksk..',
    '..kskllllllksk..',
    '...kskkwwkksk...',
    '....kll..llk....',
    '....kss..ssk....',
    '...kssk..kssk...',
    '...kkk....kkk...',
  ],

  orc: [
    '....kkkkkkkk....',
    '...kGGGGGGGGk...',
    '..kGGkGGGGkGGk..',
    '..kGGrGGGGrrGk..',
    '..kGGGGGGGGGGk..',
    '..kwGGkGGkGGwk..',
    '..kGGGGGGGGGGk..',
    '.kbbGGGGGGGGbbk.',
    '.kbBbbYYYYbbBbk.',
    'kbbBbbbbbbbbBbbk',
    'kskbbBbbbbBbbksk',
    '.kk.kbbbbbbk.kk.',
    '....kBBkkBBk....',
    '...kBBk..kBBk...',
    '...kttk..kttk...',
    '...kkk....kkk...',
  ],

  boss_demon: [
    '..kk........kk..',
    '.kYYk......kYYk.',
    '.kYYkk....kkYYk.',
    '..kRRkkkkkkRRk..',
    '..kRRRRRRRRRRk..',
    '.kRRyRRkkRRyRRk.',
    '.kRRRRRRRRRRRRk.',
    'kDDRRkkwwkkRRDDk',
    'kDRRYYYYYYYYRRDk',
    'kDRRRDDDDDDRRRDk',
    'kskDDDDDDDDDDksk',
    'kskDDkYYYYkDDksk',
    '.kkDDk....kDDkk.',
    '..kDDk....kDDk..',
    '.kmmk......kmmk.',
    '.kkk........kkk.',
  ],

  boss_warlord: [
    '....kkkkkkkk....',
    '...kssssssssk...',
    '..kssddddddssk..',
    '..ksdkRkkRkdsk..',
    '..kssddddddssk..',
    '.kdddYYYYYYdddk.',
    'kddddsddddsddddk',
    'kssddsddddsddssk',
    'kskddYYYYYYddksk',
    'kskddddddddddksk',
    '.kkddkddddkddkk.',
    '..kddk....kddk..',
    '..kssk....kssk..',
    '.ksssk....ksssk.',
    '.kkkk......kkkk.',
    '................',
  ],

  boss_pharaoh: [
    '.....kkkkkk.....',
    '....kYYYYYYk....',
    '...kYYuuuuYYk...',
    '..kYYuYYYYuYYk..',
    '..kYuukppkuYYk..',
    '..kYukpeepkuYk..',
    '..kYukkppkkuYk..',
    '.kYYuYYYYYYuYYk.',
    '.kYuuVVVVVVuuYk.',
    '..kYYVVYYVVYYk..',
    '..kYYVVVVVVYYk..',
    '...kYYYYYYYYk...',
    '...kYYk..kYYk...',
    '...kssk..kssk...',
    '..kssk....kssk..',
    '..kkk......kkk..',
  ],

  // Weapons (16x16)
  wpn_summon: [
    '............kkkk',
    '...........kCCvk',
    '..........kCVvCk',
    '.........kCVvCk.',
    '........kCVvCk..',
    '.......kCVvCk...',
    '..kk..kCVvCk....',
    '.kYYkkCVvCk.....',
    '..kYYYYYCk......',
    '..kYYkYYk.......',
    '.kbBk.kYYk......',
    'kbBk...kk...kVk.',
    'kBk........kVvVk',
    'kk..........kVk.',
    '................',
    '................',
  ],

  wpn_oath: [
    '............kkkk',
    '...........kwwwk',
    '..........kwCCwk',
    '.........kwCCwk.',
    '........kwCCwk..',
    '.......kwCCwk...',
    '..kk..kwCCwk....',
    '.kYYkkwCCwk.....',
    '..kYYYYYwk......',
    '..kYYkYYk.......',
    '.kUuk.kYYk......',
    'kUuk...kk.......',
    'kUk.............',
    'kk..............',
    '................',
    '................',
  ],

  wpn_acid: [
    '................',
    '........kkkkk...',
    '.......kAAAAAk..',
    '......kAAaaaAAk.',
    '.....kAAaAGGAAk.',
    '.....kAAGGGGGk..',
    '......kkGGGGk...',
    '......kbBkkk....',
    '.....kbBk.......',
    '....kbBk........',
    '...kbBk.........',
    '..kbBk..........',
    '.kbBk...........',
    '.kkk............',
    '................',
    '................',
  ],

  wpn_eye: [
    '............kkkk',
    '...........kYYCk',
    '..........kYCCYk',
    '.........kYCCYk.',
    '........kYCCYk..',
    '.......kYCCYk...',
    '..kk..kYCCYk....',
    '.kYYkkYCCYk.....',
    '..kYYYoYYk......',
    '..kYYkYYk.......',
    '.knnk.kYYk......',
    'knnk...kk.......',
    'knk.............',
    'kk..............',
    '................',
    '................',
  ],

  wpn_bloodaxe: [
    '................',
    '.......kkkkkk...',
    '......kllllRRk..',
    '.....kllssRRRRk.',
    '.....klsddRRRRk.',
    '.....kkddDRRRk..',
    '......kbBkkkk...',
    '.....kbBk.......',
    '....kbBk........',
    '...kbBk.........',
    '..kbBk..........',
    '.kbBk...........',
    '.kBk............',
    '.kk.............',
    '................',
    '................',
  ],

  wpn_heart: [
    '............kkkk',
    '...........kVVMk',
    '..........kVvVMk',
    '.........kVvVMk.',
    '........kVvVMk..',
    '.......kVvVMk...',
    '..kk..kVvVMk....',
    '.kAAkkVvVMk.....',
    '..kAAVVVMk......',
    '..kAAkAAk.......',
    '.knnk.kAk.......',
    'knnk...k........',
    'knk.............',
    'kk..............',
    '................',
    '................',
  ],

  wpn_sprint: [
    '............kkkk',
    '...........kCCwk',
    '..........kCCCwk',
    '.........kCCowk.',
    '........kCCowk..',
    '.......kCRowk...',
    '..kk..kCRowk....',
    '.ksskkCRowk.....',
    '..ksssCCwk......',
    '..ksskssk.......',
    '.kUuk.ksk.......',
    'kUuk...k........',
    'kUk.............',
    'kk..............',
    '................',
    '................',
  ],

  wpn_dagger: [
    '................',
    '..........kkkk..',
    '.........kllwk..',
    '........kllswk..',
    '.......kllswk...',
    '......kllswk....',
    '..kk.kllswk.....',
    '.kssklswkk......',
    '..kssskk........',
    '..ksksk.........',
    '.kbBk.k.........',
    'kbBk............',
    'kBk.............',
    'kk..............',
    '................',
    '................',
  ],

  // Armors (16x16)
  arm_multihit: [
    '..kkkkkkkkkkkk..',
    '.kssddddddddssk.',
    'ksddllllllllldsk',
    'ksdlssRRRRssldsk',
    'kkdlssRYYRssldkk',
    '.kdlssRRRRssldk.',
    '.kdllsssssslllk.',
    '.kddddkkkkddddk.',
    '.kddddCCCCddddk.',
    '.kddddddddddddk.',
    '..kddddddddddk..',
    '..kddkkkkkkddk..',
    '..kddk....kddk..',
    '..kkk......kkk..',
    '................',
    '................',
  ],

  arm_forest: [
    '..kkkkkkkkkkkk..',
    '.kGGaaaaaaaaGGk.',
    'kGaAGGGaaGGGaAGk',
    'kGaAGGGGGGGGaAGk',
    'kkGGGGGaaGGGGGkk',
    '.kGGGGaYYaGGGGk.',
    '.kGGGGGaaGGGGGk.',
    '.kGGGGEEEEGGGGk.',
    '.kGEEEEEEEEEEGk.',
    '.kGEEEEEEEEEEGk.',
    '..kGEEEEEEEEGk..',
    '..kEEkkkkkkEEk..',
    '..kEEk....kEEk..',
    '..kkk......kkk..',
    '................',
    '................',
  ],

  arm_crimson: [
    '..kkkkkkkkkkkk..',
    '.kDDRRRRRRRRDDk.',
    'kDRRRppppppRRRDk',
    'kDRRRpRRRRpRRRDk',
    'kkDRRRRRRRRRRDkk',
    '.kDRRYYYYYYRRDk.',
    '.kDRRmmmmmmRRDk.',
    '.kDmmmmmmmmmmDk.',
    '.kDmmmmmmmmmmDk.',
    '.kDmmmmmmmmmmDk.',
    '..kmmmmmmmmmmk..',
    '..kmmkkkkkkmmk..',
    '..kmmk....kmmk..',
    '..kkk......kkk..',
    '................',
    '................',
  ],

  arm_siren: [
    '..kkkkkkkkkkkk..',
    '.kCCccccccccCCk.',
    'kCccVVVVVVVVccCk',
    'kCcVVwwwwwwVVcCk',
    'kkcVVwCCCCwVVckk',
    '.kcVVwwwwwwVVck.',
    '.kccVVVVVVVVcck.',
    '.kCCccccccccCCk.',
    '.kCCuCCCCCCuCCk.',
    '.kCCuuuuuuuuCCk.',
    '..kCuuuuuuuuCk..',
    '..kuukkkkkkuuk..',
    '..kuuk....kuuk..',
    '..kkk......kkk..',
    '................',
    '................',
  ],

  arm_silver: [
    '..kkkkkkkkkkkk..',
    '.kllwwwwwwwwllk.',
    'klwwllllllllwwlk',
    'klwlCCCCCCCClwlk',
    'kklwCCwwwwCCwlkk',
    '.klwCCCCCCCCwlk.',
    '.kllwwwwwwwwllk.',
    '.kssllllllllssk.',
    '.kssddddddddssk.',
    '.kssddddddddssk.',
    '..kddddddddddk..',
    '..kddkkkkkkddk..',
    '..kddk....kddk..',
    '..kkk......kkk..',
    '................',
    '................',
  ],

  arm_leather: [
    '..kkkkkkkkkkkk..',
    '.kbbbbbbbbbbbbk.',
    'kbbBBBBBBBBBBbbk',
    'kbbBYYYYYYYYBbbk',
    'kkbBBBBBBBBBBbkk',
    '.kbbBBBBBBBBbbk.',
    '.kbbBBBBBBBBbbk.',
    '.kbbBttttttBbbk.',
    '.kbbBttttttBbbk.',
    '.kbbBttttttBbbk.',
    '..kttttttttttk..',
    '..kttkkkkkkttk..',
    '..kttk....kttk..',
    '..kkk......kkk..',
    '................',
    '................',
  ],

  // Rings (16x16)
  rng_rebirth: [
    '......kkkk......',
    '.....kCCCCk.....',
    '....kCCwwCCk....',
    '....kCCwwCCk....',
    '.....kCCCCk.....',
    '...kkkYYYYkkk...',
    '..kYYoYYYYoYYk..',
    '.kYYokkkkkkoYYk.',
    '.kYok......koYk.',
    '.kYok......koYk.',
    '.kYYok....koYYk.',
    '..kYYkkkkkkYYk..',
    '...kYYYYYYYYk...',
    '....kkkkkkkk....',
    '......kVvk......',
    '.......kk.......',
  ],

  rng_typhoon: [
    '......kkkk......',
    '.....kCCCCk.....',
    '....kCuwwuCk....',
    '.....kCCCCk.....',
    '...kkkYYYYkkk...',
    '..kYYoYYYYoYYk..',
    '.kYYokkkkkkoYYk.',
    '.kYok......koYk.',
    '.kYok......koYk.',
    '.kYYok....koYYk.',
    '..kYYkkkkkkYYk..',
    '...kYYYYYYYYk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
  ],

  rng_regen: [
    '......kkkk......',
    '.....kAAAAk.....',
    '....kAawwaAk....',
    '.....kAAAAk.....',
    '...kkkYYYYkkk...',
    '..kYYoYYYYoYYk..',
    '.kYYokkkkkkoYYk.',
    '.kYok......koYk.',
    '.kYok......koYk.',
    '.kYYok....koYYk.',
    '..kYYkkkkkkYYk..',
    '...kYYYYYYYYk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
  ],

  rng_poison: [
    '......kkkk......',
    '.....kVVVVk.....',
    '....kVAwwAVk....',
    '.....kVVVVk.....',
    '...kkksssskkk...',
    '..kssddddddssk..',
    '.kssdkkkkkkdssk.',
    '.ksdk......kdsk.',
    '.ksdk......kdsk.',
    '.kssdk....kdssk.',
    '..ksskkkkkkssk..',
    '...kssssssssk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
  ],

  rng_fireice: [
    '......kkkk......',
    '.....kRRRRk.....',
    '....kRoCCoRk....',
    '.....kCCCCk.....',
    '...kkkYYYYkkk...',
    '..kYYoYYYYoYYk..',
    '.kYYokkkkkkoYYk.',
    '.kYok......koYk.',
    '.kYok......koYk.',
    '.kYYok....koYYk.',
    '..kYYkkkkkkYYk..',
    '...kYYYYYYYYk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
  ],

  // Potions & Items (16x16)
  pot_hp: [
    '......kkkk......',
    '.....koOOok.....',
    '.....kllllk.....',
    '......kllk......',
    '....kkllllkk....',
    '...kRRRRRRRRk...',
    '..kRrRRRRRRRRk..',
    '..kRrRRRRRRRRk..',
    '..kRRRRRRRRDDk..',
    '..kRRRRRRDDDDk..',
    '..kRRDDDDDDDDk..',
    '...kDDDDDDDDk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
  ],

  pot_mp: [
    '......kkkk......',
    '.....koOOok.....',
    '.....kllllk.....',
    '......kllk......',
    '....kkllllkk....',
    '...kCCCCCCCCk...',
    '..kCcCCCCCCCCk..',
    '..kCcCCCCuuuuk..',
    '..kCCCCuuuuuuk..',
    '..kCCuuuuuUUUk..',
    '..kCCuuuuUUUUk..',
    '...kUUUUUUUUk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
  ],

  pot_tp: [
    '......kkkk......',
    '.....kssssk.....',
    '.....kwwwwk.....',
    '......kwwk......',
    '....kkwwwwkk....',
    '...kwwwwwwwwk...',
    '..kwwYYYYYYwwk..',
    '..kwwYYYYooowk..',
    '..kwwwwwYYYYwk..',
    '..kllllwwwwllk..',
    '..kllllllllllk..',
    '...kssssssssk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
  ],

  beer: [
    '....kkkkkkk.....',
    '...kwwwwwwwk....',
    '..kwwwwwwwwwk...',
    '..kwwYYYYwwwk...',
    '..kYYoYYYoYYkkkk',
    '..kYYoYYYoYYkYYk',
    '..kYYoYYYoYYkYYk',
    '..kYYoYYYoYYkYYk',
    '..kYYoYYYoYYkYYk',
    '..kYYoYYYoYYkkkk',
    '..kYYoYYYoYYk...',
    '..kYYoYYYoYYk...',
    '..kOOOOOOOOOk...',
    '...kkkkkkkkk....',
    '................',
    '................',
  ],

  coin: [
    '.....kkkkk......',
    '....kYYYYYk.....',
    '...kYYyYYoYk....',
    '...kYYyYYoYk....',
    '..kkYYYYYoYk....',
    '.kYYkYYYYoYk....',
    'kYYyYkYYYoYk....',
    'kYYyYkYYkkkkk...',
    'kYYyYkYkYYYYYk..',
    'kYYyYkYkYYyYoYk.',
    '.kYYokYkYYyYoYk.',
    '..kkkk.kYYYYoYk.',
    '.......kOOOOOOk.',
    '........kkkkkk..',
    '................',
    '................',
  ],

  statue: [
    '.....kkkkkk.....',
    '....kCCCCCCk....',
    '...kCCwwwwCCk...',
    '...kCCkCCkCCk...',
    '....kCCCCCCk....',
    '...kksssssskk...',
    '..kssCCCCCCssk..',
    '..kssCCCCCCssk..',
    '...kssssssssk...',
    '...kssddddssk...',
    '..kssddddddssk..',
    '..kddddddddddk..',
    '.kddddddddddddk.',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
  ],

  portal: [
    '....kkkkkkkk....',
    '..kkCCCCCCCCkk..',
    '.kCCuuuuuuuuCCk.',
    '.kCuuwwwwwwuuCk.',
    'kCuwwCCCCCCwwuCk',
    'kCuwCCuuuuCCwuCk',
    'kCuwCuukkuuCwuCk',
    'kCuwCuukkuuCwuCk',
    'kCuwCCuuuuCCwuCk',
    'kCuwwCCCCCCwwuCk',
    '.kCuuwwwwwwuuCk.',
    '.kCCuuuuuuuuCCk.',
    '..kkCCCCCCCCkk..',
    '....kkkkkkkk....',
    '................',
    '................',
  ],

  book: [
    '...kkkkkkkkkk...',
    '..kYYYYYYYYYYk..',
    '.kYbbbbbbbbbbYk.',
    '.kYbbwwwwwwbbYk.',
    '.kYbbwsssswbbYk.',
    '.kYbbwwwwwwbbYk.',
    '.kYbbwsssswbbYk.',
    '.kYbbwwwwwwbbYk.',
    '.kYbbbbbbbbbbYk.',
    '.kYbbbbbbbbbbYk.',
    '..kYYYYYYYYYYk..',
    '..kYYbbbbbbYYk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
  ],

  scroll: [
    '...kkkkkkkkkk...',
    '..kYYYYYYYYYYk..',
    '..kYYwwwwwwYYk..',
    '...kwwwwwwwwk...',
    '...kwwsssswwk...',
    '...kwwwwwwwwk...',
    '...kwwsssswwk...',
    '...kwwwwwwwwk...',
    '...kwwsssswwk...',
    '..kYYwwwwwwYYk..',
    '..kYYYYYYYYYYk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
    '................',
  ],

  gate: [
    '..kkkkkkkkkkkk..',
    '.kssddddddddssk.',
    'ksddddddddddddsk',
    'ksddkkkkkkkkddsk',
    'ksdkYYYYYYYYkdsk',
    'ksdkYooYYooYkdsk',
    'ksdkYoRRRRoYkdsk',
    'ksdkYoRRRRoYkdsk',
    'ksdkYoRRRRoYkdsk',
    'ksdkYoRRRRoYkdsk',
    'ksdkYoRRRRoYkdsk',
    'ksdkkkkkkkkkkdsk',
    'kssssssssssssssk',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
  ],

  chest: [
    '................',
    '................',
    '..kkkkkkkkkkkk..',
    '.kbbbbbbbbbbbbk.',
    'kbbYYYYbbYYYYbbk',
    'kbbbbbbbbbbbbbbk',
    'kYYYYYYYYYYYYYYk',
    'kbBBBBYwwYBBBBbk',
    'kbBBBBYYYYBBBBbk',
    'kbBBBBBBBBBBBBbk',
    'kbbbbbbbbbbbbbbk',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
    '................',
    '................',
  ],
};

export function resolveSpriteKey(spriteKey: string): string {
  if (spriteKey === 'hero') return 'hero_portrait';
  if (spriteKey === 'wpn_gambler' || spriteKey === 'wpn_icedagger' || spriteKey === 'wpn_short') {
    return 'wpn_dagger';
  }
  if (spriteKey === 'wpn_heart') return 'wpn_heart';
  if (spriteKey === 'wpn_sprint') return 'wpn_sprint';
  if (SPRITE_GRIDS[spriteKey]) return spriteKey;
  return 'chest';
}

export function getPaletteForSprite(spriteKey: string, costume?: string): Record<string, string> {
  const pal = { ...BASE_PALETTE };
  if (spriteKey === 'hero' || spriteKey === 'hero_portrait' || spriteKey === 'hero_mini') {
    if (costume === 'tavern') {
      pal.h = '#FFFFFF';
      pal.H = '#FEF3C7';
      pal.b = '#D97706';
      pal.B = '#92400E';
    } else if (costume === 'shadow') {
      pal.h = '#A78BFA';
      pal.H = '#4C1D95';
      pal.b = '#312E81';
      pal.B = '#1E1B4B';
    } else if (costume === 'paladin') {
      pal.h = '#FEF08A';
      pal.H = '#FACC15';
      pal.b = '#3B82F6';
      pal.B = '#1D4ED8';
    }
  } else if (spriteKey === 'wpn_icedagger') {
    pal.l = '#BAE6FD';
    pal.s = '#38BDF8';
  } else if (spriteKey === 'wpn_gambler') {
    pal.l = '#FEF08A';
    pal.s = '#F59E0B';
  }
  return pal;
}

const canvasCache = new Map<string, HTMLCanvasElement>();

/**
 * Returns a cached offscreen HTMLCanvasElement containing crisp pixel art at scale=1 (16x16 or 20x20)
 * ready for ctx.drawImage(sprite, x, y, w, h) with imageSmoothingEnabled = false.
 */
export function getCachedSpriteCanvas(spriteKey: string, costume?: string): HTMLCanvasElement {
  const cacheKey = `${spriteKey}__${costume || 'default'}`;
  const existing = canvasCache.get(cacheKey);
  if (existing) return existing;

  const resolved = resolveSpriteKey(spriteKey);
  const grid = SPRITE_GRIDS[resolved] || SPRITE_GRIDS.chest;
  const pal = getPaletteForSprite(spriteKey, costume);

  const h = grid.length;
  const w = grid[0]?.length || 16;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        const col = pal[ch];
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  canvasCache.set(cacheKey, c);
  return c;
}
