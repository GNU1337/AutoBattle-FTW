import { GearItem, GearTier, Rarity } from '../types/game';

export interface GearTemplate {
  templateId: string;
  name: string;
  slot: 'weapon' | 'armor' | 'ring';
  weaponType?: 'Greatsword' | 'Longsword' | 'Axe' | 'Dagger';
  rarity: Rarity;
  baseTier: GearTier;
  spriteKey: string;
  atkPct?: number;
  def?: number;
  mdef?: number;
  str?: number;
  dex?: number;
  int?: number;
  hp?: number;
  mp?: number;
  effect: GearItem['effect'];
}

export const GEAR_TEMPLATES: GearTemplate[] = [
  // WEAPONS
  {
    templateId: 'wpn_summoning_mark',
    name: 'Summoning Mark',
    slot: 'weapon',
    weaponType: 'Greatsword',
    rarity: 'Legend',
    baseTier: 4,
    spriteKey: 'wpn_summon',
    atkPct: 245,
    str: 19,
    effect: {
      id: 'call_of_spirits',
      tag: 'Call of the Spirits',
      description: 'Var 3:e attack som träffar frammanar en ande som anfaller i 6 turer. Skalar med ATK och INT.',
      spiritEveryHits: 3,
    },
  },
  {
    templateId: 'wpn_heros_oath',
    name: "Hero's Oath",
    slot: 'weapon',
    weaponType: 'Greatsword',
    rarity: 'Legend',
    baseTier: 2,
    spriteKey: 'wpn_oath',
    atkPct: 165,
    str: 14,
    effect: {
      id: 'onslaught',
      tag: 'Onslaught',
      description: 'Inga knep – bara rå styrka. Vapenskada +25%.',
      weaponDmgBonusPct: 25,
    },
  },
  {
    templateId: 'wpn_acid_mark',
    name: 'Acid Mark',
    slot: 'weapon',
    weaponType: 'Axe',
    rarity: 'Unique',
    baseTier: 3,
    spriteKey: 'wpn_acid',
    atkPct: 210,
    str: 17,
    effect: {
      id: 'acid_blade',
      tag: 'Acid Blade',
      description: 'Träffar sänker målets DEF med 8% per träff (upp till -32%).',
      armorShredPct: 8,
    },
  },
  {
    templateId: 'wpn_eye_wilds',
    name: 'Eye of the Wilds',
    slot: 'weapon',
    weaponType: 'Greatsword',
    rarity: 'Legend',
    baseTier: 3,
    spriteKey: 'wpn_eye',
    atkPct: 177,
    str: 20,
    dex: 13,
    effect: {
      id: 'sight_strike',
      tag: 'Sight Strike',
      description: 'Attacker träffar alla synliga fiender samtidigt med 120% skada.',
      sightCleave: true,
      weaponDmgBonusPct: 20,
    },
  },
  {
    templateId: 'wpn_bloodaxe',
    name: "Giant's Bloodaxe",
    slot: 'weapon',
    weaponType: 'Axe',
    rarity: 'Legend',
    baseTier: 3,
    spriteKey: 'wpn_bloodaxe',
    atkPct: 191,
    str: 23,
    dex: 11,
    effect: {
      id: 'blood_axe',
      tag: "Giant's Blood Axe",
      description: 'Förbrukar 5% Max HP vid attack för att ge +65% extra vapenskada.',
      hpCostPctPerAttack: 5,
      weaponDmgBonusPct: 65,
    },
  },
  {
    templateId: 'wpn_ice_dagger',
    name: 'Ice Dagger',
    slot: 'weapon',
    weaponType: 'Dagger',
    rarity: 'Unique',
    baseTier: 3,
    spriteKey: 'wpn_icedagger',
    atkPct: 197,
    str: 11,
    dex: 18,
    effect: {
      id: 'dex_multihit',
      tag: 'DEX Multi-Hit',
      description: 'Har DEX × 0.25% chans att slå ett extra slag direkt vid träff.',
      dexMultiHitFactor: 0.25,
    },
  },
  {
    templateId: 'wpn_gamblers_notch',
    name: "Gambler's Notch",
    slot: 'weapon',
    weaponType: 'Dagger',
    rarity: 'Unique',
    baseTier: 2,
    spriteKey: 'wpn_gambler',
    atkPct: 175,
    dex: 17,
    effect: {
      id: 'crit_lotto',
      tag: 'Crit Lotto',
      description: 'Kritiska träffar pendlar vilt mellan -30% och +220% skada.',
      critGamble: true,
    },
  },
  {
    templateId: 'wpn_sprint_trace',
    name: 'Sprint Trace',
    slot: 'weapon',
    weaponType: 'Dagger',
    rarity: 'Unique',
    baseTier: 4,
    spriteKey: 'wpn_icedagger',
    atkPct: 220,
    str: 13,
    dex: 16,
    effect: {
      id: 'move_speed_strike',
      tag: 'Move Speed Strike',
      description: 'Får +1 stack per förflyttad ruta. Vid attack ökar vapenskadan med stacks × SPD × 25%.',
      moveSpeedStrike: true,
    },
  },
  {
    templateId: 'wpn_heart_cleaver',
    name: 'Heart Cleaver',
    slot: 'weapon',
    weaponType: 'Longsword',
    rarity: 'Unique',
    baseTier: 4,
    spriteKey: 'wpn_oath',
    atkPct: 230,
    str: 26,
    effect: {
      id: 'heart_cleave',
      tag: 'Abyssal Edge',
      description: 'Massiv huggkraft (+45% vapenskada) och chans att bedöva eller splittra fiendens rustning.',
      weaponDmgBonusPct: 45,
      armorShredPct: 5,
    },
  },
  {
    templateId: 'wpn_rusty_blade',
    name: 'Explorer Shortsword',
    slot: 'weapon',
    weaponType: 'Longsword',
    rarity: 'Common',
    baseTier: 1,
    spriteKey: 'wpn_short',
    atkPct: 85,
    str: 6,
    dex: 4,
    effect: {
      id: 'balanced',
      tag: 'Steady Edge',
      description: 'Pålitligt startsvärd för grottutforskare. +10% vapenskada.',
      weaponDmgBonusPct: 10,
    },
  },

  // ARMORS
  {
    templateId: 'arm_multihit_guard',
    name: 'Multi-Hit Guard',
    slot: 'armor',
    rarity: 'Unique',
    baseTier: 4,
    spriteKey: 'arm_multihit',
    def: 26,
    hp: 128,
    str: 14,
    effect: {
      id: 'multihit_guard',
      tag: 'Multi-Hit Guard',
      description: 'Första träffen varje tur tar full skada; varje följdträff samma tur reduceras med 18% (max 54%).',
      multiHitReductionPct: 18,
    },
  },
  {
    templateId: 'arm_siren_robe',
    name: 'Siren Robe',
    slot: 'armor',
    rarity: 'Legend',
    baseTier: 3,
    spriteKey: 'arm_silver',
    def: 21,
    hp: 30,
    int: 12,
    effect: {
      id: 'charm_armor',
      tag: 'Charm Armor',
      description: 'När du blir träffad finns 12% chans att charma vanliga fiender så de slutar anfalla i 4 turer.',
      charmChancePct: 12,
    },
  },
  {
    templateId: 'arm_bloodforged',
    name: 'Bloodforged',
    slot: 'armor',
    rarity: 'Legend',
    baseTier: 4,
    spriteKey: 'arm_crimson',
    def: 32,
    hp: 144,
    str: 16,
    effect: {
      id: 'mana_shield',
      tag: 'MP Absorb Shield',
      description: 'MP absorberar 35% av all tagen skada så länge du har MP kvar.',
      manaShieldPct: 35,
    },
  },
  {
    templateId: 'arm_azure_conduit',
    name: 'Azure Conduit',
    slot: 'armor',
    rarity: 'Unique',
    baseTier: 4,
    spriteKey: 'arm_silver',
    def: 26,
    hp: 40,
    int: 16,
    effect: {
      id: 'azure_conduit',
      tag: 'Mana Shift',
      description: 'Ringbesvärjelser som kastas med minst 85% MP gör dubbel (2x) skada!',
      azureConduit: true,
    },
  },
  {
    templateId: 'arm_rampage_chain',
    name: 'Rampage Chain',
    slot: 'armor',
    rarity: 'Unique',
    baseTier: 3,
    spriteKey: 'arm_multihit',
    def: 26,
    hp: 45,
    effect: {
      id: 'slow_armor',
      tag: 'Slow Armor',
      description: 'När en fiende slår dig blir den förslöad (Slow) i 3 turer.',
      slowOnHit: true,
    },
  },
  {
    templateId: 'arm_forest_keeper',
    name: 'Forest Keeper',
    slot: 'armor',
    rarity: 'Unique',
    baseTier: 3,
    spriteKey: 'arm_forest',
    def: 22,
    hp: 110,
    str: 13,
    effect: {
      id: 'regen_armor',
      tag: 'Regeneration Armor',
      description: 'Återställer 1.5% av Max HP varje tur.',
      regenPctPerTurn: 1.5,
    },
  },
  {
    templateId: 'arm_crimson_hide',
    name: 'Crimson Hide',
    slot: 'armor',
    rarity: 'Unique',
    baseTier: 3,
    spriteKey: 'arm_crimson',
    def: 20,
    hp: 65,
    str: 12,
    effect: {
      id: 'berserker_hide',
      tag: 'Berserker',
      description: 'Omfamna offensiven: Vapenskada +45%, men tagen skada +15%.',
      berserkerDmgPct: 45,
      berserkerTakenPct: 15,
    },
  },
  {
    templateId: 'arm_silver_plate',
    name: 'Silver Plate',
    slot: 'armor',
    rarity: 'Epic',
    baseTier: 2,
    spriteKey: 'arm_silver',
    def: 21,
    dex: 9,
    effect: {
      id: 'teleport_armor',
      tag: 'Teleport Armor',
      description: 'När du blir träffad med under 50% HP teleporteras du till en säkrare ruta (8 turers nedkylning).',
      teleportOnHit: true,
    },
  },
  {
    templateId: 'arm_leather_coat',
    name: 'Leather Traveler Coat',
    slot: 'armor',
    rarity: 'Common',
    baseTier: 1,
    spriteKey: 'arm_leather',
    def: 10,
    hp: 40,
    effect: {
      id: 'traveler_ward',
      tag: 'Light Padding',
      description: 'Lätt läderrock som ger tryggt grundskydd.',
      regenPctPerTurn: 0.4,
    },
  },

  // RINGS
  {
    templateId: 'rng_rebirth',
    name: 'Rebirth Ring',
    slot: 'ring',
    rarity: 'Legend',
    baseTier: 3,
    spriteKey: 'rng_rebirth',
    mdef: 26,
    int: 13,
    effect: {
      id: 'rebirth',
      tag: 'Rebirth',
      description: 'MP 30. Vid dödlig skada återupplivas du med 100% HP, blir osårbar i 3 turer och får +50% vapenskada.',
      mpCost: 30,
      cooldownTurns: 250,
      baseSuccessPct: 95,
      ringKind: 'rebirth',
    },
  },
  {
    templateId: 'rng_typhoon',
    name: 'Typhoon Ring',
    slot: 'ring',
    rarity: 'Epic',
    baseTier: 2,
    spriteKey: 'rng_typhoon',
    mdef: 22,
    int: 18,
    effect: {
      id: 'typhoon',
      tag: 'Typhoon',
      description: 'MP 22. Utlöser en storm som skadar alla fiender inom 2 rutor och bedövar vanliga fiender i 1 tur. CD: 5 turer.',
      mpCost: 22,
      cooldownTurns: 5,
      baseSuccessPct: 95,
      ringKind: 'typhoon',
    },
  },
  {
    templateId: 'rng_regeneration',
    name: 'Regeneration Ring',
    slot: 'ring',
    rarity: 'Unique',
    baseTier: 3,
    spriteKey: 'rng_regen',
    mdef: 28,
    int: 14,
    effect: {
      id: 'ring_regen',
      tag: 'Regeneration',
      description: 'MP 24. Återfår HP varje tur i 15 turer och minskar stridsskada med 10%. CD: 8 turer.',
      mpCost: 24,
      cooldownTurns: 8,
      baseSuccessPct: 95,
      ringKind: 'regen',
    },
  },
  {
    templateId: 'rng_deadly_poison',
    name: 'Deadly Poison Ring',
    slot: 'ring',
    rarity: 'Legend',
    baseTier: 3,
    spriteKey: 'rng_poison',
    mdef: 27,
    dex: 18,
    effect: {
      id: 'deadly_poison',
      tag: 'Deadly Poison Coating',
      description: 'MP 26. Täcker vapnet med gift i 10 turer som skalar med DEX (upp till 5 staplar). CD: 10 turer.',
      mpCost: 26,
      cooldownTurns: 10,
      baseSuccessPct: 95,
      ringKind: 'poison',
    },
  },
  {
    templateId: 'rng_fire_ice',
    name: 'Fire-Ice Ring',
    slot: 'ring',
    rarity: 'Legend',
    baseTier: 3,
    spriteKey: 'rng_fireice',
    mdef: 24,
    int: 19,
    effect: {
      id: 'fire_ice',
      tag: 'Fire-Ice Ring',
      description: 'MP 26. Över 50% HP: eldkula som ökar fiendens tagen skada (+20%). Under 50% HP: iskyla + läkning. CD: 5 turer.',
      mpCost: 26,
      cooldownTurns: 5,
      baseSuccessPct: 95,
      ringKind: 'fire_ice',
    },
  },
];

