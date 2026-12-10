import { BOONS_CATALOG } from '../data/boons';
import { ENV_TRAIT_NODES, WEAPON_TRAIT_TREES } from '../data/stages';
import {
  AdventurerProfile,
  BoonDef,
  DerivedStats,
  GearItem,
} from '../types/game';

export function getEquippedItems(
  profile: AdventurerProfile,
  stash: GearItem[],
  override?: Partial<Record<'weapon' | 'armor' | 'ring', GearItem | null>>
): { weapon: GearItem | null; armor: GearItem | null; ring: GearItem | null } {
  const findById = (id: string | null) => (id ? stash.find((g) => g.id === id) || null : null);
  return {
    weapon: override && 'weapon' in override ? (override.weapon ?? null) : findById(profile.equippedIds.weapon),
    armor: override && 'armor' in override ? (override.armor ?? null) : findById(profile.equippedIds.armor),
    ring: override && 'ring' in override ? (override.ring ?? null) : findById(profile.equippedIds.ring),
  };
}

export function getPassiveSlotBoons(profile: AdventurerProfile): Array<{ boon: BoonDef; mult: number }> {
  const result: Array<{ boon: BoonDef; mult: number }> = [];
  for (const slot of profile.passiveSlots) {
    if (slot.unlocked && slot.boonId) {
      const found = BOONS_CATALOG.find((b) => b.id === slot.boonId);
      if (found) result.push({ boon: found, mult: 1 + Math.max(0, slot.level - 1) * 0.25 });
    }
  }
  return result;
}

