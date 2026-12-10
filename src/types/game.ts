export type Rarity = 'Common' | 'Magic' | 'Epic' | 'Legend' | 'Unique';
export type GearSlot = 'weapon' | 'armor' | 'ring';
export type WeaponType = 'Greatsword' | 'Longsword' | 'Axe' | 'Dagger';
export type GearTier = 1 | 2 | 3 | 4;
export type CostumeId = 'default' | 'tavern' | 'shadow' | 'paladin';
export type CathedralBlessing = 'none' | 'valor' | 'ward' | 'fortune';

export interface GearEffect {
  id: string;
  tag: string;
  description: string;
  spiritEveryHits?: number;
  weaponDmgBonusPct?: number;
  weaponDmgMult?: number;
  hpCostPctPerAttack?: number;
  sightCleave?: boolean;
  armorShredPct?: number;
  dexMultiHitFactor?: number;
  critGamble?: boolean;
  moveSpeedStrike?: boolean;
  summonAllyChancePct?: number;
  multiHitReductionPct?: number;
  regenPctPerTurn?: number;
  berserkerDmgPct?: number;
  berserkerTakenPct?: number;
  charmChancePct?: number;
  slowOnHit?: boolean;
  teleportOnHit?: boolean;
  manaShieldPct?: number;
  azureConduit?: boolean;
  mpCost?: number;
  cooldownTurns?: number;
  baseSuccessPct?: number;
  ringKind?: 'rebirth' | 'typhoon' | 'regen' | 'poison' | 'fire_ice';
}

export interface GearItem {
  id: string;
  templateId: string;
  name: string;
  slot: GearSlot;
  tier: GearTier;
  rarity: Rarity;
  weaponType?: WeaponType;
  infused: number;
  locked: boolean;
  atkPct?: number;
  def?: number;
  mdef?: number;
  str?: number;
  dex?: number;
  int?: number;
  hp?: number;
  mp?: number;
  spriteKey: string;
  effect: GearEffect;
}

export type BoonCategory = 'weapon' | 'ring' | 'stat' | 'survival' | 'gold' | 'crit' | 'speed';

export interface BoonDef {
  id: string;
  name: string;
  rarity: Rarity | 'Keystone';
  category: BoonCategory;
  description: string;
  shortLabel: string;
  synergyTag: 'MULT' | 'CRIT' | 'LIFE' | 'RING' | 'STAT' | 'GOLD';
  strAdd?: number;
  dexAdd?: number;
  intAdd?: number;
  hpAdd?: number;
  mpAdd?: number;
  spdAdd?: number;
  critChanceAdd?: number;
  critDmgAdd?: number;
  hitAdd?: number;
  evaAdd?: number;
  flatWpnDmg?: number;
  wpnDmgPct?: number;
  ringDmgPct?: number;
  dmgTakenPct?: number;
  hpRegenPct?: number;
  onKillMp?: number;
  onKillHpPct?: number;
  onKillLifestealPct?: number;
  onHitStackWpnPct?: number;
  onHitStackCritPct?: number;
  onKillBlastPct?: number;
  ringLifestealPct?: number;
  foodMult?: number;
  goldChanceHp?: number;
  bossDmgPct?: number;
  hordeCleavePct?: number;
  mpToMitigation?: boolean;
}

export interface BaseStats {
  str: number;
  dex: number;
  int: number;
  hp: number;
  mp: number;
}

export interface DerivedStats {
  maxHp: number;
  maxMp: number;
  str: number;
  dex: number;
  int: number;
  atk: number;
  atkPct: number;
  matk: number;
  def: number;
  mdef: number;
  hit: number;
  eva: number;
  crit: number;
  critDmg: number;
  spd: number;
  dmgTakenMult: number;
  hpRegenPct: number;
  spellSuccessPct: number;
}

export interface PassiveSlot {
  slotIndex: number;
  unlocked: boolean;
  boonId: string | null;
  level: number;
}

export interface TraitNodeDef {
  id: string;
  name: string;
  desc: string;
  maxRank: number;
  requires?: string;
  atkPctPerRank?: number;
  critPerRank?: number;
  spdPerRank?: number;
  hpPctPerRank?: number;
  goldPctPerRank?: number;
}

export interface AdventurerRecords {
  runsStarted: number;
  runsEnded: number;
  runsExtracted: number;
  bestFloor: number;
  bestStage: string;
  endlessBestFloor: number;
  maxDmgDealt: number;
  maxHealDone: number;
  enemiesSlain: number;
  bossesSlain: number;
}

