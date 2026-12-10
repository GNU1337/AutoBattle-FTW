import { StageNodeDef, TraitNodeDef, WeaponType } from '../types/game';

export const ZONE_1_STAGES: StageNodeDef[] = [
  {
    id: '1-1',
    zone: 1,
    label: '1-1',
    recommendedLevel: 1,
    requires: [],
    environmentTraits: ['Swamp'],
    mapPos: { x: 50, y: 84 },
  },
  {
    id: '1-2',
    zone: 1,
    label: '1-2',
    recommendedLevel: 4,
    requires: ['1-1'],
    environmentTraits: ['Swamp', 'Spikes'],
    mapPos: { x: 50, y: 69 },
  },
  {
    id: '1-3a',
    zone: 1,
    label: '1-3a',
    recommendedLevel: 8,
    requires: ['1-2'],
    environmentTraits: ['Dark'],
    mapPos: { x: 28, y: 53 },
  },
  {
    id: '1-3b',
    zone: 1,
    label: '1-3b',
    recommendedLevel: 9,
    isSpecial: true,
    requires: ['1-2'],
    environmentTraits: ['Swamp', 'Frenzy'],
    mapPos: { x: 72, y: 53 },
  },
  {
    id: '1-4a',
    zone: 1,
    label: '1-4a',
    recommendedLevel: 13,
    requires: ['1-3a'],
    environmentTraits: ['Swamp', 'Dark'],
    mapPos: { x: 28, y: 36 },
  },
  {
    id: '1-4b',
    zone: 1,
    label: '1-4b',
    recommendedLevel: 14,
    requires: ['1-3b'],
    environmentTraits: ['Spikes', 'Dark'],
    mapPos: { x: 72, y: 36 },
  },
  {
    id: '1-5',
    zone: 1,
    label: '1-5',
    recommendedLevel: 18,
    isBoss: true,
    bossName: 'Demon King Malakor',
    requires: ['1-4a', '1-4b'],
    environmentTraits: ['Dark', 'Frenzy'],
    mapPos: { x: 50, y: 17 },
  },
];

export const ZONE_2_STAGES: StageNodeDef[] = [
  {
    id: '2-1',
    zone: 2,
    label: '2-1',
    recommendedLevel: 20,
    isSpecial: true,
    requires: ['1-5'],
    environmentTraits: ['Spikes'],
    mapPos: { x: 50, y: 84 },
  },
  {
    id: '2-2',
    zone: 2,
    label: '2-2',
    recommendedLevel: 24,
    requires: ['2-1'],
    environmentTraits: ['Swamp', 'Frenzy'],
    mapPos: { x: 50, y: 69 },
  },
  {
    id: '2-3a',
    zone: 2,
    label: '2-3a',
    recommendedLevel: 28,
    requires: ['2-2'],
    environmentTraits: ['Spikes', 'Dark'],
    mapPos: { x: 28, y: 53 },
  },
  {
    id: '2-3b',
    zone: 2,
    label: '2-3b',
    recommendedLevel: 29,
    requires: ['2-2'],
    environmentTraits: ['Swamp', 'Spikes'],
    mapPos: { x: 72, y: 53 },
  },
  {
    id: '2-4a',
    zone: 2,
    label: '2-4a',
    recommendedLevel: 33,
    requires: ['2-3a'],
    environmentTraits: ['Frenzy', 'Dark'],
    mapPos: { x: 28, y: 36 },
  },
  {
    id: '2-4b',
    zone: 2,
    label: '2-4b',
    recommendedLevel: 34,
    requires: ['2-3b'],
    environmentTraits: ['Swamp', 'Frenzy'],
    mapPos: { x: 72, y: 36 },
  },
  {
    id: '2-5',
    zone: 2,
    label: '2-5',
    recommendedLevel: 38,
    isBoss: true,
    bossName: 'Iron Warlord Korg',
    requires: ['2-4a', '2-4b'],
    environmentTraits: ['Spikes', 'Frenzy'],
    mapPos: { x: 50, y: 17 },
  },
];

