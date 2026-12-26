import { instantiateGear } from '../data/items';
import {
  AdventurerProfile,
  DungeonRunState,
  GearItem,
  SaveState,
} from '../types/game';

const STORAGE_KEY = 'abgmk_save_v1';

export function expForLevel(level: number): number {
  return Math.round(60 + level * level * 14);
}

export function createNewAdventurerProfile(name: string, index: number): AdventurerProfile {
  return {
    id: `adv_${Date.now()}_${index}`,
    name,
    className: 'Explorer',
    costume: 'default',
    ownedCostumes: ['default'],
    cathedralBlessing: 'none',
    level: 1,
    exp: 0,
    expToNext: expForLevel(1),
    gold: 400,
    beer: 10,
    maxBeer: 12,
    lastBeerRegenAt: Date.now(),
    lastDailyBeerAt: 0,
    unspentPoints: 4,
    allocatedPoints: { str: 2, dex: 2, int: 2, hp: 2, mp: 1 },
    equippedIds: { weapon: null, armor: null, ring: null },
    potions: { hpOwned: 3, mpOwned: 3, teleportChargeMax: 20 },
    passiveSlots: [
      { slotIndex: 0, unlocked: true, boonId: 'boon_devour_strike', level: 1 },
      { slotIndex: 1, unlocked: true, boonId: 'boon_elite_hunt', level: 1 },
      { slotIndex: 2, unlocked: false, boonId: null, level: 0 },
      { slotIndex: 3, unlocked: false, boonId: null, level: 0 },
      { slotIndex: 4, unlocked: false, boonId: null, level: 0 },
    ],
    bannedBoonIds: [],
    traitPoints: 3,
    weaponTraits: { Greatsword: 0, Longsword: 0, Axe: 0, Dagger: 0 },
    weaponTraitRanks: { Greatsword: {}, Longsword: {}, Axe: {}, Dagger: {} },
    envTraitRanks: {},
    stageClears: {},
    stageBestFloor: {},
    discoveredEnemyIds: ['slime', 'imp'],
    discoveredGearTemplateIds: [],
    records: {
      runsStarted: 0,
      runsEnded: 0,
      runsExtracted: 0,
      bestFloor: 0,
      bestStage: '1-1',
      endlessBestFloor: 0,
      maxDmgDealt: 0,
      maxHealDone: 0,
      enemiesSlain: 0,
      bossesSlain: 0,
    },
  };
}

export function createStarterSave(): SaveState {
  const starterWeapon = instantiateGear('wpn_summoning_mark', {
    id: 'starter_wpn_summon',
    locked: true,
    infused: 1,
    tier: 2,
  });
  const backupWeapon = instantiateGear('wpn_rusty_blade', {
    id: 'starter_wpn_short',
    locked: false,
    tier: 1,
  });
  const bonusAxe = instantiateGear('wpn_acid_mark', {
    id: 'starter_wpn_acid',
    locked: false,
    tier: 2,
  });
  const starterArmor = instantiateGear('arm_multihit_guard', {
    id: 'starter_arm_multihit',
    locked: true,
    tier: 2,
  });
  const backupArmor = instantiateGear('arm_leather_coat', {
    id: 'starter_arm_leather',
    locked: false,
    tier: 1,
  });
  const starterRing = instantiateGear('rng_rebirth', {
    id: 'starter_rng_rebirth',
    locked: true,
    tier: 2,
  });
  const typhoonRing = instantiateGear('rng_typhoon', {
    id: 'starter_rng_typhoon',
    locked: false,
    tier: 1,
  });

  const explorer: AdventurerProfile = {
    ...createNewAdventurerProfile('OldJimbo', 1),
    level: 5,
    expToNext: expForLevel(5),
    gold: 1250,
    unspentPoints: 6,
    allocatedPoints: { str: 8, dex: 4, int: 6, hp: 4, mp: 2 },
    equippedIds: {
      weapon: starterWeapon.id,
      armor: starterArmor.id,
      ring: starterRing.id,
    },
    potions: { hpOwned: 6, mpOwned: 6, teleportChargeMax: 20 },
    traitPoints: 5,
    weaponTraits: { Greatsword: 1, Longsword: 0, Axe: 0, Dagger: 0 },
    weaponTraitRanks: {
      Greatsword: { gs_root: 1 },
      Longsword: {},
      Axe: {},
      Dagger: {},
    },
    discoveredGearTemplateIds: [
      starterWeapon.templateId,
      starterArmor.templateId,
      starterRing.templateId,
    ],
  };

  return {
    version: 2,
    soundMuted: false,
    maxSlots: 2,
    activeAdventurerId: explorer.id,
    adventurers: [explorer],
    stash: [
      starterWeapon,
      backupWeapon,
      bonusAxe,
      starterArmor,
      backupArmor,
      starterRing,
      typhoonRing,
    ],
  };
}