let uidCounter = 100;

export function instantiateGear(
  templateId: string,
  options?: { locked?: boolean; infused?: number; tier?: GearTier; id?: string }
): GearItem {
  const tpl = GEAR_TEMPLATES.find((t) => t.templateId === templateId) || GEAR_TEMPLATES[0];
  uidCounter += 1;
  const tier = options?.tier ?? tpl.baseTier;
  const tierScale = 0.72 + tier * 0.14;
  return {
    id: options?.id ?? `gear_${tpl.templateId}_${Date.now()}_${uidCounter}`,
    templateId: tpl.templateId,
    name: tpl.name,
    slot: tpl.slot,
    tier,
    rarity: tpl.rarity,
    weaponType: tpl.weaponType,
    infused: options?.infused ?? 0,
    locked: options?.locked ?? false,
    atkPct: tpl.atkPct ? Math.round(tpl.atkPct * tierScale) : undefined,
    def: tpl.def ? Math.round(tpl.def * tierScale) : undefined,
    mdef: tpl.mdef ? Math.round(tpl.mdef * tierScale) : undefined,
    str: tpl.str ? Math.round(tpl.str * tierScale) : undefined,
    dex: tpl.dex ? Math.round(tpl.dex * tierScale) : undefined,
    int: tpl.int ? Math.round(tpl.int * tierScale) : undefined,
    hp: tpl.hp ? Math.round(tpl.hp * tierScale) : undefined,
    mp: tpl.mp ? Math.round(tpl.mp * tierScale) : undefined,
    spriteKey: tpl.spriteKey,
    effect: { ...tpl.effect },
  };
}