export const ZONE_3_STAGES: StageNodeDef[] = [
  {
    id: '3-1',
    zone: 3,
    label: '3-1',
    recommendedLevel: 40,
    requires: ['2-5'],
    environmentTraits: ['Dark'],
    mapPos: { x: 50, y: 84 },
  },
  {
    id: '3-2',
    zone: 3,
    label: '3-2',
    recommendedLevel: 44,
    requires: ['3-1'],
    environmentTraits: ['Dark', 'Spikes'],
    mapPos: { x: 50, y: 69 },
  },
  {
    id: '3-3a',
    zone: 3,
    label: '3-3a',
    recommendedLevel: 48,
    requires: ['3-2'],
    environmentTraits: ['Swamp', 'Dark'],
    mapPos: { x: 28, y: 53 },
  },
  {
    id: '3-3b',
    zone: 3,
    label: '3-3b',
    recommendedLevel: 49,
    isSpecial: true,
    requires: ['3-2'],
    environmentTraits: ['Frenzy', 'Spikes'],
    mapPos: { x: 72, y: 53 },
  },
  {
    id: '3-4a',
    zone: 3,
    label: '3-4a',
    recommendedLevel: 54,
    requires: ['3-3a'],
    environmentTraits: ['Dark', 'Frenzy'],
    mapPos: { x: 28, y: 36 },
  },
  {
    id: '3-4b',
    zone: 3,
    label: '3-4b',
    recommendedLevel: 55,
    requires: ['3-3b'],
    environmentTraits: ['Spikes', 'Dark'],
    mapPos: { x: 72, y: 36 },
  },
  {
    id: '3-5',
    zone: 3,
    label: '3-5',
    recommendedLevel: 60,
    isBoss: true,
    bossName: 'Pharaoh Vaelor',
    requires: ['3-4a', '3-4b'],
    environmentTraits: ['Dark', 'Frenzy'],
    mapPos: { x: 50, y: 17 },
  },
];

export const ENDLESS_STAGE: StageNodeDef = {
  id: 'endless',
  zone: 0,
  label: 'Endless',
  recommendedLevel: 15,
  isEndless: true,
  bossName: 'Abyss Overlord',
  requires: [],
  environmentTraits: ['Dark', 'Frenzy'],
  mapPos: { x: 88, y: 32 },
};

export const ALL_STAGES: StageNodeDef[] = [
  ...ZONE_1_STAGES,
  ...ZONE_2_STAGES,
  ...ZONE_3_STAGES,
  ENDLESS_STAGE,
];

export interface EnemyTemplate {
  templateId: string;
  name: string;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  eva: number;
  exp: number;
  gold: number;
  spriteKey: string;
  kind: 'normal' | 'elite' | 'boss';
}

export const ENEMY_TEMPLATES: Record<string, EnemyTemplate> = {
  slime: {
    templateId: 'slime',
    name: 'Sticky Slime',
    baseHp: 42,
    baseAtk: 7,
    baseDef: 2,
    eva: 3,
    exp: 14,
    gold: 6,
    spriteKey: 'enemy_slime',
    kind: 'normal',
  },
  imp: {
    templateId: 'imp',
    name: 'Imp',
    baseHp: 34,
    baseAtk: 10,
    baseDef: 1,
    eva: 7,
    exp: 16,
    gold: 8,
    spriteKey: 'enemy_imp',
    kind: 'normal',
  },
  spider: {
    templateId: 'spider',
    name: 'Crypt Crawler',
    baseHp: 38,
    baseAtk: 9,
    baseDef: 2,
    eva: 8,
    exp: 15,
    gold: 7,
    spriteKey: 'enemy_spider',
    kind: 'normal',
  },
  skeleton: {
    templateId: 'skeleton',
    name: 'Bone Guard',
    baseHp: 58,
    baseAtk: 12,
    baseDef: 5,
    eva: 4,
    exp: 22,
    gold: 11,
    spriteKey: 'enemy_skeleton',
    kind: 'normal',
  },
  abyss_knight: {
    templateId: 'abyss_knight',
    name: 'Abyss Knight',
    baseHp: 135,
    baseAtk: 19,
    baseDef: 9,
    eva: 6,
    exp: 58,
    gold: 35,
    spriteKey: 'enemy_elite',
    kind: 'elite',
  },
  demon_king: {
    templateId: 'demon_king',
    name: 'Demon King Malakor',
    baseHp: 340,
    baseAtk: 28,
    baseDef: 13,
    eva: 8,
    exp: 180,
    gold: 120,
    spriteKey: 'enemy_boss',
    kind: 'boss',
  },
};

export const ENV_TRAIT_INFO: Record<string, { title: string; desc: string; color: string }> = {
  Swamp: {
    title: 'Swamp',
    desc: 'Träskrutor saktar ner rörelsetempot (Slow).',
    color: '#22C55E',
  },
  Dark: {
    title: 'Dark',
    desc: 'Sikten (Sight) i grottan minskas med 2 rutor.',
    color: '#818CF8',
  },
  Spikes: {
    title: 'Spikes',
    desc: 'Spikfällor gör 6% Max HP-skada när man trampar på dem.',
    color: '#F87171',
  },
  Frenzy: {
    title: 'Frenzy',
    desc: 'Fiender har +15% attackstyrka men ger +25% mer EXP.',
    color: '#F59E0B',
  },
};