function migrateSave(rawSave: SaveState): SaveState {
  const adventurers = rawSave.adventurers.map((a) => ({
    ...a,
    costume: a.costume || 'default',
    ownedCostumes: a.ownedCostumes || ['default'],
    cathedralBlessing: a.cathedralBlessing || 'none',
    bannedBoonIds: a.bannedBoonIds || [],
    weaponTraitRanks: a.weaponTraitRanks || { Greatsword: {}, Longsword: {}, Axe: {}, Dagger: {} },
    envTraitRanks: a.envTraitRanks || {},
    records: {
      ...a.records,
      endlessBestFloor: a.records?.endlessBestFloor ?? 0,
    },
  }));
  return {
    ...rawSave,
    version: 2,
    maxSlots: rawSave.maxSlots ?? 2,
    adventurers,
  };
}

export function loadSaveState(): SaveState {
  if (typeof window === 'undefined') return createStarterSave();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createStarterSave();
    const parsed = JSON.parse(raw) as SaveState;
    if (!parsed || !Array.isArray(parsed.adventurers) || parsed.adventurers.length === 0) {
      return createStarterSave();
    }
    return applyBeerRegen(migrateSave(parsed));
  } catch {
    return createStarterSave();
  }
}

export function persistSaveState(save: SaveState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota issues
  }
}

export function applyBeerRegen(save: SaveState): SaveState {
  const now = Date.now();
  const REGEN_MS = 3 * 60 * 1000;
  const adventurers = save.adventurers.map((adv) => {
    if (adv.beer >= adv.maxBeer) {
      return { ...adv, lastBeerRegenAt: now };
    }
    const elapsed = Math.max(0, now - (adv.lastBeerRegenAt || now));
    const gained = Math.floor(elapsed / REGEN_MS);
    if (gained <= 0) return adv;
    return {
      ...adv,
      beer: Math.min(adv.maxBeer, adv.beer + gained),
      lastBeerRegenAt: adv.lastBeerRegenAt + gained * REGEN_MS,
    };
  });
  return { ...save, adventurers };
}

