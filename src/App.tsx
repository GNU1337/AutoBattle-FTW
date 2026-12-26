import { useCallback, useEffect, useState } from 'react';
import { CampView } from './components/CampView';
import { CharacterModal } from './components/CharacterModal';
import { DungeonView } from './components/DungeonView';
import {
  BoonsModal,
  CodexModal,
  SettingsModal,
  StagePrepModal,
  TavernModal,
  TownModal,
  TraitsModal,
} from './components/HubModals';
import { StageMapView } from './components/StageMapView';
import { rollBoonDraft } from './data/boons';
import { rollRandomLoot } from './data/items';
import { WEAPON_TRAIT_TREES } from './data/stages';
import { createDungeonRun, getStageDef, stepDungeonTurn, triggerTeleportPotion } from './engine/dungeon';
import { computeDerivedStats } from './engine/stats';
import {
  applyBeerRegen,
  applyRunOutcomeToSave,
  createNewAdventurerProfile,
  createStarterSave,
  loadRunState,
  loadSaveState,
  persistRunState,
  persistSaveState,
} from './store/saveStore';
import { BaseStats, BoonDef, CostumeId, DungeonRunState, GearSlot, SaveState, WeaponType } from './types/game';
import { soundEngine } from './utils/audio';

type ScreenMode = 'camp' | 'hub' | 'dungeon';
type ActiveModal = 'character' | 'town' | 'boons' | 'traits' | 'codex' | 'tavern' | 'settings' | null;