export const WEAPON_TRAIT_TREES: Record<WeaponType, TraitNodeDef[]> = {
  Greatsword: [
    { id: 'gs_root', name: 'Heavy Blade', desc: '+8% Vapenskada per nivå', maxRank: 1, atkPctPerRank: 8 },
    { id: 'gs_left1', name: 'Sweeping Arc', desc: '+5% Vapenskada', maxRank: 3, requires: 'gs_root', atkPctPerRank: 5 },
    { id: 'gs_right1', name: 'Iron Resolve', desc: '+4% Max HP per nivå', maxRank: 3, requires: 'gs_root', hpPctPerRank: 4 },
    { id: 'gs_core', name: 'Execution Core', desc: '+10% Vapenskada & +4% Crit', maxRank: 1, requires: 'gs_left1', atkPctPerRank: 10, critPerRank: 4 },
    { id: 'gs_cap1', name: 'Titan Cleave', desc: '+18% Vapenskada', maxRank: 1, requires: 'gs_core', atkPctPerRank: 18 },
    { id: 'gs_cap2', name: 'Crushing Blow', desc: '+8% Crit-chans', maxRank: 1, requires: 'gs_core', critPerRank: 8 },
  ],
  Longsword: [
    { id: 'ls_root', name: 'Knight Stance', desc: '+7% Vapenskada', maxRank: 1, atkPctPerRank: 7 },
    { id: 'ls_left1', name: 'Balanced Parry', desc: '+5% Max HP per nivå', maxRank: 3, requires: 'ls_root', hpPctPerRank: 5 },
    { id: 'ls_right1', name: 'Precision Thrust', desc: '+3% Crit-chans per nivå', maxRank: 3, requires: 'ls_root', critPerRank: 3 },
    { id: 'ls_core', name: 'Duelist Rhythm', desc: '+0.3 SPD & +8% Vapenskada', maxRank: 1, requires: 'ls_right1', spdPerRank: 0.3, atkPctPerRank: 8 },
    { id: 'ls_cap1', name: 'Royal Edge', desc: '+16% Vapenskada', maxRank: 1, requires: 'ls_core', atkPctPerRank: 16 },
    { id: 'ls_cap2', name: 'Aegis Strike', desc: '+10% Max HP', maxRank: 1, requires: 'ls_core', hpPctPerRank: 10 },
  ],
  Axe: [
    { id: 'ax_root', name: 'Brutal Hew', desc: '+9% Vapenskada', maxRank: 1, atkPctPerRank: 9 },
    { id: 'ax_left1', name: 'Bloodthirst', desc: '+4% Crit-chans per nivå', maxRank: 3, requires: 'ax_root', critPerRank: 4 },
    { id: 'ax_right1', name: 'Rending Edge', desc: '+6% Vapenskada per nivå', maxRank: 3, requires: 'ax_root', atkPctPerRank: 6 },
    { id: 'ax_core', name: 'Berserk Momentum', desc: '+12% Vapenskada', maxRank: 1, requires: 'ax_left1', atkPctPerRank: 12 },
    { id: 'ax_cap1', name: 'Skullsplitter', desc: '+10% Crit-chans', maxRank: 1, requires: 'ax_core', critPerRank: 10 },
    { id: 'ax_cap2', name: 'Warlord Roar', desc: '+15% Vapenskada', maxRank: 1, requires: 'ax_core', atkPctPerRank: 15 },
  ],
  Dagger: [
    { id: 'dg_root', name: 'Swift Grip', desc: '+0.2 SPD & +6% Vapenskada', maxRank: 1, spdPerRank: 0.2, atkPctPerRank: 6 },
    { id: 'dg_left1', name: 'Shadow Step', desc: '+0.2 SPD per nivå', maxRank: 3, requires: 'dg_root', spdPerRank: 0.2 },
    { id: 'dg_right1', name: 'Vital Strike', desc: '+4% Crit-chans per nivå', maxRank: 3, requires: 'dg_root', critPerRank: 4 },
    { id: 'dg_core', name: 'Twin Fang', desc: '+8% Vapenskada & +5% Crit', maxRank: 1, requires: 'dg_right1', atkPctPerRank: 8, critPerRank: 5 },
    { id: 'dg_cap1', name: 'Phantom Flurry', desc: '+0.5 SPD', maxRank: 1, requires: 'dg_core', spdPerRank: 0.5 },
    { id: 'dg_cap2', name: 'Assassinate', desc: '+12% Crit-chans', maxRank: 1, requires: 'dg_core', critPerRank: 12 },
  ],
};

export const ENV_TRAIT_NODES: TraitNodeDef[] = [
  { id: 'env_gold', name: 'Treasure Sense', desc: '+12% Guld från grottan per nivå', maxRank: 5, goldPctPerRank: 12 },
  { id: 'env_vigor', name: 'Dungeon Endurance', desc: '+5% Max HP per nivå', maxRank: 5, hpPctPerRank: 5 },
  { id: 'env_stride', name: 'Swamp Stride', desc: '+0.15 SPD per nivå', maxRank: 4, spdPerRank: 0.15 },
];