export function computeDerivedStats(
  profile: AdventurerProfile,
  stash: GearItem[],
  activeRunBoons: BoonDef[] = [],
  overrideGear?: Partial<Record<'weapon' | 'armor' | 'ring', GearItem | null>>
): DerivedStats {
  const gear = getEquippedItems(profile, stash, overrideGear);
  const passiveBoons = getPassiveSlotBoons(profile);
  const combinedBoons: Array<{ boon: BoonDef; mult: number }> = [
    ...passiveBoons,
    ...activeRunBoons.map((boon) => ({ boon, mult: 1 })),
  ];

  const gearList = [gear.weapon, gear.armor, gear.ring].filter((x): x is GearItem => Boolean(x));

  let str = 10 + (profile.level - 1) * 2 + profile.allocatedPoints.str;
  let dex = 8 + (profile.level - 1) * 1 + profile.allocatedPoints.dex;
  let int = 8 + (profile.level - 1) * 1 + profile.allocatedPoints.int;
  let maxHp = 120 + (profile.level - 1) * 16 + profile.allocatedPoints.hp * 12;
  let maxMp = 45 + (profile.level - 1) * 3 + profile.allocatedPoints.mp * 6;

  let gearAtkPct = 0;
  let def = 4 + Math.floor(profile.level * 0.6);
  let mdef = 3 + Math.floor(profile.level * 0.5);

  for (const item of gearList) {
    const infuseMult = 1 + item.infused * 0.12;
    str += Math.round((item.str ?? 0) * infuseMult);
    dex += Math.round((item.dex ?? 0) * infuseMult);
    int += Math.round((item.int ?? 0) * infuseMult);
    maxHp += Math.round((item.hp ?? 0) * infuseMult);
    maxMp += Math.round((item.mp ?? 0) * infuseMult);
    gearAtkPct += Math.round((item.atkPct ?? 0) * infuseMult);
    def += Math.round((item.def ?? 0) * infuseMult);
    mdef += Math.round((item.mdef ?? 0) * infuseMult);
  }

  let flatWpnDmg = 0;
  let wpnDmgPct = 0;
  let critChanceAdd = 0;
  let critDmgAdd = 0;
  let hitAdd = 0;
  let evaAdd = 0;
  let spdAdd = 0;
  let dmgTakenPct = 0;
  let hpRegenPct = 0;
  let hpPctBonus = 0;

  for (const { boon, mult } of combinedBoons) {
    str += Math.round((boon.strAdd ?? 0) * mult);
    dex += Math.round((boon.dexAdd ?? 0) * mult);
    int += Math.round((boon.intAdd ?? 0) * mult);
    maxHp += Math.round((boon.hpAdd ?? 0) * mult);
    maxMp += Math.round((boon.mpAdd ?? 0) * mult);
    flatWpnDmg += Math.round((boon.flatWpnDmg ?? 0) * mult);
    wpnDmgPct += Math.round((boon.wpnDmgPct ?? 0) * mult);
    critChanceAdd += (boon.critChanceAdd ?? 0) * mult;
    critDmgAdd += (boon.critDmgAdd ?? 0) * mult;
    hitAdd += (boon.hitAdd ?? 0) * mult;
    evaAdd += (boon.evaAdd ?? 0) * mult;
    spdAdd += (boon.spdAdd ?? 0) * mult;
    dmgTakenPct += (boon.dmgTakenPct ?? 0) * mult;
    hpRegenPct += (boon.hpRegenPct ?? 0) * mult;
  }

  // Weapon Trait Tree bonuses
  const activeWeaponType = gear.weapon?.weaponType ?? 'Longsword';
  const legacyTraitLvl = profile.weaponTraits?.[activeWeaponType] ?? 0;
  wpnDmgPct += legacyTraitLvl * 4;

  const treeNodes = WEAPON_TRAIT_TREES[activeWeaponType] || [];
  const treeRanks = profile.weaponTraitRanks?.[activeWeaponType] || {};
  for (const node of treeNodes) {
    const r = treeRanks[node.id] ?? 0;
    if (r <= 0) continue;
    wpnDmgPct += (node.atkPctPerRank ?? 0) * r;
    critChanceAdd += (node.critPerRank ?? 0) * r;
    spdAdd += (node.spdPerRank ?? 0) * r;
    hpPctBonus += (node.hpPctPerRank ?? 0) * r;
  }

  // Environment Trait bonuses
  const envRanks = profile.envTraitRanks || {};
  for (const node of ENV_TRAIT_NODES) {
    const r = envRanks[node.id] ?? 0;
    if (r <= 0) continue;
    hpPctBonus += (node.hpPctPerRank ?? 0) * r;
    spdAdd += (node.spdPerRank ?? 0) * r;
  }

  // Cathedral Blessing
  if (profile.cathedralBlessing === 'valor') {
    wpnDmgPct += 18;
  } else if (profile.cathedralBlessing === 'ward') {
    hpPctBonus += 18;
    dmgTakenPct -= 10;
  } else if (profile.cathedralBlessing === 'fortune') {
    critChanceAdd += 6;
  }

  if (gear.armor?.effect.regenPctPerTurn) {
    hpRegenPct += gear.armor.effect.regenPctPerTurn;
  }
  if (gear.armor?.effect.berserkerDmgPct) {
    wpnDmgPct += gear.armor.effect.berserkerDmgPct;
  }
  if (gear.armor?.effect.berserkerTakenPct) {
    dmgTakenPct += gear.armor.effect.berserkerTakenPct;
  }
  if (gear.weapon?.effect.weaponDmgBonusPct) {
    wpnDmgPct += gear.weapon.effect.weaponDmgBonusPct;
  }

  // Blue Barrier MP -> mitigation
  if (combinedBoons.some((x) => x.boon.mpToMitigation)) {
    dmgTakenPct -= Math.min(20, Math.floor(maxMp / 15));
  }

  maxHp = Math.round(maxHp * (1 + hpPctBonus / 100));

  const baseAtk = 14 + str * 2.4 + dex * 0.6 + flatWpnDmg;
  const atk = Math.max(10, Math.round(baseAtk * (1 + gearAtkPct / 100) * (1 + wpnDmgPct / 100)));
  const matk = Number((1.2 + int * 0.085).toFixed(1));
  def += Math.floor(str * 0.35);
  mdef += Math.floor(int * 0.35);
  const hit = Math.round(6 + dex * 0.25 + hitAdd);
  const eva = Math.round(4 + dex * 0.22 + evaAdd);
  const crit = Number(Math.min(85, 5 + dex * 0.14 + critChanceAdd).toFixed(1));
  const critDmg = Math.round(155 + critDmgAdd);
  const spd = Number(Math.min(4.5, 1.1 + dex * 0.012 + spdAdd).toFixed(1));
  const dmgTakenMult = Math.max(0.3, 1 + dmgTakenPct / 100);
  const spellSuccessPct = Math.min(99, Math.round(78 + int * 0.25));

  return {
    maxHp,
    maxMp,
    str,
    dex,
    int,
    atk,
    atkPct: gearAtkPct + wpnDmgPct,
    matk,
    def,
    mdef,
    hit,
    eva,
    crit,
    critDmg,
    spd,
    dmgTakenMult,
    hpRegenPct,
    spellSuccessPct,
  };
}

export function computeRingDamagePreview(ring: GearItem, stats: DerivedStats): number {
  const base = ring.effect.ringKind === 'typhoon' ? 42 : ring.effect.ringKind === 'fire_ice' ? 48 : 30;
  return Math.round(base * stats.matk);
}