export default function App() {
  const [save, setSave] = useState<SaveState>(() => {
    const loaded = loadSaveState();
    soundEngine.muted = loaded.soundMuted;
    return loaded;
  });
  const [screen, setScreen] = useState<ScreenMode>(() => (loadRunState() ? 'dungeon' : 'camp'));
  const [selectedStageId, setSelectedStageId] = useState<string>('1-1');
  const [prepStageId, setPrepStageId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [run, setRun] = useState<DungeonRunState | null>(() => loadRunState());
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [outcomeSummary, setOutcomeSummary] = useState<{
    lostNames: string[];
    levelUps: number;
    rewardStatPts: number;
    rewardBeer: number;
  } | null>(null);

  const adventurer = save.adventurers.find((a) => a.id === save.activeAdventurerId) || save.adventurers[0];

  useEffect(() => {
    persistRunState(run);
  }, [run]);

  useEffect(() => {
    persistSaveState(save);
    soundEngine.muted = save.soundMuted;
  }, [save]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSave((prev) => applyBeerRegen(prev));
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const updateAdventurer = useCallback(
    (updater: (prev: typeof adventurer) => typeof adventurer) => {
      setSave((prev) => ({
        ...prev,
        adventurers: prev.adventurers.map((a) => (a.id === prev.activeAdventurerId ? updater(a) : a)),
      }));
    },
    []
  );

  useEffect(() => {
    if (screen !== 'dungeon' || !run || run.status !== 'running') return;
    const baseMs = 520;
    const intervalMs = Math.max(95, Math.round(baseMs / speed));

    const timer = window.setInterval(() => {
      setRun((prevRun) => {
        if (!prevRun || prevRun.status !== 'running') return prevRun;
        const { next, events } = stepDungeonTurn(prevRun, adventurer, save.stash);
        if (events.crit) soundEngine.playCrit();
        else if (events.slashed) soundEngine.playSlash();
        if (events.magic) soundEngine.playMagic();
        if (events.heal) soundEngine.playHeal();
        if (events.coin) soundEngine.playCoin();
        if (events.hurt) soundEngine.playHurt();
        if (events.boon) soundEngine.playBoon();
        if (events.cleared) soundEngine.playExtract();
        if (events.defeat) soundEngine.playDefeat();
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [screen, run?.status, speed, adventurer, save.stash]);

  useEffect(() => {
    if (!run) return;
    if ((run.status === 'extracted' || run.status === 'cleared' || run.status === 'dead') && !outcomeSummary) {
      const res = applyRunOutcomeToSave(save, run);
      setSave(res.nextSave);
      setOutcomeSummary({
        lostNames: res.lostNames,
        levelUps: res.levelUps,
        rewardStatPts: res.rewardStatPts,
        rewardBeer: res.rewardBeer,
      });
    }
  }, [run?.status]);

  const handleToggleMute = () => {
    setSave((prev) => {
      const nextMuted = !prev.soundMuted;
      soundEngine.muted = nextMuted;
      if (!nextMuted) soundEngine.playClick();
      return { ...prev, soundMuted: nextMuted };
    });
  };

  const handleStartRun = (stageId: string, deepMode: 'standard' | 'deep+') => {
    if (adventurer.beer < 1) return;
    soundEngine.playClick();
    updateAdventurer((a) => ({ ...a, beer: Math.max(0, a.beer - 1) }));
    const newRun = createDungeonRun(adventurer, save.stash, stageId, deepMode);
    setOutcomeSummary(null);
    setPrepStageId(null);
    setRun(newRun);
    setScreen('dungeon');
  };

  const handleAllocateStat = (stat: keyof BaseStats, amount: number) => {
    soundEngine.playClick();
    updateAdventurer((a) => {
      const spend = Math.min(amount, a.unspentPoints);
      if (spend <= 0) return a;
      return {
        ...a,
        unspentPoints: a.unspentPoints - spend,
        allocatedPoints: {
          ...a.allocatedPoints,
          [stat]: a.allocatedPoints[stat] + spend,
        },
      };
    });
  };

  const handleResetStats = () => {
    const cost = Math.max(200, adventurer.level * 120);
    if (adventurer.gold < cost) return;
    soundEngine.playCoin();
    updateAdventurer((a) => {
      const refunded =
        a.allocatedPoints.str +
        a.allocatedPoints.dex +
        a.allocatedPoints.int +
        a.allocatedPoints.hp +
        a.allocatedPoints.mp;
      return {
        ...a,
        gold: a.gold - cost,
        unspentPoints: a.unspentPoints + refunded,
        allocatedPoints: { str: 0, dex: 0, int: 0, hp: 0, mp: 0 },
      };
    });
  };

  const handleEquipGear = (slot: GearSlot, gearId: string | null) => {
    soundEngine.playClick();
    updateAdventurer((a) => ({
      ...a,
      equippedIds: { ...a.equippedIds, [slot]: gearId },
    }));
  };

  const handleToggleLockGear = (gearId: string) => {
    soundEngine.playClick();
    setSave((prev) => ({
      ...prev,
      stash: prev.stash.map((g) => (g.id === gearId ? { ...g, locked: !g.locked } : g)),
    }));
  };

  return (
    <div className="h-[100dvh] w-full bg-[#050811] flex justify-center overflow-hidden">
      <div className="w-full h-full max-w-md border-x border-[#1E2942] bg-[#0B1020] relative overflow-hidden shadow-2xl">
        {screen === 'camp' && (
          <CampView
            adventurer={adventurer}
            adventurers={save.adventurers}
            maxSlots={save.maxSlots}
            stash={save.stash}
            soundMuted={save.soundMuted}
            onToggleMute={handleToggleMute}
            onSelectAdventurer={(id) => {
              soundEngine.playClick();
              setSave((prev) => ({ ...prev, activeAdventurerId: id }));
            }}
            onNewAdventurer={() => {
              if (save.adventurers.length >= save.maxSlots) return;
              soundEngine.playBoon();
              const created = createNewAdventurerProfile(
                `Explorer #${save.adventurers.length + 1}`,
                save.adventurers.length + 1
              );
              setSave((prev) => ({
                ...prev,
                adventurers: [...prev.adventurers, created],
                activeAdventurerId: created.id,
              }));
            }}
            onAddSlot={(cost) => {
              if (adventurer.gold < cost || save.maxSlots >= 4) return;
              soundEngine.playCoin();
              setSave((prev) => ({
                ...prev,
                maxSlots: prev.maxSlots + 1,
                adventurers: prev.adventurers.map((a) =>
                  a.id === prev.activeAdventurerId ? { ...a, gold: a.gold - cost } : a
                ),
              }));
            }}
            onDeleteAdventurer={(id) => {
              if (save.adventurers.length <= 1) return;
              soundEngine.playClick();
              setSave((prev) => {
                const remaining = prev.adventurers.filter((a) => a.id !== id);
                return {
                  ...prev,
                  adventurers: remaining,
                  activeAdventurerId: remaining[0].id,
                };
              });
            }}
            onRename={(name) => updateAdventurer((a) => ({ ...a, name }))}
            onSetOut={() => {
              soundEngine.playClick();
              setScreen('hub');
            }}
            onOpenSettings={() => {
              soundEngine.playClick();
              setActiveModal('settings');
            }}
          />
        )}

        {screen === 'hub' && (
          <StageMapView
            adventurer={adventurer}
            selectedStageId={selectedStageId}
            onSelectStage={(id) => {
              soundEngine.playClick();
              setSelectedStageId(id);
            }}
            onOpenStagePrep={(id) => {
              soundEngine.playClick();
              setPrepStageId(id);
            }}
            onOpenModal={(m) => {
              soundEngine.playClick();
              setActiveModal(m);
            }}
          />
        )}

        {screen === 'dungeon' && run && (
          <DungeonView
            run={run}
            adventurer={adventurer}
            stash={save.stash}
            speed={speed}
            soundMuted={save.soundMuted}
            onToggleMute={handleToggleMute}
            onCycleSpeed={() => {
              soundEngine.playClick();
              setSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1));
            }}
            onTogglePause={() => {
              soundEngine.playClick();
              setRun((prev) =>
                prev ? { ...prev, status: prev.status === 'paused' ? 'running' : 'paused' } : prev
              );
            }}
            onUseHpPotion={() => {
              setRun((prev) => {
                if (!prev || prev.player.hpPotions <= 0) return prev;
                const stats = computeDerivedStats(adventurer, save.stash, prev.activeBoons);
                const healAmt = Math.round(stats.maxHp * 0.45);
                soundEngine.playHeal();
                return {
                  ...prev,
                  maxHealThisRun: Math.max(prev.maxHealThisRun, healAmt),
                  player: {
                    ...prev.player,
                    hpPotions: prev.player.hpPotions - 1,
                    hp: Math.min(stats.maxHp, prev.player.hp + healAmt),
                  },
                  logs: [
                    { id: `hp_${Date.now()}`, text: `Drack HP Potion (+${healAmt} HP).`, tone: 'heal' },
                    ...prev.logs.slice(0, 23),
                  ],
                };
              });
            }}
            onUseMpPotion={() => {
              setRun((prev) => {
                if (!prev || prev.player.mpPotions <= 0) return prev;
                const stats = computeDerivedStats(adventurer, save.stash, prev.activeBoons);
                const mpAmt = Math.round(stats.maxMp * 0.5);
                soundEngine.playMagic();
                return {
                  ...prev,
                  player: {
                    ...prev.player,
                    mpPotions: prev.player.mpPotions - 1,
                    mp: Math.min(stats.maxMp, prev.player.mp + mpAmt),
                  },
                  logs: [
                    { id: `mp_${Date.now()}`, text: `Drack MP Potion (+${mpAmt} MP).`, tone: 'info' },
                    ...prev.logs.slice(0, 23),
                  ],
                };
              });
            }}
            onUseTeleportPotion={() => {
              soundEngine.playMagic();
              setRun((prev) => (prev ? triggerTeleportPotion(prev, adventurer, save.stash) : prev));
            }}
            onSelectBoon={(boon: BoonDef) => {
              soundEngine.playBoon();
              setRun((prev) =>
                prev
                  ? {
                      ...prev,
                      activeBoons: [...prev.activeBoons, boon],
                      boonChoices: null,
                      status: 'running',
                      logs: [
                        { id: `b_${Date.now()}`, text: `Valde Boon: ${boon.name}!`, tone: 'boon' },
                        ...prev.logs.slice(0, 23),
                      ],
                    }
                  : prev
              );
            }}
            onRerollBoon={() => {
              soundEngine.playClick();
              setRun((prev) => {
                if (!prev || prev.rerollsLeft <= 0) return prev;
                return {
                  ...prev,
                  rerollsLeft: prev.rerollsLeft - 1,
                  boonChoices: rollBoonDraft(
                    prev.activeBoons.map((b) => b.id),
                    adventurer.bannedBoonIds || []
                  ),
                };
              });
            }}
            onConfirmExtract={() => {
              soundEngine.playExtract();
              setRun((prev) => (prev ? { ...prev, status: 'extracted' } : prev));
            }}
            onFinishRun={() => {
              soundEngine.playClick();
              setRun(null);
              setOutcomeSummary(null);
              setScreen('hub');
            }}
            outcomeSummary={outcomeSummary}
          />
        )}

        {prepStageId && (
          <StagePrepModal
            stage={getStageDef(prepStageId)}
            adventurer={adventurer}
            stash={save.stash}
            onClose={() => setPrepStageId(null)}
            onLaunchRun={(mode) => handleStartRun(prepStageId, mode)}
          />
        )}

        {activeModal === 'character' && (
          <CharacterModal
            adventurer={adventurer}
            stash={save.stash}
            onClose={() => setActiveModal(null)}
            onAllocateStat={handleAllocateStat}
            onResetStats={handleResetStats}
            onEquipGear={handleEquipGear}
            onToggleLockGear={handleToggleLockGear}
            onSelectCostume={(costume: CostumeId) => {
              soundEngine.playClick();
              updateAdventurer((a) => ({ ...a, costume }));
            }}
          />
        )}

        {activeModal === 'boons' && (
          <BoonsModal
            adventurer={adventurer}
            onClose={() => setActiveModal(null)}
            onUnlockSlot={(slotIndex, cost) => {
              if (adventurer.gold < cost) return;
              soundEngine.playCoin();
              updateAdventurer((a) => ({
                ...a,
                gold: a.gold - cost,
                passiveSlots: a.passiveSlots.map((s) =>
                  s.slotIndex === slotIndex ? { ...s, unlocked: true, level: 1 } : s
                ),
              }));
            }}
            onUpgradeSlot={(slotIndex, cost) => {
              if (adventurer.gold < cost) return;
              soundEngine.playBoon();
              updateAdventurer((a) => ({
                ...a,
                gold: a.gold - cost,
                passiveSlots: a.passiveSlots.map((s) =>
                  s.slotIndex === slotIndex ? { ...s, level: Math.min(4, s.level + 1) } : s
                ),
              }));
            }}
            onSetSlotBoon={(slotIndex, boonId) => {
              soundEngine.playClick();
              updateAdventurer((a) => ({
                ...a,
                passiveSlots: a.passiveSlots.map((s) =>
                  s.slotIndex === slotIndex ? { ...s, boonId } : s
                ),
              }));
            }}
            onToggleBanBoon={(boonId) => {
              soundEngine.playClick();
              updateAdventurer((a) => {
                const exists = a.bannedBoonIds.includes(boonId);
                if (exists) {
                  return { ...a, bannedBoonIds: a.bannedBoonIds.filter((id) => id !== boonId) };
                }
                if (a.bannedBoonIds.length >= 3) return a;
                return { ...a, bannedBoonIds: [...a.bannedBoonIds, boonId] };
              });
            }}
          />
        )}

        {activeModal === 'town' && (
          <TownModal
            adventurer={adventurer}
            stash={save.stash}
            onClose={() => setActiveModal(null)}
            onBuyPotion={(kind, cost) => {
              if (adventurer.gold < cost) return;
              soundEngine.playCoin();
              updateAdventurer((a) => ({
                ...a,
                gold: a.gold - cost,
                potions: {
                  ...a.potions,
                  hpOwned: kind === 'hp' ? a.potions.hpOwned + 1 : a.potions.hpOwned,
                  mpOwned: kind === 'mp' ? a.potions.mpOwned + 1 : a.potions.mpOwned,
                },
              }));
            }}
            onBuyMysteryGear={(cost) => {
              if (adventurer.gold < cost) return;
              soundEngine.playBoon();
              const drop = rollRandomLoot(Math.max(2, Math.floor(adventurer.level / 2)), false);
              setSave((prev) => ({
                ...prev,
                stash: [drop, ...prev.stash],
                adventurers: prev.adventurers.map((a) =>
                  a.id === prev.activeAdventurerId
                    ? {
                        ...a,
                        gold: a.gold - cost,
                        discoveredGearTemplateIds: Array.from(
                          new Set([...a.discoveredGearTemplateIds, drop.templateId])
                        ),
                      }
                    : a
                ),
              }));
            }}
            onInfuseGear={(gearId, cost) => {
              if (adventurer.gold < cost) return;
              soundEngine.playBoon();
              setSave((prev) => ({
                ...prev,
                stash: prev.stash.map((g) => (g.id === gearId ? { ...g, infused: g.infused + 1 } : g)),
                adventurers: prev.adventurers.map((a) =>
                  a.id === prev.activeAdventurerId ? { ...a, gold: a.gold - cost } : a
                ),
              }));
            }}
            onSellGear={(gearId, price) => {
              soundEngine.playCoin();
              setSave((prev) => ({
                ...prev,
                stash: prev.stash.filter((g) => g.id !== gearId),
                adventurers: prev.adventurers.map((a) =>
                  a.id === prev.activeAdventurerId ? { ...a, gold: a.gold + price } : a
                ),
              }));
            }}
            onSetBlessing={(blessing, cost) => {
              if (adventurer.gold < cost) return;
              soundEngine.playBoon();
              updateAdventurer((a) => ({
                ...a,
                gold: a.gold - cost,
                cathedralBlessing: blessing,
              }));
            }}
          />
        )}

        {activeModal === 'tavern' && (
          <TavernModal
            adventurer={adventurer}
            onClose={() => setActiveModal(null)}
            onClaimFreeBeer={() => {
              soundEngine.playHeal();
              updateAdventurer((a) => ({
                ...a,
                beer: Math.min(a.maxBeer, a.beer + 5),
                lastDailyBeerAt: Date.now(),
              }));
            }}
            onBuyBeerWithGold={(cost) => {
              if (adventurer.gold < cost) return;
              soundEngine.playCoin();
              updateAdventurer((a) => ({
                ...a,
                gold: a.gold - cost,
                beer: Math.min(a.maxBeer, a.beer + 3),
              }));
            }}
            onUnlockCostume={(costume, cost) => {
              if (adventurer.gold < cost || adventurer.ownedCostumes.includes(costume)) return;
              soundEngine.playBoon();
              updateAdventurer((a) => ({
                ...a,
                gold: a.gold - cost,
                ownedCostumes: [...a.ownedCostumes, costume],
                costume,
              }));
            }}
          />
        )}

        {activeModal === 'traits' && (
          <TraitsModal
            adventurer={adventurer}
            onClose={() => setActiveModal(null)}
            onUpgradeWeaponNode={(wt: WeaponType, nodeId: string) => {
              if (adventurer.traitPoints <= 0) return;
              const node = WEAPON_TRAIT_TREES[wt].find((n) => n.id === nodeId);
              if (!node) return;
              const current = adventurer.weaponTraitRanks[wt]?.[nodeId] ?? 0;
              if (current >= node.maxRank) return;
              soundEngine.playBoon();
              updateAdventurer((a) => ({
                ...a,
                traitPoints: a.traitPoints - 1,
                weaponTraitRanks: {
                  ...a.weaponTraitRanks,
                  [wt]: {
                    ...(a.weaponTraitRanks[wt] || {}),
                    [nodeId]: current + 1,
                  },
                },
              }));
            }}
            onUpgradeEnvNode={(nodeId: string) => {
              if (adventurer.traitPoints <= 0) return;
              soundEngine.playBoon();
              updateAdventurer((a) => ({
                ...a,
                traitPoints: a.traitPoints - 1,
                envTraitRanks: {
                  ...a.envTraitRanks,
                  [nodeId]: (a.envTraitRanks[nodeId] ?? 0) + 1,
                },
              }));
            }}
            onResetTraits={() => {
              soundEngine.playClick();
              updateAdventurer((a) => {
                let refunded = 0;
                Object.values(a.weaponTraitRanks).forEach((tree) =>
                  Object.values(tree).forEach((r) => {
                    refunded += r;
                  })
                );
                Object.values(a.envTraitRanks).forEach((r) => {
                  refunded += r;
                });
                return {
                  ...a,
                  traitPoints: a.traitPoints + refunded,
                  weaponTraitRanks: { Greatsword: {}, Longsword: {}, Axe: {}, Dagger: {} },
                  envTraitRanks: {},
                };
              });
            }}
          />
        )}

        {activeModal === 'codex' && (
          <CodexModal adventurer={adventurer} onClose={() => setActiveModal(null)} />
        )}

        {activeModal === 'settings' && (
          <SettingsModal
            soundMuted={save.soundMuted}
            onToggleMute={handleToggleMute}
            onClose={() => setActiveModal(null)}
            onBackToCamp={
              screen === 'hub'
                ? () => {
                    setActiveModal(null);
                    setScreen('camp');
                  }
                : undefined
            }
            onExportJson={() => JSON.stringify(save)}
            onImportJson={(raw) => {
              try {
                const parsed = JSON.parse(raw) as SaveState;
                if (parsed && Array.isArray(parsed.adventurers) && parsed.adventurers.length > 0) {
                  setSave(parsed);
                  return true;
                }
                return false;
              } catch {
                return false;
              }
            }}
            onResetSave={() => {
              const fresh = createStarterSave();
              setSave(fresh);
              setActiveModal(null);
              setScreen('camp');
            }}
          />
        )}
      </div>
    </div>
  );
}