export function applyRunOutcomeToSave(save: SaveState, run: DungeonRunState): {
  nextSave: SaveState;
  lostNames: string[];
  levelUps: number;
  rewardStatPts: number;
  rewardBeer: number;
} {
  const adv = save.adventurers.find((a) => a.id === save.activeAdventurerId) || save.adventurers[0];
  let nextStash = [...save.stash];
  const lostNames: string[] = [];
  let levelUps = 0;
  let rewardStatPts = 0;
  let rewardBeer = 0;

  let nextExp = adv.exp + run.player.expGained;
  let nextLevel = adv.level;
  let nextExpToNext = adv.expToNext;
  let nextUnspent = adv.unspentPoints;

  while (nextExp >= nextExpToNext) {
    nextExp -= nextExpToNext;
    nextLevel += 1;
    nextExpToNext = expForLevel(nextLevel);
    nextUnspent += 3;
    levelUps += 1;
  }

  let nextGold = adv.gold;
  const nextClears = { ...adv.stageClears };
  const prevBestFloor = adv.stageBestFloor[run.stageId] ?? 0;
  const nextBestFloorMap = {
    ...adv.stageBestFloor,
    [run.stageId]: Math.max(prevBestFloor, run.floor),
  };

  const discoveredGear = new Set(adv.discoveredGearTemplateIds);
  const discoveredEnemies = new Set(adv.discoveredEnemyIds);
  let nextEquippedIds = { ...adv.equippedIds };

  if (run.status === 'extracted' || run.status === 'cleared') {
    nextGold += run.player.goldGained;
    for (const item of run.lootedItems) {
      nextStash.unshift(item);
      discoveredGear.add(item.templateId);
    }
    if (run.status === 'cleared') {
      nextClears[run.stageId] = (nextClears[run.stageId] ?? 0) + 1;
      rewardStatPts = run.deepMode === 'deep+' ? 4 : 2;
      rewardBeer = run.deepMode === 'deep+' ? 2 : 1;
      nextUnspent += rewardStatPts;
    }
  } else if (run.status === 'dead') {
    const equippedKeys: Array<'weapon' | 'armor' | 'ring'> = ['weapon', 'armor', 'ring'];
    for (const slot of equippedKeys) {
      const id = nextEquippedIds[slot];
      if (!id) continue;
      const item = nextStash.find((g) => g.id === id);
      if (item && !item.locked) {
        lostNames.push(item.name);
        nextStash = nextStash.filter((g) => g.id !== id);
        nextEquippedIds[slot] = null;
      }
    }
    for (const item of run.lootedItems) {
      lostNames.push(`${item.name} (oförsäkrat byte)`);
    }
  }

  const nextAdv: AdventurerProfile = {
    ...adv,
    equippedIds: nextEquippedIds,
    level: nextLevel,
    exp: nextExp,
    expToNext: nextExpToNext,
    gold: nextGold,
    beer: Math.min(adv.maxBeer, adv.beer + rewardBeer),
    unspentPoints: nextUnspent,
    traitPoints: adv.traitPoints + (run.status === 'cleared' ? 2 : run.status === 'extracted' ? 1 : 0),
    stageClears: nextClears,
    stageBestFloor: nextBestFloorMap,
    discoveredGearTemplateIds: Array.from(discoveredGear),
    discoveredEnemyIds: Array.from(discoveredEnemies),
    records: {
      runsStarted: adv.records.runsStarted + 1,
      runsEnded: adv.records.runsEnded + 1,
      runsExtracted: adv.records.runsExtracted + (run.status === 'extracted' || run.status === 'cleared' ? 1 : 0),
      bestFloor: Math.max(adv.records.bestFloor, run.floor),
      bestStage: run.status === 'cleared' && !run.isEndless ? run.stageLabel : adv.records.bestStage,
      endlessBestFloor: run.isEndless
        ? Math.max(adv.records.endlessBestFloor, run.floor)
        : adv.records.endlessBestFloor,
      maxDmgDealt: Math.max(adv.records.maxDmgDealt, run.maxDmgThisRun),
      maxHealDone: Math.max(adv.records.maxHealDone, run.maxHealThisRun),
      enemiesSlain: adv.records.enemiesSlain + run.killsThisRun,
      bossesSlain: adv.records.bossesSlain + (run.status === 'cleared' ? 1 : 0),
    },
  };

  return {
    nextSave: {
      ...save,
      adventurers: save.adventurers.map((a) => (a.id === adv.id ? nextAdv : a)),
      stash: nextStash,
    },
    lostNames,
    levelUps,
    rewardStatPts,
    rewardBeer,
  };
}

const RUN_STORAGE_KEY = 'abgmk_run_v1';

/** Persist an in-progress dungeon run so it survives a restart. */
export function persistRunState(run: DungeonRunState | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!run || run.status !== 'running') {
      window.localStorage.removeItem(RUN_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(RUN_STORAGE_KEY, JSON.stringify(run));
  } catch {
    // Ignore storage quota issues
  }
}

/** Load a saved in-progress run, or null if none / invalid / finished. */
export function loadRunState(): DungeonRunState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(RUN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DungeonRunState;
    if (!parsed || parsed.status !== 'running' || typeof parsed.floor !== 'number') {
      window.localStorage.removeItem(RUN_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearRunState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(RUN_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
