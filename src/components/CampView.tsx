import React, { useEffect, useRef, useState } from 'react';
import { RARITY_COLOR } from '../data/items';
import { computeDerivedStats, getEquippedItems } from '../engine/stats';
import { AdventurerProfile, GearItem } from '../types/game';
import { getCachedSpriteCanvas } from '../utils/pixelArt';
import { PixelSprite } from './PixelSprite';

interface CampViewProps {
  adventurer: AdventurerProfile;
  adventurers: AdventurerProfile[];
  maxSlots: number;
  stash: GearItem[];
  soundMuted: boolean;
  onToggleMute: () => void;
  onSelectAdventurer: (id: string) => void;
  onNewAdventurer: () => void;
  onAddSlot: (cost: number) => void;
  onDeleteAdventurer: (id: string) => void;
  onSetOut: () => void;
  onRename: (name: string) => void;
  onOpenSettings: () => void;
}

export const CampView: React.FC<CampViewProps> = ({
  adventurer,
  adventurers,
  maxSlots,
  stash,
  soundMuted,
  onToggleMute,
  onSelectAdventurer,
  onNewAdventurer,
  onAddSlot,
  onDeleteAdventurer,
  onSetOut,
  onRename,
  onOpenSettings,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(adventurer.name);
  const [showRecords, setShowRecords] = useState(false);
  const [showSlotList, setShowSlotList] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const stats = computeDerivedStats(adventurer, stash);
  const equipped = getEquippedItems(adventurer, stash);
  const expPct = Math.min(100, Math.round((adventurer.exp / Math.max(1, adventurer.expToNext)) * 100));
  const completionPct = Math.min(100, Math.round((Object.keys(adventurer.stageClears).length / 21) * 100));
  const nextSlotCost = 600 * maxSlots;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const render = (time: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.imageSmoothingEnabled = false;

      // 1. Cobblestone Dungeon Camp Floor (matches IMG_0625)
      const wallH = 34;
      for (let y = wallH; y < h; y += 8) {
        const rowIdx = Math.floor((y - wallH) / 8);
        const shift = (rowIdx % 2) * 5;
        for (let x = -8; x < w; x += 10) {
          const hash = Math.abs((x * 13 + y * 29) % 7);
          ctx.fillStyle = '#1E110E';
          ctx.fillRect(x + shift, y, 10, 8);
          ctx.fillStyle =
            hash === 0 ? '#6E3C2A' : hash === 1 ? '#572D20' : hash === 2 ? '#7C4531' : '#4B261C';
          ctx.fillRect(x + shift + 1, y + 1, 8, 6);
          ctx.fillStyle = '#8B523B';
          ctx.fillRect(x + shift + 1, y + 1, 6, 1);
        }
      }

      // 2. Top Brick Wall + Perspective Front Face
      ctx.fillStyle = '#181422';
      ctx.fillRect(0, 0, w, 10);
      ctx.fillStyle = '#7F3B2F';
      ctx.fillRect(0, 10, w, wallH - 10);
      for (let y = 10; y < wallH; y += 8) {
        ctx.fillStyle = '#381B18';
        ctx.fillRect(0, y + 7, w, 1);
        const off = ((y - 10) / 8) % 2 === 0 ? 0 : 8;
        for (let x = off; x < w; x += 16) {
          ctx.fillRect(x, y, 1, 7);
          ctx.fillStyle = '#9E4D3D';
          ctx.fillRect(x + 2, y + 1, 10, 2);
          ctx.fillStyle = '#381B18';
        }
      }
      // Moss patches on brick wall
      ctx.fillStyle = '#3F6212';
      ctx.fillRect(66, 20, 10, 8);
      ctx.fillRect(72, 24, 6, 6);
      ctx.fillStyle = '#65A30D';
      ctx.fillRect(68, 22, 4, 3);

      // 3. Center Iron-Barred Archway Gate
      const gateX = Math.floor(w / 2) - 16;
      ctx.fillStyle = '#141118';
      ctx.fillRect(gateX, 4, 32, wallH - 2);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(gateX - 2, 4, 3, wallH - 2);
      ctx.fillRect(gateX + 31, 4, 3, wallH - 2);
      ctx.fillStyle = '#92400E';
      ctx.fillRect(gateX + 3, 8, 26, 24);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(gateX + 14, 12, 4, 18);
      ctx.fillRect(gateX + 8, 18, 16, 3);

      // 4. Flickering Wall Torches
      const flicker = Math.floor(time / 150) % 2;
      [38, w - 42].forEach((tx) => {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.18)';
        ctx.fillRect(tx - 16, 4, 36, 38);
        ctx.fillStyle = '#78350F';
        ctx.fillRect(tx + 1, 20, 3, 10);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(tx - 1, 14 + flicker, 7, 7);
        ctx.fillStyle = '#F97316';
        ctx.fillRect(tx, 13, 5, 6);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(tx + 1, 14, 3, 3);
      });

      // 5. Campfire in Center
      const cx = Math.floor(w / 2);
      const cy = 78;
      ctx.fillStyle = 'rgba(251, 146, 60, 0.22)';
      ctx.fillRect(cx - 34, cy - 22, 68, 46);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
      ctx.fillRect(cx - 20, cy - 14, 40, 30);

      // Crossed logs
      ctx.fillStyle = '#29150B';
      ctx.fillRect(cx - 10, cy + 5, 20, 6);
      ctx.fillStyle = '#5C2E14';
      ctx.fillRect(cx - 9, cy + 6, 18, 3);

      // Animated Pixel Flames + Rising Sparks
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(cx - 7, cy - 4 + flicker, 14, 10);
      ctx.fillStyle = '#F97316';
      ctx.fillRect(cx - 5, cy - 8 - flicker, 10, 10);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(cx - 3, cy - 5, 6, 7);
      ctx.fillStyle = '#FEF9C3';
      ctx.fillRect(cx - 1, cy - 3 - flicker, 2, 4);

      const sparkY = (Math.floor(time / 90) % 18);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(cx - 4 + (sparkY % 3), cy - 10 - sparkY, 2, 2);
      ctx.fillRect(cx + 3 - (sparkY % 2), cy - 14 - ((sparkY + 7) % 16), 2, 2);

      // 6. Hero with Golden Highlight Outline (matching IMG_0625)
      const hx = cx - 44;
      const hy = cy - 12;
      const heroSp = getCachedSpriteCanvas('hero_mini', adventurer.costume);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(hx + 3, hy + 21, 16, 4);
      // Golden selection aura
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(hx + 1, hy + 1, 20, 20);
      ctx.fillStyle = '#181422';
      ctx.fillRect(hx + 2, hy + 2, 18, 18);
      ctx.drawImage(heroSp, hx + 2, hy + 2, 18, 18);

      // Overhead Name + Lv + Triangle Indicator
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(hx + 9, hy - 14, 4, 2);
      ctx.fillRect(hx + 10, hy - 12, 2, 2);

      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      const label = `${adventurer.name} Lv.${adventurer.level}`;
      ctx.fillStyle = '#070912';
      ctx.fillText(label, hx + 12, hy - 2);
      ctx.fillStyle = '#FDE047';
      ctx.fillText(label, hx + 11, hy - 3);

      // 7. Empty Summon Ring on Right (matching IMG_0625)
      const rx = cx + 38;
      const ry = cy + 6;
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(rx, ry + 6, 12, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(rx - 1, ry - 8, 2, 7);
      ctx.fillRect(rx - 4, ry - 5, 8, 2);

      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [adventurer.name, adventurer.level, adventurer.costume]);

  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto bg-[#0B1020] safe-pt safe-pb select-none relative">
      {/* Top Camp Header matching IMG_0625 */}
      <header className="px-2.5 py-2 bg-[#141A2C] border-b-2 border-[#3C4B70] space-y-1.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 bg-sky-400 rotate-45 inline-block shrink-0" aria-hidden="true" />
            <h1 className="font-pixel text-sm text-white truncate">Adventurers&apos; Camp</h1>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              className="pixel-btn min-h-[36px] px-2 bg-[#1E2740] text-[10px] font-pixel text-slate-200"
            >
              {soundMuted ? 'MUTE' : 'SFX'}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="pixel-btn min-h-[36px] min-w-[36px] bg-[#1E2740] text-xs font-pixel text-amber-300 flex items-center justify-center"
              aria-label="Meny och sparning"
            >
              ≡
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={() => setShowSlotList((v) => !v)}
            className="pixel-btn min-h-[36px] px-2.5 bg-[#2A3450] font-pixel text-[10px] text-white"
          >
            ≡ Slot List ({adventurers.length}/{maxSlots})
          </button>
          <div className="flex items-center gap-1.5">
            {adventurers.length < maxSlots && (
              <button
                type="button"
                onClick={onNewAdventurer}
                className="pixel-btn min-h-[36px] px-2 bg-[#2D6E4E] border-[#6EE7B7] font-pixel text-[10px] text-white"
              >
                + New
              </button>
            )}
            <button
              type="button"
              disabled={adventurer.gold < nextSlotCost || maxSlots >= 4}
              onClick={() => onAddSlot(nextSlotCost)}
              className="pixel-btn min-h-[36px] px-2 bg-[#C2861C] disabled:opacity-40 border-[#FEF08A] font-pixel text-[10px] text-white"
            >
              {maxSlots >= 4 ? 'Max Slots' : `+ Add Slot (${nextSlotCost}G)`}
            </button>
          </div>
        </div>
      </header>

      {/* Campfire Pixel Art Scene */}
      <div className="relative w-full h-[30%] min-h-[164px] border-b-2 border-[#3C4B70] bg-[#241410] overflow-hidden shrink-0">
        <canvas ref={canvasRef} width={240} height={136} className="w-full h-full pixel-canvas object-cover" />
        {adventurers.length > 1 && (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="absolute top-2 right-2 pixel-btn min-h-[34px] px-2 bg-rose-800/95 border-rose-300 font-pixel text-[10px] text-white"
          >
            Delete Character
          </button>
        )}
      </div>

      {/* Character Details Panel */}
      <main className="flex-1 flex flex-col justify-between p-2.5 gap-2 overflow-y-auto pixel-scroll">
        <section className="pixel-panel p-3 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 bg-[#0F1422] border-2 border-[#475577] flex items-center justify-center shrink-0">
              <PixelSprite spriteKey="hero" costume={adventurer.costume} size={52} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                {editingName ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const trimmed = nameInput.trim();
                      if (trimmed) onRename(trimmed.slice(0, 14));
                      setEditingName(false);
                    }}
                    className="flex items-center gap-1.5 flex-1"
                  >
                    <input
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      maxLength={14}
                      autoFocus
                      className="w-full bg-[#0B1020] border border-amber-400 px-2 py-1 text-xs font-pixel text-white"
                    />
                    <button type="submit" className="px-2 py-1 bg-emerald-600 text-xs font-pixel text-white shrink-0">
                      OK
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-pixel text-base text-white truncate">{adventurer.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setNameInput(adventurer.name);
                        setEditingName(true);
                      }}
                      className="min-h-[32px] px-1.5 text-xs text-amber-300"
                      aria-label="Byt namn"
                    >
                      ✎
                    </button>
                  </div>
                )}
                <span className="font-num text-sm font-bold text-sky-400 shrink-0">Lv.{adventurer.level}</span>
              </div>

              <div className="flex items-center gap-2 mt-1">
                <span className="font-pixel text-[10px] text-slate-400">EXP</span>
                <div className="flex-1 h-2 bg-[#0B1020] border border-[#3C4B70]">
                  <div className="h-full bg-cyan-400 transition-all" style={{ width: `${expPct}%` }} />
                </div>
                <span className="font-num text-xs text-slate-300">{expPct}%</span>
              </div>

              <div className="flex items-center gap-3 mt-1.5 text-xs">
                <span className="flex items-center gap-1 font-num font-bold text-amber-300">
                  <PixelSprite spriteKey="coin" size={16} />
                  {adventurer.gold.toLocaleString('sv-SE')}
                </span>
                <span className="text-slate-500">·</span>
                <span className="flex items-center gap-1 font-num font-bold text-amber-200">
                  <PixelSprite spriteKey="beer" size={16} />
                  {adventurer.beer}/{adventurer.maxBeer}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-x-3 gap-y-1 pt-2 border-t border-[#2A3554] text-xs font-num">
            <div className="flex justify-between">
              <span className="text-rose-400 font-bold">STR</span>
              <span className="text-white">{stats.str}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-emerald-400 font-bold">DEX</span>
              <span className="text-white">{stats.dex}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sky-400 font-bold">INT</span>
              <span className="text-white">{stats.int}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-rose-300 font-bold">HP</span>
              <span className="text-white">{stats.maxHp}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-300 font-bold">MP</span>
              <span className="text-white">{stats.maxMp}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-300 font-bold">Points</span>
              <span className="text-amber-200">{adventurer.unspentPoints}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-[#2A3554]">
            <p className="font-pixel text-[11px] text-slate-200 mb-1.5">Equipped Gear</p>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { label: 'Weapon', item: equipped.weapon },
                { label: 'Armor', item: equipped.armor },
                { label: 'Ring', item: equipped.ring },
              ] as const).map(({ label, item }) => (
                <div
                  key={label}
                  className="bg-[#1D2436] border border-[#3C4B70] p-1.5 flex flex-col items-center text-center min-h-[70px] justify-between"
                >
                  {item ? <PixelSprite spriteKey={item.spriteKey} size={28} /> : <span className="text-slate-600 text-xs">—</span>}
                  <span
                    className="text-[10px] font-semibold leading-tight line-clamp-1 w-full"
                    style={{ color: item ? RARITY_COLOR[item.rarity] : '#64748B' }}
                  >
                    {item ? item.name : 'Tom'}
                  </span>
                  <span className="text-[9px] text-slate-400">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#2A3554]">
            <div className="flex items-center justify-between mb-1">
              <span className="font-pixel text-[11px] text-slate-200">Adventure Records</span>
              <button
                type="button"
                onClick={() => setShowRecords((v) => !v)}
                className="text-[11px] text-sky-300 font-pixel bg-[#1E2740] border border-[#3C4B70] px-2 py-0.5"
              >
                {showRecords ? 'Dölj' : 'View All ›'}
              </button>
            </div>
            <div className="flex items-center justify-between text-xs font-num bg-[#0F1627] px-2.5 py-1.5 border border-[#2C3858]">
              <span className="text-slate-200">Runs Ended: {adventurer.records.runsEnded}</span>
              <span className="text-emerald-400">Completion {completionPct}%</span>
            </div>
            {showRecords && (
              <div className="grid grid-cols-2 gap-1.5 mt-1.5 text-[11px] font-num bg-[#0B1020] p-2 border border-[#2A3554] text-slate-300">
                <span>Extraherade: {adventurer.records.runsExtracted}</span>
                <span>Endless Best: F{adventurer.records.endlessBestFloor}</span>
                <span>Max DMG: {adventurer.records.maxDmgDealt}</span>
                <span>Besegrade: {adventurer.records.enemiesSlain}</span>
              </div>
            )}
          </div>
        </section>

        <button
          type="button"
          onClick={onSetOut}
          className="pixel-btn w-full min-h-[52px] bg-[#369C6B] hover:bg-[#41B37C] border-[#86EFAC] text-white font-pixel text-sm flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
        >
          <span aria-hidden="true">▶</span>
          <span>Set Out as This Adventurer</span>
        </button>
      </main>

      {/* Slot List Overlay */}
      {showSlotList && (
        <div className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-4">
          <div className="pixel-panel w-full max-w-xs p-3 space-y-2.5">
            <div className="flex justify-between items-center">
              <h3 className="font-pixel text-xs text-amber-300">Slot List ({adventurers.length}/{maxSlots})</h3>
              <button
                type="button"
                onClick={() => setShowSlotList(false)}
                className="min-h-[36px] min-w-[36px] bg-rose-700 font-pixel text-xs text-white"
              >
                X
              </button>
            </div>
            {adventurers.map((adv) => (
              <button
                key={adv.id}
                type="button"
                onClick={() => {
                  onSelectAdventurer(adv.id);
                  setShowSlotList(false);
                }}
                className={`w-full p-2.5 border-2 flex items-center gap-2.5 text-left ${
                  adv.id === adventurer.id ? 'bg-[#283556] border-emerald-400' : 'bg-[#131B2E] border-[#324062]'
                }`}
              >
                <PixelSprite spriteKey="hero" costume={adv.costume} size={32} />
                <div className="flex-1 min-w-0">
                  <p className="font-pixel text-xs text-white truncate">{adv.name}</p>
                  <p className="font-num text-[11px] text-amber-300">Lv.{adv.level} · {adv.gold}G</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4">
          <div className="pixel-panel w-full max-w-xs p-4 space-y-3 text-center">
            <h3 className="font-pixel text-sm text-rose-400">RADERA KARAKTÄR?</h3>
            <p className="text-xs text-slate-200">
              Är du säker på att du vill radera <span className="text-amber-300">{adventurer.name}</span>?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="pixel-btn min-h-[42px] bg-[#1C2640] font-pixel text-xs text-white"
              >
                Avbryt
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  onDeleteAdventurer(adventurer.id);
                }}
                className="pixel-btn min-h-[42px] bg-rose-700 font-pixel text-xs text-white"
              >
                Radera
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