export interface AdventurerProfile {
  id: string;
  name: string;
  className: 'Explorer';
  costume: CostumeId;
  ownedCostumes: CostumeId[];
  cathedralBlessing: CathedralBlessing;
  level: number;
  exp: number;
  expToNext: number;
  gold: number;
  beer: number;
  maxBeer: number;
  lastBeerRegenAt: number;
  lastDailyBeerAt: number;
  unspentPoints: number;
  allocatedPoints: BaseStats;
  equippedIds: {
    weapon: string | null;
    armor: string | null;
    ring: string | null;
  };
  potions: {
    hpOwned: number;
    mpOwned: number;
    teleportChargeMax: number;
  };
  passiveSlots: PassiveSlot[];
  bannedBoonIds: string[];
  traitPoints: number;
  weaponTraits: Record<WeaponType, number>;
  weaponTraitRanks: Record<WeaponType, Record<string, number>>;
  envTraitRanks: Record<string, number>;
  stageClears: Record<string, number>;
  stageBestFloor: Record<string, number>;
  discoveredEnemyIds: string[];
  discoveredGearTemplateIds: string[];
  records: AdventurerRecords;
}

export interface SaveState {
  version: number;
  soundMuted: boolean;
  maxSlots: number;
  activeAdventurerId: string;
  adventurers: AdventurerProfile[];
  stash: GearItem[];
}

export type EnvironmentTrait = 'Swamp' | 'Dark' | 'Spikes' | 'Frenzy';

export interface StageNodeDef {
  id: string;
  zone: number;
  label: string;
  recommendedLevel: number;
  isBoss?: boolean;
  isSpecial?: boolean;
  isEndless?: boolean;
  requires: string[];
  environmentTraits: EnvironmentTrait[];
  mapPos: { x: number; y: number };
  bossName?: string;
}

export type TileType = 'wall' | 'floor' | 'swamp' | 'spikes' | 'stairs' | 'chest' | 'shrine' | 'font' | 'food' | 'gold';

export interface EnemyEntity {
  id: string;
  templateId: string;
  name: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  eva: number;
  expReward: number;
  goldReward: number;
  kind: 'normal' | 'elite' | 'boss';
  spriteKey: string;
  slowTurns: number;
  poisonStacks: number;
  poisonTurns: number;
  poisonDmgPerStack: number;
  armorShredPct: number;
  vulnTurns: number;
  stunTurns: number;
  charmedTurns: number;
  hitFlash: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
  isBig?: boolean;
}

export interface CombatEffect {
  id: string;
  x: number;
  y: number;
  kind: 'slash' | 'crit' | 'spirit' | 'typhoon' | 'fire' | 'heal' | 'rebirth';
  createdAt: number;
}

export interface LogEntry {
  id: string;
  text: string;
  tone: 'info' | 'dmg' | 'enemy' | 'heal' | 'loot' | 'boon' | 'warn';
}

export interface DungeonRunState {
  runId: string;
  stageId: string;
  stageLabel: string;
  isEndless: boolean;
  deepMode: 'standard' | 'deep+';
  environmentTraits: EnvironmentTrait[];
  floor: number;
  maxFloor: number;
  turn: number;
  gridWidth: number;
  gridHeight: number;
  tiles: TileType[][];
  explored: boolean[][];
  visible: boolean[][];
  player: {
    x: number;
    y: number;
    hp: number;
    mp: number;
    expGained: number;
    goldGained: number;
    hpPotions: number;
    mpPotions: number;
    teleportCharge: number;
    teleportMax: number;
    attackCounter: number;
    spiritTurns: number;
    ringCooldown: number;
    armorTeleportCooldown: number;
    moveSprintStacks: number;
    rebirthUsedThisRun: boolean;
    invulnTurns: number;
    rebirthBuffTurns: number;
    regenBuffTurns: number;
    poisonCoatTurns: number;
    relentlessStacks: number;
    keepMomentumTurns: number;
    slowTurns: number;
    hitsTakenThisTurn: number;
    hitFlash: number;
  };
  enemies: EnemyEntity[];
  lootedItems: GearItem[];
  activeBoons: BoonDef[];
  boonChoices: BoonDef[] | null;
  rerollsLeft: number;
  maxDmgThisRun: number;
  maxHealThisRun: number;
  killsThisRun: number;
  logs: LogEntry[];
  floatingTexts: FloatingText[];
  effects: CombatEffect[];
  status: 'running' | 'paused' | 'boon_draft' | 'extracted' | 'cleared' | 'dead';
  lostGearNames: string[];
  deathReason?: string;
}
