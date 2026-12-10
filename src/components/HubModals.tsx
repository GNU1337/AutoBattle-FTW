import React, { useEffect, useRef, useState } from 'react';
import { BOONS_CATALOG } from '../data/boons';
import { GEAR_TEMPLATES, RARITY_BORDER, RARITY_COLOR } from '../data/items';
import { ENEMY_TEMPLATES, ENV_TRAIT_INFO, ENV_TRAIT_NODES, WEAPON_TRAIT_TREES } from '../data/stages';
import { computeDerivedStats, getEquippedItems } from '../engine/stats';
import {
  AdventurerProfile,
  CathedralBlessing,
  CostumeId,
  GearItem,
  StageNodeDef,
  WeaponType,
} from '../types/game';
import { PixelSprite } from './PixelSprite';

/* ---------------- STAGE PREP MODAL ---------------- */
interface StagePrepModalProps {
  stage: StageNodeDef;
  adventurer: AdventurerProfile;
  stash: GearItem[];
  onClose: () => void;
  onLaunchRun: (deepMode: 'standard' | 'deep+') => void;
}

export const StagePrepModal: React.FC<StagePrepModalProps> = ({
  stage,
  adventurer,
  stash,
  onClose,
  onLaunchRun,
}) => {
  const stats = computeDerivedStats(adventurer, stash);
  const equipped = getEquippedItems(adventurer, stash);
  const clears = adventurer.stageClears[stage.id] ?? 0;
  const bestFloor = adventurer.stageBestFloor[stage.id] ?? 0;
  const hasBeer = adventurer.beer >= 1;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 safe-pt safe-pb">
      <div className="pixel-modal-frame w-full max-w-md max-h-[88dvh] flex flex-col overflow-hidden">
        <div className="px-3 py-2.5 bg-[#2A334B] border-b-2 border-[#475577] flex items-center justify-between gap-2 shrink-0">
          <div>
            <h2 className="font-pixel text-base text-white">
              {stage.isEndless ? 'Endless Dungeon' : `Stage ${stage.label}`}
            </h2>
            <p className="font-num text-[11px] text-amber-200">
              {stage.isEndless
                ? `Bästa våning: ${adventurer.records.endlessBestFloor} · Rek. Lv.${stage.recommendedLevel}+`
                : `Clears: ${clears} | Best Floor: ${bestFloor}/10 · Rek. Lv.${stage.recommendedLevel}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn min-h-[44px] min-w-[44px] bg-[#B91C1C] border-white text-white font-pixel text-sm flex items-center justify-center"
          >
            X
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-3 pixel-scroll">
          <section className="pixel-card p-2.5">
            <h3 className="font-pixel text-xs text-slate-200 mb-2">Environment Traits</h3>
            <div className="grid grid-cols-2 gap-2">
              {stage.environmentTraits.map((tr) => {
                const info = ENV_TRAIT_INFO[tr];
                return (
                  <div key={tr} className="bg-[#0F1627] border border-[#324062] p-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 inline-block" style={{ backgroundColor: info.color }} />
                      <span className="font-pixel text-xs text-white">{info.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-snug">{info.desc}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="pixel-card p-2.5 space-y-2">
            <h3 className="font-pixel text-xs text-white">
              {stage.isEndless ? 'Endless-regler' : 'Deep & Deep+ Belöningar'}
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs font-num">
              <div className="bg-[#0F1627] border border-emerald-700/60 p-2">
                <p className="font-pixel text-[11px] text-emerald-300">Standard Run</p>
                <p className="text-slate-200 mt-1">+2 Stat Pts · +1 Beer</p>
              </div>
              <div className="bg-[#0F1627] border border-fuchsia-700/60 p-2">
                <p className="font-pixel text-[11px] text-fuchsia-300">Deep+ Run</p>
                <p className="text-slate-200 mt-1">+4 Stat Pts · +2 Beer · +60% Loot</p>
              </div>
            </div>
          </section>

          <section className="pixel-card p-2.5 space-y-2">
            <h3 className="font-pixel text-xs text-white">Final Stats &amp; Gear</h3>
            <div className="flex items-center justify-between text-xs font-num bg-[#0F1627] px-2.5 py-1.5 border border-[#2C3858]">
              <span className="text-rose-400">STR {stats.str}</span>
              <span className="text-emerald-400">DEX {stats.dex}</span>
              <span className="text-sky-400">INT {stats.int}</span>
              <span className="text-amber-300">HP {stats.maxHp}</span>
              <span className="text-blue-300">MP {stats.maxMp}</span>
            </div>
            <div className="space-y-1.5">
              {([equipped.weapon, equipped.armor, equipped.ring]).map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 bg-[#0F1627] border-2 px-2 py-1.5"
                  style={{ borderColor: item ? RARITY_BORDER[item.rarity] : '#324062' }}
                >
                  {item ? <PixelSprite spriteKey={item.spriteKey} size={26} /> : <span className="text-slate-500">—</span>}
                  <span
                    className="font-pixel text-xs flex-1 truncate"
                    style={{ color: item ? RARITY_COLOR[item.rarity] : '#64748B' }}
                  >
                    {item ? item.name : 'Tom utrustningsplats'}
                  </span>
                  {item && (
                    <span className="text-[10px] font-num text-slate-300">
                      {item.locked ? '🔒 Skyddad' : '🔓 Riskeras'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="p-3 bg-[#121829] border-t-2 border-[#3C4B70] grid grid-cols-2 gap-2 shrink-0">
          <button
            type="button"
            disabled={!hasBeer}
            onClick={() => onLaunchRun('standard')}
            className="pixel-btn min-h-[50px] bg-[#369C6B] disabled:opacity-40 border-[#86EFAC] text-white font-pixel text-xs flex items-center justify-center gap-2"
          >
            <PixelSprite spriteKey="hero" costume={adventurer.costume} size={24} />
            <div className="text-left">
              <div>Standard Run</div>
              <div className="font-num text-[10px] text-amber-200 flex items-center gap-1">
                -1 <PixelSprite spriteKey="beer" size={12} /> ({adventurer.beer})
              </div>
            </div>
          </button>
          <button
            type="button"
            disabled={!hasBeer}
            onClick={() => onLaunchRun('deep+')}
            className="pixel-btn min-h-[50px] bg-[#A21CAF] disabled:opacity-40 border-[#F0ABFC] text-white font-pixel text-xs flex items-center justify-center gap-2"
          >
            <PixelSprite spriteKey="hero" costume={adventurer.costume} size={24} />
            <div className="text-left">
              <div>Deep+ Run</div>
              <div className="font-num text-[10px] text-amber-200 flex items-center gap-1">
                -1 <PixelSprite spriteKey="beer" size={12} /> ({adventurer.beer})
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- BOONS MODAL ---------------- */
export const BoonsModal: React.FC<{
  adventurer: AdventurerProfile;
  onClose: () => void;
  onUnlockSlot: (slotIndex: number, cost: number) => void;
  onUpgradeSlot: (slotIndex: number, cost: number) => void;
  onSetSlotBoon: (slotIndex: number, boonId: string) => void;
  onToggleBanBoon: (boonId: string) => void;
}> = ({ adventurer, onClose, onUnlockSlot, onUpgradeSlot, onSetSlotBoon, onToggleBanBoon }) => {
  const [mode, setMode] = useState<'codex' | 'bans'>('codex');
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [rarityTab, setRarityTab] = useState<'All' | 'Common' | 'Magic' | 'Epic' | 'Legend' | 'Keystone'>('All');

  const slotCosts = [0, 0, 800, 2000, 4500];
  const filteredBoons = BOONS_CATALOG.filter((b) => rarityTab === 'All' || b.rarity === rarityTab);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 safe-pt safe-pb">
      <div className="pixel-modal-frame w-full max-w-md max-h-[88dvh] flex flex-col overflow-hidden">
        <div className="px-3 py-2 bg-[#1B253E] border-b-2 border-[#3C4B70] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('codex')}
              className={`min-h-[38px] px-2.5 font-pixel text-xs border-2 ${
                mode === 'codex'
                  ? 'bg-[#283556] border-amber-300 text-amber-200'
                  : 'bg-[#131B2E] border-[#324062] text-slate-400'
              }`}
            >
              Boon Codex
            </button>
            <button
              type="button"
              onClick={() => setMode('bans')}
              className={`min-h-[38px] px-2.5 font-pixel text-xs border-2 ${
                mode === 'bans'
                  ? 'bg-rose-900/50 border-rose-400 text-rose-200'
                  : 'bg-[#131B2E] border-[#324062] text-slate-400'
              }`}
            >
              Bans ({adventurer.bannedBoonIds.length}/3)
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn min-h-[42px] min-w-[42px] bg-[#B91C1C] border-white text-white font-pixel text-sm flex items-center justify-center"
          >
            X
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-3 pixel-scroll">
          {mode === 'codex' ? (
            <>
              <div className="bg-[#11182B] border border-[#324062] p-2">
                <p className="font-pixel text-[11px] text-slate-200 mb-2">
                  Passive Slots (Välj slot, uppgradera, utrusta Boon nedan)
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {adventurer.passiveSlots.map((slot) => {
                    const boon = slot.boonId ? BOONS_CATALOG.find((b) => b.id === slot.boonId) : null;
                    const cost = slotCosts[slot.slotIndex] ?? 2000;
                    const upgCost = 500 * slot.level;
                    return (
                      <div key={slot.slotIndex} className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (slot.unlocked) setSelectedSlot(slot.slotIndex);
                            else onUnlockSlot(slot.slotIndex, cost);
                          }}
                          className={`min-h-[60px] p-1 border-2 flex flex-col items-center justify-center text-center ${
                            !slot.unlocked
                              ? 'bg-[#0F1627] border-[#324062] text-slate-400'
                              : selectedSlot === slot.slotIndex
                                ? 'bg-sky-900/50 border-amber-300 text-white'
                                : 'bg-[#1B243B] border-[#475577] text-slate-200'
                          }`}
                        >
                          {slot.unlocked ? (
                            <>
                              <span className="text-[9px] font-pixel leading-tight line-clamp-2">
                                {boon ? boon.name : 'Tom'}
                              </span>
                              <span className="font-num text-[9px] text-amber-300 mt-0.5">Lv.{slot.level}</span>
                            </>
                          ) : (
                            <>
                              <span className="text-xs">🔒</span>
                              <span className="font-num text-[10px] text-amber-300">{cost}G</span>
                            </>
                          )}
                        </button>
                        {slot.unlocked && (
                          <button
                            type="button"
                            disabled={slot.level >= 4 || adventurer.gold < upgCost}
                            onClick={() => onUpgradeSlot(slot.slotIndex, upgCost)}
                            className="min-h-[26px] bg-[#283556] border border-[#475577] disabled:opacity-40 font-num text-[9px] text-amber-200"
                          >
                            {slot.level >= 4 ? 'MAX' : `▲ ${upgCost}G`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto pb-1">
                {(['All', 'Common', 'Magic', 'Epic', 'Legend', 'Keystone'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setRarityTab(tab)}
                    className={`min-h-[36px] px-2.5 text-[11px] font-pixel border-2 shrink-0 ${
                      rarityTab === tab
                        ? 'bg-sky-800/70 border-sky-300 text-white'
                        : 'bg-[#18223A] border-[#324062] text-slate-400'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {filteredBoons.map((boon) => {
                  const activeInSlot = adventurer.passiveSlots[selectedSlot]?.boonId === boon.id;
                  return (
                    <button
                      key={boon.id}
                      type="button"
                      onClick={() => onSetSlotBoon(selectedSlot, boon.id)}
                      className={`text-left p-2 bg-[#1D263E] border-2 flex flex-col justify-between min-h-[96px] relative ${
                        activeInSlot ? 'ring-2 ring-emerald-400' : ''
                      }`}
                      style={{ borderColor: RARITY_BORDER[boon.rarity] }}
                    >
                      <span
                        className="absolute top-1 right-1 w-2 h-2"
                        style={{ backgroundColor: activeInSlot ? '#4ADE80' : '#94A3B8' }}
                      />
                      <div>
                        <span className="font-pixel text-[10px] leading-tight block pr-2" style={{ color: RARITY_COLOR[boon.rarity] }}>
                          {boon.name}
                        </span>
                        <p className="text-[10px] text-slate-200 mt-1 leading-snug">{boon.shortLabel}</p>
                      </div>
                      <span className="text-[9px] font-pixel text-amber-300 mt-1">{boon.synergyTag}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-300">
                Bannlys upp till <span className="text-rose-300 font-bold">3 Boons</span> så att de aldrig dyker upp vid Statyer i grottan.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {BOONS_CATALOG.map((boon) => {
                  const banned = adventurer.bannedBoonIds.includes(boon.id);
                  return (
                    <button
                      key={boon.id}
                      type="button"
                      onClick={() => onToggleBanBoon(boon.id)}
                      className={`text-left p-2 border-2 min-h-[76px] flex flex-col justify-between ${
                        banned ? 'bg-rose-950/60 border-rose-500' : 'bg-[#18223A] border-[#324062]'
                      }`}
                    >
                      <span className="font-pixel text-[11px]" style={{ color: RARITY_COLOR[boon.rarity] }}>
                        {banned ? '🚫 ' : ''}{boon.name}
                      </span>
                      <span className="text-[10px] text-slate-300">{boon.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- TOWN MODAL (16-Bit Pixel Town Map + 4 Buildings) ---------------- */
export const TownModal: React.FC<{
  adventurer: AdventurerProfile;
  stash: GearItem[];
  onClose: () => void;
  onBuyPotion: (kind: 'hp' | 'mp', cost: number) => void;
  onBuyMysteryGear: (cost: number) => void;
  onInfuseGear: (gearId: string, cost: number) => void;
  onSellGear: (gearId: string, price: number) => void;
  onSetBlessing: (blessing: CathedralBlessing, cost: number) => void;
}> = ({
  adventurer,
  stash,
  onClose,
  onBuyPotion,
  onBuyMysteryGear,
  onInfuseGear,
  onSellGear,
  onSetBlessing,
}) => {
  const [building, setBuilding] = useState<'map' | 'shop' | 'blacksmith' | 'pawnshop' | 'cathedral'>('map');
  const townCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (building !== 'map') return;
    const canvas = townCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const drawTown = (time: number) => {
      const w = canvas.width; // 180
      const h = canvas.height; // 190
      ctx.imageSmoothingEnabled = false;

      // Grass field
      ctx.fillStyle = '#266B32';
      ctx.fillRect(0, 0, w, h);
      for (let y = 6; y < h; y += 16) {
        for (let x = 8; x < w; x += 22) {
          ctx.fillStyle = '#33883F';
          ctx.fillRect(x, y, 4, 2);
        }
      }

      // Cobble town plaza roads
      ctx.fillStyle = '#B49464';
      ctx.fillRect(80, 32, 20, 128);
      ctx.fillRect(24, 86, 132, 18);
      ctx.fillStyle = '#D6B882';
      ctx.fillRect(82, 34, 16, 124);
      ctx.fillRect(26, 88, 128, 14);

      // River & wooden bridge at bottom
      ctx.fillStyle = '#1D6FD1';
      ctx.fillRect(0, 166, w, 24);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(14, 174, 24, 2);
      ctx.fillRect(128, 178, 28, 2);
      ctx.fillStyle = '#78350F';
      ctx.fillRect(78, 164, 24, 26);

      // 1. Blacksmith (top center)
      const flicker = Math.floor(time / 160) % 2;
      ctx.fillStyle = '#0B0D17';
      ctx.fillRect(62, 10, 56, 36);
      ctx.fillStyle = '#475569';
      ctx.fillRect(64, 24, 52, 20);
      ctx.fillStyle = '#991B1B'; // roof
      ctx.fillRect(60, 12, 60, 12);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(64, 14, 52, 8);
      ctx.fillStyle = '#F97316'; // glowing forge
      ctx.fillRect(84, 32, 12, 12);
      ctx.fillStyle = flicker ? '#FDE047' : '#FACC15';
      ctx.fillRect(86, 34, 8, 8);
      // Chimney smoke
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(102, 4 - flicker * 2, 6, 6);

      // 2. Pawnshop (mid-left)
      ctx.fillStyle = '#0B0D17';
      ctx.fillRect(10, 68, 46, 36);
      ctx.fillStyle = '#78350F';
      ctx.fillRect(12, 82, 42, 20);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(8, 70, 50, 12);
      ctx.fillStyle = '#FACC15'; // gold sign
      ctx.fillRect(28, 86, 10, 8);

      // 3. Shop (mid-right)
      ctx.fillStyle = '#0B0D17';
      ctx.fillRect(124, 68, 46, 36);
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(120, 70, 54, 12);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(124, 72, 46, 8);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(126, 82, 42, 20);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(134, 88, 6, 8);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(150, 88, 6, 8);

      // 4. Cathedral (bottom-center above river)
      ctx.fillStyle = '#0B0D17';
      ctx.fillRect(58, 118, 64, 44);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(60, 132, 60, 28);
      ctx.fillStyle = '#334155';
      ctx.fillRect(66, 118, 48, 16);
      ctx.fillStyle = '#FACC15'; // cross
      ctx.fillRect(88, 110, 4, 12);
      ctx.fillRect(84, 114, 12, 3);
      ctx.fillStyle = '#38BDF8'; // rose window
      ctx.fillRect(85, 136, 10, 10);

      // Trees around edges
      for (const [tx, ty] of [[18, 22], [148, 26], [18, 130], [148, 130]]) {
        ctx.fillStyle = '#451A03';
        ctx.fillRect(tx + 4, ty + 10, 4, 6);
        ctx.fillStyle = '#14532D';
        ctx.fillRect(tx, ty + 2, 12, 10);
        ctx.fillStyle = '#22C55E';
        ctx.fillRect(tx + 2, ty + 3, 6, 4);
      }

      rafId = requestAnimationFrame(drawTown);
    };
    rafId = requestAnimationFrame(drawTown);
    return () => cancelAnimationFrame(rafId);
  }, [building]);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 safe-pt safe-pb">
      <div className="pixel-modal-frame w-full max-w-md max-h-[88dvh] flex flex-col overflow-hidden">
        <div className="px-3 py-2.5 bg-[#1B253E] border-b-2 border-[#3C4B70] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {building !== 'map' && (
              <button
                type="button"
                onClick={() => setBuilding('map')}
                className="pixel-btn min-h-[38px] px-2.5 bg-[#283556] font-pixel text-xs text-white"
              >
                ‹ Karta
              </button>
            )}
            <div>
              <h2 className="font-pixel text-sm text-amber-300 capitalize">
                {building === 'map' ? 'TOWN' : building}
              </h2>
              <p className="font-num text-xs text-amber-200">{adventurer.gold.toLocaleString('sv-SE')} G</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn min-h-[42px] min-w-[42px] bg-[#B91C1C] border-white text-white font-pixel text-sm flex items-center justify-center"
          >
            X
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 pixel-scroll">
          {building === 'map' && (
            <div className="relative h-[370px] border-2 border-[#3C4B70] overflow-hidden bg-[#266B32]">
              <canvas
                ref={townCanvasRef}
                width={180}
                height={190}
                className="absolute inset-0 w-full h-full pixel-canvas object-cover pointer-events-none"
              />

              <button
                type="button"
                onClick={() => setBuilding('blacksmith')}
                className="absolute top-[16%] left-1/2 -translate-x-1/2 min-h-[44px] px-3 py-1 bg-[#0B1020]/90 border-2 border-amber-400 flex flex-col items-center justify-center active:scale-95"
              >
                <span className="font-pixel text-xs text-amber-200">Blacksmith</span>
                <span className="text-[10px] text-slate-300">Infuse +1</span>
              </button>

              <button
                type="button"
                onClick={() => setBuilding('pawnshop')}
                className="absolute top-[48%] left-2 min-h-[44px] px-3 py-1 bg-[#0B1020]/90 border-2 border-amber-300 flex flex-col items-center justify-center active:scale-95"
              >
                <span className="font-pixel text-xs text-amber-300">Pawnshop</span>
                <span className="text-[10px] text-slate-300">Sälj Gear</span>
              </button>

              <button
                type="button"
                onClick={() => setBuilding('shop')}
                className="absolute top-[48%] right-2 min-h-[44px] px-3 py-1 bg-[#0B1020]/90 border-2 border-sky-300 flex flex-col items-center justify-center active:scale-95"
              >
                <span className="font-pixel text-xs text-sky-200">Shop</span>
                <span className="text-[10px] text-slate-300">Potions &amp; Kistor</span>
              </button>

              <button
                type="button"
                onClick={() => setBuilding('cathedral')}
                className="absolute bottom-[14%] left-1/2 -translate-x-1/2 min-h-[44px] px-4 py-1 bg-[#0B1020]/90 border-2 border-slate-200 flex flex-col items-center justify-center active:scale-95"
              >
                <span className="font-pixel text-xs text-white">Cathedral</span>
                <span className="text-[10px] text-amber-200">Välsignelser</span>
              </button>
            </div>
          )}

          {building === 'shop' && (
            <>
              <div className="pixel-card p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <PixelSprite spriteKey="pot_hp" size={30} />
                  <div>
                    <p className="font-pixel text-xs text-white">HP Potion (+1)</p>
                    <p className="text-[11px] text-slate-300">Ägda: {adventurer.potions.hpOwned}</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={adventurer.gold < 80}
                  onClick={() => onBuyPotion('hp', 80)}
                  className="pixel-btn min-h-[44px] px-3 bg-emerald-700 disabled:opacity-40 font-num text-xs text-white"
                >
                  80 G
                </button>
              </div>
              <div className="pixel-card p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <PixelSprite spriteKey="pot_mp" size={30} />
                  <div>
                    <p className="font-pixel text-xs text-white">MP Potion (+1)</p>
                    <p className="text-[11px] text-slate-300">Ägda: {adventurer.potions.mpOwned}</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={adventurer.gold < 80}
                  onClick={() => onBuyPotion('mp', 80)}
                  className="pixel-btn min-h-[44px] px-3 bg-emerald-700 disabled:opacity-40 font-num text-xs text-white"
                >
                  80 G
                </button>
              </div>
              <div className="pixel-card p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <PixelSprite spriteKey="chest" size={30} />
                  <div>
                    <p className="font-pixel text-xs text-amber-300">Slumpad Gear-kista</p>
                    <p className="text-[11px] text-slate-300">Nytt föremål till Stash</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={adventurer.gold < 350}
                  onClick={() => onBuyMysteryGear(350)}
                  className="pixel-btn min-h-[44px] px-3 bg-amber-700 disabled:opacity-40 font-num text-xs text-white"
                >
                  350 G
                </button>
              </div>
            </>
          )}

          {building === 'blacksmith' && (
            <div className="space-y-2">
              <p className="text-xs text-slate-300">
                Uppgradera valfri utrustning med <span className="text-fuchsia-300">+1 Infuse</span> (+12% grundstats).
              </p>
              {stash.map((item) => {
                const cost = 250 + item.infused * 300;
                return (
                  <div key={item.id} className="pixel-card p-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <PixelSprite spriteKey={item.spriteKey} size={28} />
                      <div className="min-w-0">
                        <p className="font-pixel text-xs truncate" style={{ color: RARITY_COLOR[item.rarity] }}>
                          {item.name} {item.infused > 0 ? `+${item.infused}` : ''}
                        </p>
                        <p className="font-num text-[10px] text-slate-400">Tier {item.tier} · {item.slot}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={adventurer.gold < cost || item.infused >= 5}
                      onClick={() => onInfuseGear(item.id, cost)}
                      className="pixel-btn min-h-[40px] px-3 bg-fuchsia-800 disabled:opacity-40 font-num text-xs text-white shrink-0"
                    >
                      {item.infused >= 5 ? 'MAX' : `${cost} G`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {building === 'pawnshop' && (
            <div className="space-y-2">
              <p className="text-xs text-slate-300">Sälj oanvänd (ej utrustad/låst) utrustning för guld.</p>
              {stash
                .filter(
                  (item) =>
                    !item.locked &&
                    item.id !== adventurer.equippedIds.weapon &&
                    item.id !== adventurer.equippedIds.armor &&
                    item.id !== adventurer.equippedIds.ring
                )
                .map((item) => {
                  const sellPrice = 80 + item.tier * 60 + item.infused * 90;
                  return (
                    <div key={item.id} className="pixel-card p-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <PixelSprite spriteKey={item.spriteKey} size={26} />
                        <span className="font-pixel text-xs truncate" style={{ color: RARITY_COLOR[item.rarity] }}>
                          {item.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSellGear(item.id, sellPrice)}
                        className="pixel-btn min-h-[40px] px-3 bg-amber-700 font-num text-xs text-white shrink-0"
                      >
                        Sälj +{sellPrice}G
                      </button>
                    </div>
                  );
                })}
            </div>
          )}

          {building === 'cathedral' && (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-300">
                Välj en aktiv katedral-välsignelse som gäller permanent tills du byter den.
              </p>
              {([
                { id: 'valor', name: 'Blessing of Valor', desc: '+18% Vapenskada i alla grottor.', cost: 400 },
                { id: 'ward', name: 'Blessing of Ward', desc: '+18% Max HP och -10% tagen skada.', cost: 400 },
                { id: 'fortune', name: 'Blessing of Fortune', desc: '+25% Guld i grottan och +6% Crit.', cost: 500 },
              ] as const).map((bl) => {
                const active = adventurer.cathedralBlessing === bl.id;
                return (
                  <div key={bl.id} className="pixel-card p-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-pixel text-xs text-amber-200">{bl.name}</p>
                      <p className="text-[11px] text-slate-300 mt-0.5">{bl.desc}</p>
                    </div>
                    <button
                      type="button"
                      disabled={active || adventurer.gold < bl.cost}
                      onClick={() => onSetBlessing(bl.id, bl.cost)}
                      className={`pixel-btn min-h-[42px] px-3 font-pixel text-xs shrink-0 ${
                        active ? 'bg-emerald-700 text-white' : 'bg-sky-700 disabled:opacity-40 text-white'
                      }`}
                    >
                      {active ? 'AKTIV' : `${bl.cost} G`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- TAVERN & MAGIC SALON (100% FREE) ---------------- */
export const TavernModal: React.FC<{
  adventurer: AdventurerProfile;
  onClose: () => void;
  onClaimFreeBeer: () => void;
  onBuyBeerWithGold: (cost: number) => void;
  onUnlockCostume: (costume: CostumeId, cost: number) => void;
}> = ({ adventurer, onClose, onClaimFreeBeer, onBuyBeerWithGold, onUnlockCostume }) => {
  const [tab, setTab] = useState<'tavern' | 'salon'>('tavern');
  const canClaimFree = Date.now() - adventurer.lastDailyBeerAt > 12 * 60 * 60 * 1000;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 safe-pt safe-pb">
      <div className="pixel-modal-frame w-full max-w-md flex flex-col overflow-hidden">
        <div className="px-3 py-2.5 bg-[#3A2318] border-b-2 border-[#784A30] flex items-center justify-between">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setTab('tavern')}
              className={`min-h-[38px] px-3 font-pixel text-xs border-2 ${
                tab === 'tavern' ? 'bg-[#5A3524] border-amber-300 text-amber-200' : 'bg-[#26160F] border-[#5C3A28] text-slate-400'
              }`}
            >
              Tavern
            </button>
            <button
              type="button"
              onClick={() => setTab('salon')}
              className={`min-h-[38px] px-3 font-pixel text-xs border-2 ${
                tab === 'salon' ? 'bg-indigo-900/70 border-sky-300 text-sky-200' : 'bg-[#26160F] border-[#5C3A28] text-slate-400'
              }`}
            >
              Magic Salon (FREE)
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn min-h-[42px] min-w-[42px] bg-[#B91C1C] border-white text-white font-pixel text-sm flex items-center justify-center"
          >
            X
          </button>
        </div>

        {tab === 'tavern' ? (
          <div className="p-3 space-y-3">
            <div className="bg-[#1B120C] border border-amber-700/60 p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <PixelSprite spriteKey="beer" size={32} />
                <div>
                  <p className="font-pixel text-xs text-amber-200">Daily Free Beer (+5)</p>
                  <p className="text-[11px] text-slate-300">100 % gratis – inga betalväggar.</p>
                </div>
              </div>
              <button
                type="button"
                disabled={!canClaimFree}
                onClick={onClaimFreeBeer}
                className="pixel-btn min-h-[44px] px-3 bg-emerald-700 disabled:opacity-40 font-pixel text-xs text-white"
              >
                {canClaimFree ? 'HÄMTA' : 'HÄMTAD'}
              </button>
            </div>
            <div className="bg-[#1B120C] border border-amber-700/60 p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <PixelSprite spriteKey="beer" size={32} />
                <div>
                  <p className="font-pixel text-xs text-white">Köp öl med Guld (+3 Beer)</p>
                  <p className="text-[11px] text-slate-300">Dessutom +1 öl var 3:e minut.</p>
                </div>
              </div>
              <button
                type="button"
                disabled={adventurer.gold < 120 || adventurer.beer >= adventurer.maxBeer}
                onClick={() => onBuyBeerWithGold(120)}
                className="pixel-btn min-h-[44px] px-3 bg-amber-700 disabled:opacity-40 font-num text-xs text-white"
              >
                120 G
              </button>
            </div>
          </div>
        ) : (
          <div className="p-3 space-y-2.5">
            {([
              { id: 'tavern' as const, name: 'Tavern Brewmaster', cost: 450 },
              { id: 'shadow' as const, name: 'Abyssal Shadow', cost: 750 },
              { id: 'paladin' as const, name: 'Sun Paladin', cost: 1100 },
            ]).map((c) => {
              const owned = adventurer.ownedCostumes.includes(c.id);
              return (
                <div key={c.id} className="bg-[#131B2E] border border-[#324062] p-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <PixelSprite spriteKey="hero" costume={c.id} size={36} />
                    <div>
                      <p className="font-pixel text-xs text-white">{c.name}</p>
                      <p className="text-[10px] text-slate-300">Byts i Character → Wardrobe</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={owned || adventurer.gold < c.cost}
                    onClick={() => onUnlockCostume(c.id, c.cost)}
                    className="pixel-btn min-h-[42px] px-3 bg-emerald-700 disabled:opacity-40 font-num text-xs text-white"
                  >
                    {owned ? 'ÄGD' : `${c.cost} G`}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- BRANCHING VISUAL TRAIT TREE MODAL ---------------- */
const NODE_COORDS: Record<number, { x: number; y: number }> = {
  0: { x: 50, y: 15 },
  1: { x: 26, y: 48 },
  2: { x: 74, y: 48 },
  3: { x: 50, y: 82 },
};

const WEAPON_THEME: Record<WeaponType, { bg: string; border: string; icon: string }> = {
  Greatsword: { bg: 'bg-rose-950/50', border: '#EF4444', icon: 'wpn_oath' },
  Axe: { bg: 'bg-teal-950/50', border: '#14B8A6', icon: 'wpn_bloodaxe' },
  Dagger: { bg: 'bg-fuchsia-950/50', border: '#E879F9', icon: 'wpn_icedagger' },
  Longsword: { bg: 'bg-sky-950/50', border: '#38BDF8', icon: 'wpn_heart' },
};

export const TraitsModal: React.FC<{
  adventurer: AdventurerProfile;
  onClose: () => void;
  onUpgradeWeaponNode: (wt: WeaponType, nodeId: string) => void;
  onUpgradeEnvNode: (nodeId: string) => void;
  onResetTraits: () => void;
}> = ({ adventurer, onClose, onUpgradeWeaponNode, onUpgradeEnvNode, onResetTraits }) => {
  const [mainTab, setMainTab] = useState<'weapon' | 'environment'>('weapon');
  const [weaponType, setWeaponType] = useState<WeaponType>('Greatsword');
  const [selectedNodeIdx, setSelectedNodeIdx] = useState<number>(0);

  const nodes = WEAPON_TRAIT_TREES[weaponType];
  const ranks = adventurer.weaponTraitRanks?.[weaponType] || {};
  const theme = WEAPON_THEME[weaponType];
  const selectedNode = nodes[selectedNodeIdx] || nodes[0];
  const selectedRank = ranks[selectedNode.id] ?? 0;
  const selectedReqMet = !selectedNode.requires || (ranks[selectedNode.requires] ?? 0) > 0;
  const canUpgradeSelected = selectedReqMet && selectedRank < selectedNode.maxRank && adventurer.traitPoints > 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 safe-pt safe-pb">
      <div className="pixel-modal-frame w-full max-w-md max-h-[88dvh] flex flex-col overflow-hidden">
        <div className="px-3 py-2 bg-[#1B253E] border-b-2 border-[#3C4B70] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-pixel text-sm text-amber-300">TRAITS</h2>
            <p className="font-num text-xs text-sky-300">Trait Points: {adventurer.traitPoints}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onResetTraits}
              className="pixel-btn min-h-[38px] px-2.5 bg-rose-900/70 font-pixel text-[11px] text-rose-200"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              className="pixel-btn min-h-[42px] min-w-[42px] bg-[#B91C1C] border-white text-white font-pixel text-sm flex items-center justify-center"
            >
              X
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 p-2 bg-[#131B2E] border-b border-[#324062] shrink-0">
          <button
            type="button"
            onClick={() => setMainTab('weapon')}
            className={`min-h-[38px] font-pixel text-xs border-2 ${
              mainTab === 'weapon' ? 'bg-sky-700 border-sky-300 text-white' : 'bg-[#18223A] border-[#324062] text-slate-400'
            }`}
          >
            Weapon
          </button>
          <button
            type="button"
            onClick={() => setMainTab('environment')}
            className={`min-h-[38px] font-pixel text-xs border-2 ${
              mainTab === 'environment' ? 'bg-emerald-700 border-emerald-300 text-white' : 'bg-[#18223A] border-[#324062] text-slate-400'
            }`}
          >
            Environment
          </button>
        </div>

        {mainTab === 'weapon' ? (
          <div className="flex-1 flex flex-col overflow-hidden p-2.5 space-y-2.5">
            <div className="grid grid-cols-4 gap-1 shrink-0">
              {(['Dagger', 'Longsword', 'Axe', 'Greatsword'] as const).map((wt) => (
                <button
                  key={wt}
                  type="button"
                  onClick={() => {
                    setWeaponType(wt);
                    setSelectedNodeIdx(0);
                  }}
                  className={`min-h-[36px] text-[10px] font-pixel border-2 ${
                    weaponType === wt ? 'bg-[#283556] border-amber-300 text-white' : 'bg-[#141C30] border-[#324062] text-slate-400'
                  }`}
                >
                  {wt}
                </button>
              ))}
            </div>

            {/* Visual Branching Skill Graph matching IMG_0651 / IMG_0652 */}
            <div className={`relative flex-1 min-h-[210px] border-2 border-[#324062] ${theme.bg} overflow-hidden`}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
                {nodes.map((node, idx) => {
                  if (!node.requires) return null;
                  const parentIdx = nodes.findIndex((n) => n.id === node.requires);
                  if (parentIdx < 0) return null;
                  const p1 = NODE_COORDS[parentIdx];
                  const p2 = NODE_COORDS[idx];
                  const active = (ranks[node.id] ?? 0) > 0;
                  return (
                    <line
                      key={node.id}
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={active ? '#38BDF8' : '#475577'}
                      strokeWidth="2.5"
                    />
                  );
                })}
              </svg>

              {nodes.map((node, idx) => {
                const pos = NODE_COORDS[idx] || { x: 50, y: 50 };
                const rank = ranks[node.id] ?? 0;
                const reqMet = !node.requires || (ranks[node.requires] ?? 0) > 0;
                const isSelected = idx === selectedNodeIdx;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeIdx(idx)}
                    style={{
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      borderColor: isSelected ? '#FACC15' : rank > 0 ? theme.border : '#475577',
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 border-2 bg-[#121829] flex flex-col items-center justify-center transition-transform active:scale-95 ${
                      !reqMet && rank === 0 ? 'opacity-50 grayscale' : ''
                    }`}
                  >
                    <PixelSprite spriteKey={theme.icon} size={28} />
                    <span className="font-num text-[10px] font-bold text-amber-200 bg-black/80 px-1 -mt-1">
                      {rank}/{node.maxRank}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Node Inspector & Upgrade Bar */}
            <div className="pixel-card p-2.5 flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <p className="font-pixel text-xs text-white truncate">
                  {selectedNode.name}{' '}
                  <span className="font-num text-amber-300">
                    ({selectedRank}/{selectedNode.maxRank})
                  </span>
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">{selectedNode.desc}</p>
              </div>
              <button
                type="button"
                disabled={!canUpgradeSelected}
                onClick={() => onUpgradeWeaponNode(weaponType, selectedNode.id)}
                className="pixel-btn min-h-[44px] px-3 bg-sky-700 disabled:opacity-40 font-pixel text-xs text-white shrink-0"
              >
                {selectedRank >= selectedNode.maxRank ? 'MAX' : '+1'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 pixel-scroll">
            {ENV_TRAIT_NODES.map((node) => {
              const rank = adventurer.envTraitRanks?.[node.id] ?? 0;
              return (
                <div key={node.id} className="pixel-card p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-pixel text-xs text-emerald-300">
                      {node.name}{' '}
                      <span className="font-num text-amber-300">
                        {rank}/{node.maxRank}
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-300 mt-0.5">{node.desc}</p>
                  </div>
                  <button
                    type="button"
                    disabled={rank >= node.maxRank || adventurer.traitPoints <= 0}
                    onClick={() => onUpgradeEnvNode(node.id)}
                    className="pixel-btn min-h-[40px] px-3 bg-emerald-700 disabled:opacity-40 font-pixel text-xs text-white shrink-0"
                  >
                    {rank >= node.maxRank ? 'MAX' : '+1'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- CODEX MODAL ---------------- */
function getCodexEnemySprite(templateId: string): string {
  if (templateId.includes('warlord')) return 'boss_warlord';
  if (templateId.includes('pharaoh')) return 'boss_pharaoh';
  if (templateId.includes('demon')) return 'boss_demon';
  if (templateId.includes('slime')) return 'slime';
  if (templateId.includes('imp')) return 'imp';
  if (templateId.includes('skeleton')) return 'skeleton';
  if (templateId.includes('orc')) return 'orc';
  return 'imp';
}

export const CodexModal: React.FC<{
  adventurer: AdventurerProfile;
  onClose: () => void;
}> = ({ adventurer, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 safe-pt safe-pb">
      <div className="pixel-modal-frame w-full max-w-md max-h-[85dvh] flex flex-col overflow-hidden">
        <div className="px-3 py-2.5 bg-[#1B253E] border-b-2 border-[#3C4B70] flex items-center justify-between shrink-0">
          <h2 className="font-pixel text-sm text-amber-300">CODEX</h2>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn min-h-[42px] min-w-[42px] bg-[#B91C1C] border-white text-white font-pixel text-sm flex items-center justify-center"
          >
            X
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-3 pixel-scroll">
          <div>
            <h3 className="font-pixel text-xs text-slate-300 mb-1.5">
              Utrustning ({adventurer.discoveredGearTemplateIds.length}/{GEAR_TEMPLATES.length})
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              {GEAR_TEMPLATES.map((tpl) => {
                const known = adventurer.discoveredGearTemplateIds.includes(tpl.templateId);
                return (
                  <div key={tpl.templateId} className="bg-[#0F1627] border border-[#2C3858] p-2 flex items-center gap-2">
                    <PixelSprite spriteKey={tpl.spriteKey} size={24} />
                    <span className="text-[11px] font-pixel truncate" style={{ color: known ? RARITY_COLOR[tpl.rarity] : '#64748B' }}>
                      {known ? tpl.name : '???'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div>
            <h3 className="font-pixel text-xs text-slate-300 mb-1.5">Monster i Grottorna</h3>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.values(ENEMY_TEMPLATES).map((en) => (
                <div key={en.templateId} className="bg-[#0F1627] border border-[#2C3858] p-2 flex items-center gap-2">
                  <PixelSprite spriteKey={getCodexEnemySprite(en.templateId)} size={26} />
                  <div className="min-w-0">
                    <p className="font-pixel text-[11px] text-rose-300 truncate">{en.name}</p>
                    <p className="font-num text-[10px] text-slate-400">
                      HP {en.baseHp} · ATK {en.baseAtk}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- SETTINGS MODAL ---------------- */
export const SettingsModal: React.FC<{
  soundMuted: boolean;
  onToggleMute: () => void;
  onClose: () => void;
  onBackToCamp?: () => void;
  onExportJson: () => string;
  onImportJson: (raw: string) => boolean;
  onResetSave: () => void;
}> = ({ soundMuted, onToggleMute, onClose, onBackToCamp, onExportJson, onImportJson, onResetSave }) => {
  const [importText, setImportText] = useState('');
  const [msg, setMsg] = useState('');

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 safe-pt safe-pb">
      <div className="pixel-modal-frame w-full max-w-md flex flex-col overflow-hidden">
        <div className="px-3 py-2.5 bg-[#1B253E] border-b-2 border-[#3C4B70] flex items-center justify-between">
          <h2 className="font-pixel text-sm text-amber-300">MENY &amp; SPARNING</h2>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn min-h-[42px] min-w-[42px] bg-[#B91C1C] border-white text-white font-pixel text-sm flex items-center justify-center"
          >
            X
          </button>
        </div>
        <div className="p-3 space-y-2.5">
          <button
            type="button"
            onClick={onToggleMute}
            className="pixel-btn w-full min-h-[44px] bg-[#1C2640] text-xs font-pixel text-white"
          >
            Ljudeffekter: {soundMuted ? 'AV (Muted)' : 'PÅ'}
          </button>

          {onBackToCamp && (
            <button
              type="button"
              onClick={onBackToCamp}
              className="pixel-btn w-full min-h-[44px] bg-sky-800 text-xs font-pixel text-white"
            >
              Tillbaka till Adventurers&apos; Camp
            </button>
          )}

          <div className="border-t border-[#2A3554] pt-2.5 space-y-2">
            <button
              type="button"
              onClick={() => {
                const json = onExportJson();
                navigator.clipboard?.writeText(json).catch(() => {});
                setImportText(json);
                setMsg('Sparfil kopierad / visad nedan!');
              }}
              className="pixel-btn w-full min-h-[44px] bg-[#1C2640] text-xs font-pixel text-amber-200"
            >
              Exportera sparfil (JSON)
            </button>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Klistra in JSON-sparfil för att importera..."
              rows={3}
              className="w-full bg-[#080C17] border border-[#324062] p-2 font-num text-[11px] text-slate-200"
            />
            <button
              type="button"
              onClick={() => {
                const ok = onImportJson(importText);
                setMsg(ok ? 'Sparfil laddad!' : 'Ogiltig sparfil.');
              }}
              className="pixel-btn w-full min-h-[44px] bg-emerald-800 text-xs font-pixel text-white"
            >
              Importera sparfil
            </button>
            {msg && <p className="text-xs text-emerald-300 text-center">{msg}</p>}
          </div>

          <button
            type="button"
            onClick={onResetSave}
            className="pixel-btn w-full min-h-[44px] bg-rose-900/70 border-rose-500 text-xs font-pixel text-rose-200"
          >
            Återställ all sparad data
          </button>
        </div>
      </div>
    </div>
  );
};