export function rollRandomLoot(floor: number, deepPlus: boolean): GearItem {
  const roll = Math.random();
  let allowedRarities: Rarity[] = ['Common', 'Magic', 'Epic'];
  if (floor >= 4 || deepPlus) {
    allowedRarities = ['Epic', 'Unique', 'Legend'];
  }
  if (roll > 0.75) {
    allowedRarities = ['Unique', 'Legend'];
  }
  const pool = GEAR_TEMPLATES.filter((t) => allowedRarities.includes(t.rarity));
  const picked = pool[Math.floor(Math.random() * pool.length)] || GEAR_TEMPLATES[0];
  const tier: GearTier = floor >= 8 ? 4 : floor >= 5 ? 3 : floor >= 3 ? 2 : 1;
  return instantiateGear(picked.templateId, {
    tier,
    infused: Math.random() > 0.82 ? 1 : 0,
    locked: false,
  });
}

export const RARITY_COLOR: Record<Rarity | 'Keystone', string> = {
  Common: '#CBD5E1',
  Magic: '#60A5FA',
  Epic: '#C084FC',
  Legend: '#FBBF24',
  Unique: '#F87171',
  Keystone: '#2DD4BF',
};

export const RARITY_BORDER: Record<Rarity | 'Keystone', string> = {
  Common: '#64748B',
  Magic: '#3B82F6',
  Epic: '#A855F7',
  Legend: '#F59E0B',
  Unique: '#EF4444',
  Keystone: '#14B8A6',
};
