import { rollBoonDraft } from '../data/boons';
import { rollRandomLoot } from '../data/items';
import { ALL_STAGES, ENEMY_TEMPLATES, STAGE_NODE_FALLBACK } from '../data/stages_helper';
import {
  AdventurerProfile,
  DungeonRunState,
  EnemyEntity,
  GearItem,
  StageNodeDef,
  TileType,
} from '../types/game';
import { computeDerivedStats, getEquippedItems } from './stats';

export function getStageDef(stageId: string): StageNodeDef {
  return ALL_STAGES.find((s) => s.id === stageId) || STAGE_NODE_FALLBACK;
}

const GRID_W = 13;
const GRID_H = 11;

function createFloorLayout(
  stage: StageNodeDef,
  floor: number,
  deepPlus: boolean,
  profileLevel: number
): {
  tiles: TileType[][];
  startX: number;
  startY: number;
  enemies: EnemyEntity[];
} {
  const tiles: TileType[][] = Array.from({ length: GRID_H }, (_, y) =>
    Array.from({ length: GRID_W }, (__, x) =>
      x === 0 || y === 0 || x === GRID_W - 1 || y === GRID_H - 1 ? 'wall' : 'floor'
    )
  );

  const pillarCount = 5 + (floor % 3);
  for (let i = 0; i < pillarCount; i++) {
    const px = 2 + Math.floor(Math.random() * (GRID_W - 4));
    const py = 2 + Math.floor(Math.random() * (GRID_H - 4));
    if (!(px <= 3 && py >= GRID_H - 3) && !(px >= GRID_W - 4 && py <= 3)) {
      tiles[py][px] = 'wall';
    }
  }

  const startX = 2;
  const startY = GRID_H - 3;
  tiles[startY][startX] = 'floor';

  const stairsX = GRID_W - 3;
  const stairsY = 2;
  const isFinalNormalFloor = !stage.isEndless && floor === 10;
  tiles[stairsY][stairsX] = isFinalNormalFloor ? 'floor' : 'stairs';

  const emptyCells: Array<{ x: number; y: number }> = [];
  for (let y = 1; y < GRID_H - 1; y++) {
    for (let x = 1; x < GRID_W - 1; x++) {
      if (tiles[y][x] === 'floor' && !(x === startX && y === startY) && !(x === stairsX && y === stairsY)) {
        emptyCells.push({ x, y });
      }
    }
  }
  emptyCells.sort(() => Math.random() - 0.5);
  const takeCell = () => emptyCells.pop();

  if (stage.environmentTraits.includes('Swamp')) {
    for (let i = 0; i < 6; i++) {
      const c = takeCell();
      if (c) tiles[c.y][c.x] = 'swamp';
    }
  }
  if (stage.environmentTraits.includes('Spikes')) {
    for (let i = 0; i < 4; i++) {
      const c = takeCell();
      if (c) tiles[c.y][c.x] = 'spikes';
    }
  }

  if (floor === 1 || floor % 3 === 0) {
    const c = takeCell();
    if (c) tiles[c.y][c.x] = 'shrine';
  }
  if (floor % 4 === 0) {
    const c = takeCell();
    if (c) tiles[c.y][c.x] = 'font';
  }

  const chestCount = floor % 2 === 0 ? 2 : 1;
  for (let i = 0; i < chestCount; i++) {
    const c = takeCell();
    if (c) tiles[c.y][c.x] = 'chest';
  }
  for (let i = 0; i < 3; i++) {
    const c = takeCell();
    if (c) tiles[c.y][c.x] = 'gold';
  }
  for (let i = 0; i < 2; i++) {
    const c = takeCell();
    if (c) tiles[c.y][c.x] = 'food';
  }

  const zoneMult = stage.isEndless ? 1.5 + floor * 0.25 : stage.zone === 3 ? 3.2 : stage.zone === 2 ? 1.9 : 1.0;
  const stageIdx = Math.max(1, ALL_STAGES.findIndex((s) => s.id === stage.id) + 1);
  const scaleFactor =
    (0.75 + stageIdx * 0.18 + floor * 0.15) *
    zoneMult *
    (deepPlus ? 1.45 : 1) *
    (1 + Math.max(0, profileLevel - 1) * 0.035);

  const frenzyBonus = stage.environmentTraits.includes('Frenzy') ? 1.15 : 1;
  const normalKeys = ['slime', 'imp', 'spider', 'skeleton'];
  const enemyCount = isFinalNormalFloor ? 2 : 3 + Math.min(3, Math.floor(floor / 2));

  const enemies: EnemyEntity[] = [];
  for (let i = 0; i < enemyCount; i++) {
    const c = takeCell();
    if (!c) break;
    const key = normalKeys[Math.floor(Math.random() * normalKeys.length)];
    const tpl = ENEMY_TEMPLATES[key];
    enemies.push({
      id: `en_${floor}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      templateId: tpl.templateId,
      name: tpl.name,
      x: c.x,
      y: c.y,
      hp: Math.round(tpl.baseHp * scaleFactor),
      maxHp: Math.round(tpl.baseHp * scaleFactor),
      atk: Math.round(tpl.baseAtk * scaleFactor * frenzyBonus),
      def: Math.round(tpl.baseDef * scaleFactor),
      eva: tpl.eva,
      expReward: Math.round(tpl.exp * scaleFactor * (stage.environmentTraits.includes('Frenzy') ? 1.25 : 1)),
      goldReward: Math.round(tpl.gold * scaleFactor * (deepPlus ? 1.6 : 1)),
      kind: 'normal',
      spriteKey: tpl.spriteKey,
      slowTurns: 0,
      poisonStacks: 0,
      poisonTurns: 0,
      poisonDmgPerStack: 0,
      armorShredPct: 0,
      vulnTurns: 0,
      stunTurns: 0,
      charmedTurns: 0,
      hitFlash: 0,
    });
  }

  if (floor % 3 === 0) {
    const c = takeCell();
    if (c) {
      const tpl = ENEMY_TEMPLATES.abyss_knight;
      enemies.push({
        id: `en_elite_${floor}`,
        templateId: tpl.templateId,
        name: tpl.name,
        x: c.x,
        y: c.y,
        hp: Math.round(tpl.baseHp * scaleFactor),
        maxHp: Math.round(tpl.baseHp * scaleFactor),
        atk: Math.round(tpl.baseAtk * scaleFactor * frenzyBonus),
        def: Math.round(tpl.baseDef * scaleFactor),
        eva: tpl.eva,
        expReward: Math.round(tpl.exp * scaleFactor),
        goldReward: Math.round(tpl.gold * scaleFactor * (deepPlus ? 1.6 : 1)),
        kind: 'elite',
        spriteKey: tpl.spriteKey,
        slowTurns: 0,
        poisonStacks: 0,
        poisonTurns: 0,
        poisonDmgPerStack: 0,
        armorShredPct: 0,
        vulnTurns: 0,
        stunTurns: 0,
        charmedTurns: 0,
        hitFlash: 0,
      });
    }
  }

  if (isFinalNormalFloor || (stage.isEndless && floor % 5 === 0)) {
    const tpl = ENEMY_TEMPLATES.demon_king;
    enemies.push({
      id: `en_boss_${floor}`,
      templateId: tpl.templateId,
      name: stage.bossName || tpl.name,
      x: stairsX,
      y: stairsY,
      hp: Math.round(tpl.baseHp * scaleFactor),
      maxHp: Math.round(tpl.baseHp * scaleFactor),
      atk: Math.round(tpl.baseAtk * scaleFactor * frenzyBonus),
      def: Math.round(tpl.baseDef * scaleFactor),
      eva: tpl.eva,
      expReward: Math.round(tpl.exp * scaleFactor),
      goldReward: Math.round(tpl.gold * scaleFactor * (deepPlus ? 1.8 : 1)),
      kind: 'boss',
      spriteKey: tpl.spriteKey,
      slowTurns: 0,
      poisonStacks: 0,
      poisonTurns: 0,
      poisonDmgPerStack: 0,
      armorShredPct: 0,
      vulnTurns: 0,
      stunTurns: 0,
      charmedTurns: 0,
      hitFlash: 0,
    });
  }

  return { tiles, startX, startY, enemies };
}

function updateVisibility(
  tiles: TileType[][],
  explored: boolean[][],
  visible: boolean[][],
  px: number,
  py: number,
  sight: number
) {
  for (let y = 0; y < tiles.length; y++) {
    for (let x = 0; x < tiles[0].length; x++) {
      const dist = Math.hypot(x - px, y - py);
      const isVis = dist <= sight;
      visible[y][x] = isVis;
      if (isVis) explored[y][x] = true;
    }
  }
}

export function createDungeonRun(
  profile: AdventurerProfile,
  stash: GearItem[],
  stageId: string,
  deepMode: 'standard' | 'deep+'
): DungeonRunState {
  const stage = getStageDef(stageId);
  const deepPlus = deepMode === 'deep+';
  const stats = computeDerivedStats(profile, stash);
  const { tiles, startX, startY, enemies } = createFloorLayout(stage, 1, deepPlus, profile.level);
  const explored = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(false));
  const visible = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(false));
  const sight = Math.max(2, 4 - (stage.environmentTraits.includes('Dark') ? 2 : 0));
  updateVisibility(tiles, explored, visible, startX, startY, sight);

  return {
    runId: `run_${Date.now()}`,
    stageId: stage.id,
    stageLabel: stage.label,
    isEndless: Boolean(stage.isEndless),
    deepMode,
    environmentTraits: stage.environmentTraits,
    floor: 1,
    maxFloor: stage.isEndless ? 999 : 10,
    turn: 0,
    gridWidth: GRID_W,
    gridHeight: GRID_H,
    tiles,
    explored,
    visible,
    player: {
      x: startX,
      y: startY,
      hp: stats.maxHp,
      mp: stats.maxMp,
      expGained: 0,
      goldGained: 0,
      hpPotions: Math.min(3, profile.potions.hpOwned),
      mpPotions: Math.min(3, profile.potions.mpOwned),
      teleportCharge: 0,
      teleportMax: profile.potions.teleportChargeMax,
      attackCounter: 0,
      spiritTurns: 0,
      ringCooldown: 0,
      armorTeleportCooldown: 0,
      moveSprintStacks: 0,
      rebirthUsedThisRun: false,
      invulnTurns: 0,
      rebirthBuffTurns: 0,
      regenBuffTurns: 0,
      poisonCoatTurns: 0,
      relentlessStacks: 0,
      keepMomentumTurns: 0,
      slowTurns: 0,
      hitsTakenThisTurn: 0,
      hitFlash: 0,
    },
    enemies,
    lootedItems: [],
    activeBoons: [],
    boonChoices: null,
    rerollsLeft: 1,
    maxDmgThisRun: 0,
    maxHealThisRun: 0,
    killsThisRun: 0,
    logs: [
      {
        id: 'log_start',
        text: `Klev in i ${stage.isEndless ? 'Endless Dungeon' : `Stage ${stage.label}`} (${deepPlus ? 'Deep+' : 'Standard'}).`,
        tone: 'info',
      },
    ],
    floatingTexts: [],
    effects: [],
    status: 'running',
    lostGearNames: [],
  };
}

function bfsNextStep(
  tiles: TileType[][],
  enemies: EnemyEntity[],
  sx: number,
  sy: number,
  isTarget: (x: number, y: number) => boolean
): { x: number; y: number } | null {
  const h = tiles.length;
  const w = tiles[0].length;
  const queue: Array<{ x: number; y: number; firstStep?: { x: number; y: number } }> = [{ x: sx, y: sy }];
  const visited = new Set<string>([`${sx},${sy}`]);
  const dirs = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (!(cur.x === sx && cur.y === sy) && isTarget(cur.x, cur.y)) {
      return cur.firstStep || { x: cur.x, y: cur.y };
    }
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const key = `${nx},${ny}`;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || visited.has(key)) continue;
      if (tiles[ny][nx] === 'wall') continue;
      const blockedByEnemy = enemies.some((e) => e.x === nx && e.y === ny && !isTarget(nx, ny));
      if (blockedByEnemy) continue;
      visited.add(key);
      queue.push({
        x: nx,
        y: ny,
        firstStep: cur.firstStep || { x: nx, y: ny },
      });
    }
  }
  return null;
}

export interface StepEvents {
  slashed?: boolean;
  crit?: boolean;
  hurt?: boolean;
  magic?: boolean;
  heal?: boolean;
  coin?: boolean;
  boon?: boolean;
  defeat?: boolean;
  cleared?: boolean;
}

export function stepDungeonTurn(
  prev: DungeonRunState,
  profile: AdventurerProfile,
  stash: GearItem[]
): { next: DungeonRunState; events: StepEvents } {
  if (prev.status !== 'running') {
    return { next: prev, events: {} };
  }

  const events: StepEvents = {};
  const now = Date.now();
  const next: DungeonRunState = {
    ...prev,
    turn: prev.turn + 1,
    tiles: prev.tiles.map((row) => [...row]),
    explored: prev.explored.map((row) => [...row]),
    visible: prev.visible.map((row) => [...row]),
    player: { ...prev.player, hitsTakenThisTurn: 0, hitFlash: 0 },
    enemies: prev.enemies.map((e) => ({ ...e, hitFlash: 0 })),
    lootedItems: [...prev.lootedItems],
    activeBoons: [...prev.activeBoons],
    logs: [...prev.logs],
    floatingTexts: prev.floatingTexts.filter((ft) => now - ft.createdAt < 900),
    effects: prev.effects.filter((ef) => now - ef.createdAt < 450),
  };

  const pushLog = (text: string, tone: DungeonRunState['logs'][number]['tone']) => {
    next.logs.unshift({ id: `l_${now}_${Math.random()}`, text, tone });
    if (next.logs.length > 24) next.logs.length = 24;
  };
  const pushFloat = (x: number, y: number, text: string, color: string, isBig = false) => {
    next.floatingTexts.push({ id: `ft_${now}_${Math.random()}`, x, y, text, color, createdAt: now, isBig });
  };
  const pushEffect = (x: number, y: number, kind: DungeonRunState['effects'][number]['kind']) => {
    next.effects.push({ id: `ef_${now}_${Math.random()}`, x, y, kind, createdAt: now });
  };

  const gear = getEquippedItems(profile, stash);
  const stats = computeDerivedStats(profile, stash, next.activeBoons);
  const stage = getStageDef(next.stageId);
  const sight = Math.max(2, 4 - (next.environmentTraits.includes('Dark') ? 2 : 0));
  const goldBonusMult =
    (1 + (profile.envTraitRanks?.env_gold ?? 0) * 0.12) *
    (profile.cathedralBlessing === 'fortune' ? 1.25 : 1);

  if (next.player.ringCooldown > 0) next.player.ringCooldown -= 1;
  if (next.player.armorTeleportCooldown > 0) next.player.armorTeleportCooldown -= 1;
  if (next.player.invulnTurns > 0) next.player.invulnTurns -= 1;
  if (next.player.rebirthBuffTurns > 0) next.player.rebirthBuffTurns -= 1;
  if (next.player.spiritTurns > 0) next.player.spiritTurns -= 1;
  if (next.player.regenBuffTurns > 0) next.player.regenBuffTurns -= 1;
  if (next.player.poisonCoatTurns > 0) next.player.poisonCoatTurns -= 1;
  if (next.player.keepMomentumTurns > 0) next.player.keepMomentumTurns -= 1;
  if (next.player.slowTurns > 0) next.player.slowTurns -= 1;

  const regenPct = stats.hpRegenPct + (next.player.regenBuffTurns > 0 ? 2.5 : 0);
  if (regenPct > 0 && next.player.hp < stats.maxHp) {
    const healAmt = Math.max(1, Math.round((stats.maxHp * regenPct) / 100));
    next.player.hp = Math.min(stats.maxHp, next.player.hp + healAmt);
  }
  if (next.turn % 2 === 0 && next.player.mp < stats.maxMp) {
    next.player.mp = Math.min(stats.maxMp, next.player.mp + 2);
  }

  if (next.player.hp < stats.maxHp * 0.32 && next.player.hpPotions > 0) {
    next.player.hpPotions -= 1;
    const healAmt = Math.round(stats.maxHp * 0.45);
    next.player.hp = Math.min(stats.maxHp, next.player.hp + healAmt);
    next.maxHealThisRun = Math.max(next.maxHealThisRun, healAmt);
    pushFloat(next.player.x, next.player.y, `+${healAmt}`, '#4ADE80');
    pushEffect(next.player.x, next.player.y, 'heal');
    pushLog(`Använde HP Potion automatiskt (+${healAmt} HP).`, 'heal');
    events.heal = true;
  }

  const healPlayer = (amt: number, source?: string) => {
    if (amt <= 0) return;
    next.player.hp = Math.min(stats.maxHp, next.player.hp + amt);
    next.maxHealThisRun = Math.max(next.maxHealThisRun, amt);
    pushFloat(next.player.x, next.player.y, `+${amt}`, '#4ADE80');
    if (source) pushLog(`[${source}] HP +${amt}`, 'heal');
    events.heal = true;
  };

  // Ring Spell Auto-Cast
  const ring = gear.ring;
  const enemiesNear = next.enemies.filter((e) => Math.hypot(e.x - next.player.x, e.y - next.player.y) <= 2.5);
  if (ring && ring.effect.ringKind && ring.effect.ringKind !== 'rebirth' && next.player.ringCooldown === 0 && enemiesNear.length > 0) {
    const mpCost = ring.effect.mpCost ?? 20;
    if (next.player.mp >= mpCost) {
      const azureDouble = gear.armor?.effect.azureConduit && next.player.mp >= stats.maxMp * 0.85 ? 2 : 1;
      next.player.mp -= mpCost;
      next.player.ringCooldown = ring.effect.cooldownTurns ?? 6;
      const rollSuccess = Math.random() * 100 <= stats.spellSuccessPct;
      if (rollSuccess) {
        events.magic = true;
        const ringBonusMult =
          (1 + next.activeBoons.reduce((acc, b) => acc + (b.ringDmgPct ?? 0), 0) / 100) * azureDouble;
        const ringLifestealPct = next.activeBoons.reduce((acc, b) => acc + (b.ringLifestealPct ?? 0), 0);

        if (ring.effect.ringKind === 'typhoon') {
          let totalDmg = 0;
          for (const target of enemiesNear) {
            const dmg = Math.round(38 * stats.matk * ringBonusMult);
            target.hp -= dmg;
            target.hitFlash = 1;
            if (target.kind === 'normal') target.stunTurns = 1;
            totalDmg += dmg;
            pushFloat(target.x, target.y, `${dmg}`, '#60A5FA', true);
            pushEffect(target.x, target.y, 'typhoon');
          }
          next.maxDmgThisRun = Math.max(next.maxDmgThisRun, totalDmg);
          pushLog(`[Typhoon Ring] träffade ${enemiesNear.length} fiender för ${totalDmg}!`, 'dmg');
          if (ringLifestealPct > 0) healPlayer(Math.max(2, Math.round((totalDmg * ringLifestealPct) / 100)), 'Ring Lifesteal');
        } else if (ring.effect.ringKind === 'regen') {
          next.player.regenBuffTurns = 15;
          pushEffect(next.player.x, next.player.y, 'heal');
          pushLog('[Regeneration Ring] aktiverad i 15 turer.', 'heal');
        } else if (ring.effect.ringKind === 'poison') {
          next.player.poisonCoatTurns = 10;
          pushEffect(next.player.x, next.player.y, 'fire');
          pushLog('[Deadly Poison Coating] aktiv i 10 turer.', 'info');
        } else if (ring.effect.ringKind === 'fire_ice') {
          const target = enemiesNear[0];
          if (next.player.hp >= stats.maxHp * 0.5) {
            const dmg = Math.round(48 * stats.matk * ringBonusMult);
            target.hp -= dmg;
            target.vulnTurns = 5;
            target.hitFlash = 1;
            next.maxDmgThisRun = Math.max(next.maxDmgThisRun, dmg);
            pushFloat(target.x, target.y, `${dmg}`, '#FB923C', true);
            pushEffect(target.x, target.y, 'fire');
            pushLog(`[Fire-Ice Ring] eldkula träffade ${target.name} för ${dmg}!`, 'dmg');
            if (ringLifestealPct > 0) healPlayer(Math.max(2, Math.round((dmg * ringLifestealPct) / 100)), 'Ring Lifesteal');
          } else {
            const dmg = Math.round(30 * stats.matk * ringBonusMult);
            target.hp -= dmg;
            target.slowTurns = 3;
            pushFloat(target.x, target.y, `${dmg}`, '#38BDF8');
            healPlayer(Math.round(stats.maxHp * 0.12), 'Fire-Ice Ring');
          }
        }
      } else {
        pushLog(`[${ring.name}] misslyckades att kasta.`, 'warn');
      }
    }
  }

  const adjacentEnemies = next.enemies.filter(
    (e) => e.hp > 0 && Math.abs(e.x - next.player.x) <= 1 && Math.abs(e.y - next.player.y) <= 1
  );
  const visibleEnemies = next.enemies.filter((e) => e.hp > 0 && next.visible[e.y]?.[e.x]);

  const attackTargets =
    gear.weapon?.effect.sightCleave && visibleEnemies.length > 0
      ? visibleEnemies
      : adjacentEnemies.length > 0
        ? [adjacentEnemies[0]]
        : [];

  if (attackTargets.length > 0) {
    if (gear.weapon?.effect.hpCostPctPerAttack) {
      const hpCost = Math.floor((stats.maxHp * gear.weapon.effect.hpCostPctPerAttack) / 100);
      next.player.hp = Math.max(1, next.player.hp - hpCost);
    }

    const hordeBonusPct =
      visibleEnemies.length > 1
        ? next.activeBoons.reduce((acc, b) => acc + (b.hordeCleavePct ?? 0), 0) * visibleEnemies.length
        : 0;

    for (const target of attackTargets) {
      const hitChance = Math.min(98, Math.max(60, 88 + (stats.hit - target.eva) * 2));
      if (Math.random() * 100 > hitChance) {
        pushFloat(target.x, target.y, 'Miss', '#94A3B8');
        continue;
      }

      const isCrit = Math.random() * 100 < stats.crit;
      let critMult = isCrit ? stats.critDmg / 100 : 1;
      if (isCrit && gear.weapon?.effect.critGamble) {
        critMult = 0.7 + Math.random() * 2.5;
      }

      let dmgMult = 1 + hordeBonusPct / 100;
      if (next.player.rebirthBuffTurns > 0) dmgMult += 0.5;
      if (next.player.keepMomentumTurns > 0) dmgMult += 0.12;
      if (next.player.relentlessStacks > 0) dmgMult += next.player.relentlessStacks * 0.03;
      if (gear.weapon?.effect.moveSpeedStrike && next.player.moveSprintStacks > 0) {
        dmgMult += next.player.moveSprintStacks * stats.spd * 0.25;
      }
      if (target.vulnTurns > 0) dmgMult += 0.2;
      if (target.kind !== 'normal') {
        const bossBonus = next.activeBoons.reduce((acc, b) => acc + (b.bossDmgPct ?? 0), 0);
        dmgMult += bossBonus / 100;
      }

      const effectiveDef = Math.max(0, target.def * (1 - target.armorShredPct / 100));
      const dmg = Math.max(4, Math.round(stats.atk * dmgMult * critMult - effectiveDef * 0.55));
      target.hp -= dmg;
      target.hitFlash = 1;
      next.maxDmgThisRun = Math.max(next.maxDmgThisRun, dmg);

      if (isCrit) {
        events.crit = true;
        pushEffect(target.x, target.y, 'crit');
        pushFloat(target.x, target.y, `${dmg}!`, '#FBBF24', true);
      } else {
        events.slashed = true;
        pushEffect(target.x, target.y, 'slash');
        pushFloat(target.x, target.y, `${dmg}`, '#F8FAFC');
      }

      if (gear.weapon?.effect.armorShredPct) {
        target.armorShredPct = Math.min(32, target.armorShredPct + gear.weapon.effect.armorShredPct);
      }

      if (gear.weapon?.effect.spiritEveryHits) {
        next.player.attackCounter += 1;
        if (next.player.attackCounter >= gear.weapon.effect.spiritEveryHits) {
          next.player.attackCounter = 0;
          next.player.spiritTurns = 6;
          const spiritDmg = Math.round(stats.atk * 0.75 + stats.int * 1.4);
          target.hp -= spiritDmg;
          pushEffect(target.x, target.y, 'spirit');
          pushFloat(target.x, target.y, `${spiritDmg}`, '#C084FC', true);
          pushLog(`[Call of the Spirits] ande slog ${target.name} för ${spiritDmg}!`, 'dmg');
        }
      }

      if (next.player.spiritTurns > 0) {
        const aidDmg = Math.round(stats.atk * 0.35 + stats.int * 0.8);
        target.hp -= aidDmg;
        pushFloat(target.x, target.y, `+${aidDmg}`, '#E879F9');
      }

      if (gear.weapon?.effect.dexMultiHitFactor) {
        const chance = Math.min(90, stats.dex * gear.weapon.effect.dexMultiHitFactor);
        if (Math.random() * 100 < chance) {
          const extraDmg = Math.round(dmg * 0.65);
          target.hp -= extraDmg;
          pushFloat(target.x, target.y, `${extraDmg}`, '#38BDF8');
        }
      }

      if (next.player.poisonCoatTurns > 0) {
        target.poisonStacks = Math.min(5, target.poisonStacks + 1);
        target.poisonTurns = 10;
        target.poisonDmgPerStack = Math.max(4, Math.round(stats.dex * 0.18));
      }

      if (next.activeBoons.some((b) => (b.onHitStackWpnPct ?? 0) > 0)) {
        next.player.relentlessStacks = Math.min(12, next.player.relentlessStacks + 1);
      }
    }
    next.player.moveSprintStacks = 0;
  } else {
    let step =
      visibleEnemies.length > 0
        ? bfsNextStep(next.tiles, next.enemies, next.player.x, next.player.y, (x, y) =>
            visibleEnemies.some((e) => e.x === x && e.y === y)
          )
        : null;

    if (!step) {
      step = bfsNextStep(next.tiles, next.enemies, next.player.x, next.player.y, (x, y) => {
        const t = next.tiles[y][x];
        return next.visible[y][x] && (t === 'shrine' || t === 'chest' || t === 'font' || t === 'food' || t === 'gold');
      });
    }
    if (!step) {
      step = bfsNextStep(next.tiles, next.enemies, next.player.x, next.player.y, (x, y) => !next.explored[y][x]);
    }
    if (!step) {
      step = bfsNextStep(next.tiles, next.enemies, next.player.x, next.player.y, (x, y) => next.tiles[y][x] === 'stairs');
    }

    if (step) {
      next.player.x = step.x;
      next.player.y = step.y;
      next.player.moveSprintStacks = Math.min(8, next.player.moveSprintStacks + 1);
      next.player.teleportCharge = Math.min(next.player.teleportMax, next.player.teleportCharge + 1);
      updateVisibility(next.tiles, next.explored, next.visible, next.player.x, next.player.y, sight);

      const steppedTile = next.tiles[step.y][step.x];
      if (steppedTile === 'swamp') {
        next.player.slowTurns = 2;
        pushLog('[Player] klev i träsk — Move Speed sänkt.', 'info');
      } else if (steppedTile === 'spikes') {
        const trapDmg = Math.max(4, Math.round(stats.maxHp * 0.06));
        next.player.hp = Math.max(1, next.player.hp - trapDmg);
        next.player.hitFlash = 1;
        pushFloat(step.x, step.y, `-${trapDmg}`, '#F87171');
        pushLog(`Spikfälla gav ${trapDmg} skada!`, 'enemy');
        events.hurt = true;
      } else if (steppedTile === 'gold') {
        const g = Math.round((8 + next.floor * 5 + (next.deepMode === 'deep+' ? 7 : 0)) * goldBonusMult);
        next.player.goldGained += g;
        next.tiles[step.y][step.x] = 'floor';
        pushFloat(step.x, step.y, `+${g}G`, '#FBBF24');
        events.coin = true;
        const goldHeal = next.activeBoons.reduce((acc, b) => acc + (b.goldChanceHp ?? 0), 0);
        if (goldHeal > 0) healPlayer(goldHeal, 'Petty Collection');
      } else if (steppedTile === 'food') {
        const foodMult = next.activeBoons.some((b) => (b.foodMult ?? 1) > 1) ? 2 : 1;
        const healAmt = Math.round(stats.maxHp * 0.16 * foodMult);
        next.tiles[step.y][step.x] = 'floor';
        healPlayer(healAmt, 'Mat');
      } else if (steppedTile === 'font') {
        next.tiles[step.y][step.x] = 'floor';
        const healAmt = Math.round(stats.maxHp * 0.35);
        next.player.mp = Math.min(stats.maxMp, next.player.mp + Math.round(stats.maxMp * 0.4));
        healPlayer(healAmt, 'Holy Font');
      } else if (steppedTile === 'chest') {
        next.tiles[step.y][step.x] = 'floor';
        const g = Math.round((18 + next.floor * 6) * goldBonusMult);
        next.player.goldGained += g;
        const drop = rollRandomLoot(next.floor, next.deepMode === 'deep+');
        next.lootedItems.push(drop);
        pushFloat(step.x, step.y, `${drop.name}`, '#FBBF24');
        pushLog(`Öppnade kista: +${g}G & [${drop.rarity}] ${drop.name}!`, 'loot');
        events.coin = true;
      } else if (steppedTile === 'shrine') {
        next.tiles[step.y][step.x] = 'floor';
        const draft = rollBoonDraft(
          next.activeBoons.map((b) => b.id),
          profile.bannedBoonIds || []
        );
        next.boonChoices = draft;
        next.rerollsLeft = 1;
        next.status = 'boon_draft';
        pushLog('Staty välsignar dig — välj en Boon!', 'boon');
        events.boon = true;
      } else if (steppedTile === 'stairs' && next.enemies.length === 0) {
        const nextFloor = next.floor + 1;
        const layout = createFloorLayout(stage, nextFloor, next.deepMode === 'deep+', profile.level);
        next.floor = nextFloor;
        next.tiles = layout.tiles;
        next.enemies = layout.enemies;
        next.player.x = layout.startX;
        next.player.y = layout.startY;
        next.explored = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(false));
        next.visible = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(false));
        updateVisibility(next.tiles, next.explored, next.visible, next.player.x, next.player.y, sight);
        pushLog(`Gick ner till Våning ${nextFloor}${next.isEndless ? '' : '/10'}.`, 'info');
        return { next, events };
      }
    }
  }

  const survivingEnemies: EnemyEntity[] = [];
  for (const en of next.enemies) {
    if (en.poisonTurns > 0 && en.hp > 0) {
      const pDmg = en.poisonStacks * en.poisonDmgPerStack;
      en.hp -= pDmg;
      en.poisonTurns -= 1;
      pushFloat(en.x, en.y, `${pDmg}`, '#A855F7');
    }

    if (en.hp <= 0) {
      next.killsThisRun += 1;
      next.player.expGained += en.expReward;
      next.player.goldGained += Math.round(en.goldReward * goldBonusMult);
      next.player.teleportCharge = Math.min(next.player.teleportMax, next.player.teleportCharge + 2);
      pushFloat(en.x, en.y, `exp ${en.expReward}`, '#FDE047');
      pushLog(`Besegrade ${en.name} (+${en.expReward} EXP).`, 'loot');

      const killHpPct = next.activeBoons.reduce((acc, b) => acc + (b.onKillHpPct ?? 0), 0);
      if (killHpPct > 0) healPlayer(Math.max(3, Math.round((stats.maxHp * killHpPct) / 100)), 'Devour Strike');

      const killMp = next.activeBoons.reduce((acc, b) => acc + (b.onKillMp ?? 0), 0);
      if (killMp > 0) next.player.mp = Math.min(stats.maxMp, next.player.mp + killMp);

      if (en.kind !== 'normal') {
        const drop = rollRandomLoot(next.floor + 1, next.deepMode === 'deep+');
        next.lootedItems.push(drop);
        pushLog(`${en.name} tappade [${drop.rarity}] ${drop.name}!`, 'loot');
      }
    } else {
      survivingEnemies.push(en);
    }
  }
  next.enemies = survivingEnemies;

  if (!next.isEndless && next.floor === 10 && next.enemies.length === 0) {
    next.status = 'cleared';
    events.cleared = true;
    pushLog(`Boss besegrad! Stage ${next.stageLabel} avklarad!`, 'boon');
    return { next, events };
  }

  if (next.tiles[next.player.y][next.player.x] === 'stairs' && next.enemies.length === 0 && next.status === 'running') {
    const nextFloor = next.floor + 1;
    const layout = createFloorLayout(stage, nextFloor, next.deepMode === 'deep+', profile.level);
    next.floor = nextFloor;
    next.tiles = layout.tiles;
    next.enemies = layout.enemies;
    next.player.x = layout.startX;
    next.player.y = layout.startY;
    next.explored = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(false));
    next.visible = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(false));
    updateVisibility(next.tiles, next.explored, next.visible, next.player.x, next.player.y, sight);
    pushLog(`Alla fiender besegrade — vidare till Våning ${nextFloor}${next.isEndless ? '' : '/10'}.`, 'info');
    return { next, events };
  }

  for (const en of next.enemies) {
    if (en.stunTurns > 0 || en.charmedTurns > 0) {
      if (en.stunTurns > 0) en.stunTurns -= 1;
      if (en.charmedTurns > 0) en.charmedTurns -= 1;
      continue;
    }
    if (en.slowTurns > 0) en.slowTurns -= 1;
    if (en.vulnTurns > 0) en.vulnTurns -= 1;

    const isAdjacent = Math.abs(en.x - next.player.x) <= 1 && Math.abs(en.y - next.player.y) <= 1;
    if (isAdjacent) {
      const evadeChance = Math.min(55, Math.max(4, stats.eva));
      if (Math.random() * 100 < evadeChance) {
        pushFloat(next.player.x, next.player.y, 'Evade', '#38BDF8');
        continue;
      }
      if (next.player.invulnTurns > 0) {
        pushFloat(next.player.x, next.player.y, 'Invuln', '#FBBF24');
        continue;
      }

      next.player.hitsTakenThisTurn += 1;
      let rawDmg = Math.max(1, en.atk - Math.round(stats.def * 0.52));
      rawDmg = Math.round(rawDmg * stats.dmgTakenMult);

      if (gear.armor?.effect.multiHitReductionPct && next.player.hitsTakenThisTurn > 1) {
        const red = Math.min(54, (next.player.hitsTakenThisTurn - 1) * gear.armor.effect.multiHitReductionPct);
        rawDmg = Math.max(1, Math.round(rawDmg * (1 - red / 100)));
      }

      // Bloodforged MP Absorb Shield
      if (gear.armor?.effect.manaShieldPct && next.player.mp > 0) {
        const absorbed = Math.min(next.player.mp, Math.round((rawDmg * gear.armor.effect.manaShieldPct) / 100));
        next.player.mp -= absorbed;
        rawDmg = Math.max(1, rawDmg - absorbed);
      }

      next.player.hp -= rawDmg;
      next.player.hitFlash = 1;
      events.hurt = true;
      pushFloat(next.player.x, next.player.y, `-${rawDmg}`, '#F87171');
      pushLog(`[${en.name}] gjorde ${rawDmg} skada.`, 'enemy');

      if (gear.armor?.effect.slowOnHit) {
        en.slowTurns = 3;
      }
      if (gear.armor?.effect.charmChancePct && en.kind === 'normal' && Math.random() * 100 < gear.armor.effect.charmChancePct) {
        en.charmedTurns = 4;
        pushFloat(en.x, en.y, 'Charmed!', '#F472B6');
      }
      if (gear.armor?.effect.teleportOnHit && next.player.armorTeleportCooldown === 0 && next.player.hp > 0 && next.player.hp < stats.maxHp * 0.5) {
        next.player.armorTeleportCooldown = 8;
        pushFloat(next.player.x, next.player.y, 'Warp!', '#38BDF8');
      }
      if (en.templateId === 'slime' && Math.random() < 0.3) {
        next.player.slowTurns = 2;
      }

      if (next.player.hp <= 0) {
        const hasRebirth = gear.ring?.effect.ringKind === 'rebirth' && !next.player.rebirthUsedThisRun;
        const rebirthCost = gear.ring?.effect.mpCost ?? 30;
        if (hasRebirth && next.player.mp >= rebirthCost) {
          next.player.mp -= rebirthCost;
          next.player.hp = stats.maxHp;
          next.player.rebirthUsedThisRun = true;
          next.player.invulnTurns = 3;
          next.player.rebirthBuffTurns = 40;
          pushEffect(next.player.x, next.player.y, 'rebirth');
          pushFloat(next.player.x, next.player.y, 'REBIRTH!', '#FBBF24', true);
          pushLog('[Rebirth Ring] räddade dig från döden!', 'boon');
          events.boon = true;
        } else {
          next.player.hp = 0;
          next.status = 'dead';
          next.deathReason = `${en.name} på Våning ${next.floor}${next.isEndless ? '' : '/10'}`;
          events.defeat = true;
          pushLog(`Du föll mot ${en.name} på Våning ${next.floor}...`, 'warn');
          return { next, events };
        }
      }
    } else if (next.visible[en.y]?.[en.x]) {
      const step = bfsNextStep(next.tiles, next.enemies, en.x, en.y, (x, y) => x === next.player.x && y === next.player.y);
      if (step && !(step.x === next.player.x && step.y === next.player.y)) {
        en.x = step.x;
        en.y = step.y;
      }
    }
  }

  return { next, events };
}

export function triggerTeleportPotion(
  prev: DungeonRunState,
  profile: AdventurerProfile,
  stash: GearItem[]
): DungeonRunState {
  if (prev.player.teleportCharge < prev.player.teleportMax) return prev;
  const stats = computeDerivedStats(profile, stash, prev.activeBoons);
  let bestCell = { x: prev.player.x, y: prev.player.y, score: -1 };
  for (let y = 1; y < prev.gridHeight - 1; y++) {
    for (let x = 1; x < prev.gridWidth - 1; x++) {
      const distPlayer = Math.abs(x - prev.player.x) + Math.abs(y - prev.player.y);
      if (distPlayer > 7 || prev.tiles[y][x] === 'wall') continue;
      if (prev.enemies.some((e) => e.x === x && e.y === y)) continue;
      const minEnemyDist =
        prev.enemies.length === 0
          ? 10
          : Math.min(...prev.enemies.map((e) => Math.hypot(e.x - x, e.y - y)));
      if (minEnemyDist > bestCell.score) {
        bestCell = { x, y, score: minEnemyDist };
      }
    }
  }
  const healAmt = Math.round(stats.maxHp * 0.5);
  const sight = Math.max(2, 4 - (prev.environmentTraits.includes('Dark') ? 2 : 0));
  const nextExplored = prev.explored.map((r) => [...r]);
  const nextVisible = prev.visible.map((r) => [...r]);
  updateVisibility(prev.tiles, nextExplored, nextVisible, bestCell.x, bestCell.y, sight);

  return {
    ...prev,
    explored: nextExplored,
    visible: nextVisible,
    player: {
      ...prev.player,
      x: bestCell.x,
      y: bestCell.y,
      teleportCharge: 0,
      hp: Math.min(stats.maxHp, prev.player.hp + healAmt),
    },
    logs: [
      { id: `tp_${Date.now()}`, text: `Teleport Potion: flyttad till säker ruta & +${healAmt} HP!`, tone: 'heal' },
      ...prev.logs.slice(0, 23),
    ],
  };
}
