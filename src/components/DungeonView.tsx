import React, { useEffect, useRef, useState } from 'react';
import { RARITY_BORDER, RARITY_COLOR } from '../data/items';
import { computeDerivedStats, getEquippedItems } from '../engine/stats';
import { AdventurerProfile, BoonDef, DungeonRunState, GearItem } from '../types/game';
import { getCachedSpriteCanvas } from '../utils/pixelArt';
import { PixelSprite } from './PixelSprite';

interface DungeonViewProps {
  run: DungeonRunState;
  adventurer: AdventurerProfile;
  stash: GearItem[];
  speed: 1 | 2 | 4;
  soundMuted: boolean;
  onToggleMute: () => void;
  onCycleSpeed: () => void;
  onTogglePause: () => void;
  onUseHpPotion: () => void;
  onUseMpPotion: () => void;
  onUseTeleportPotion: () => void;
  onSelectBoon: (boon: BoonDef) => void;
  onRerollBoon: () => void;
  onConfirmExtract: () => void;
  onFinishRun: () => void;
  outcomeSummary?: {
    lostNames: string[];
    levelUps: number;
    rewardStatPts: number;
    rewardBeer: number;
  } | null;
}

function getEnemySpriteKey(templateId: string, kind: 'normal' | 'elite' | 'boss'): string {
  if (kind === 'boss') {
    if (templateId.includes('warlord')) return 'boss_warlord';
    if (templateId.includes('pharaoh')) return 'boss_pharaoh';
    return 'boss_demon';
  }
  if (templateId.includes('slime')) return 'slime';
  if (templateId.includes('imp')) return 'imp';
  if (templateId.includes('skeleton')) return 'skeleton';
  if (templateId.includes('orc')) return 'orc';
  return 'imp';
}

export const DungeonView: React.FC<DungeonViewProps> = ({
  run,
  adventurer,
  stash,
  speed,
  soundMuted,
  onToggleMute,
  onCycleSpeed,
  onTogglePause,
  onUseHpPotion,
  onUseMpPotion,
  onUseTeleportPotion,
  onSelectBoon,
  onRerollBoon,
  onConfirmExtract,
  onFinishRun,
  outcomeSummary,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [confirmExtractOpen, setConfirmExtractOpen] = useState(false);
  const [showAllBoonsModal, setShowAllBoonsModal] = useState(false);
  const [detailedBoon, setDetailedBoon] = useState(true);

  const stats = computeDerivedStats(adventurer, stash, run.activeBoons);
  const equipped = getEquippedItems(adventurer, stash);

  const hpPct = Math.max(0, Math.min(100, (run.player.hp / Math.max(1, stats.maxHp)) * 100));
  const mpPct = Math.max(0, Math.min(100, (run.player.mp / Math.max(1, stats.maxMp)) * 100));
  const expPct = Math.min(
    100,
    Math.round(((adventurer.exp + run.player.expGained) / Math.max(1, adventurer.expToNext)) * 100)
  );

  const synergyCounts = {
    MULT: run.activeBoons.filter((b) => b.synergyTag === 'MULT').length,
    CRIT: run.activeBoons.filter((b) => b.synergyTag === 'CRIT').length,
    LIFE: run.activeBoons.filter((b) => b.synergyTag === 'LIFE').length,
    RING: run.activeBoons.filter((b) => b.synergyTag === 'RING').length,
  };

  // Render 16-bit Pixel-Art Dungeon Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const TILE = 28;

    const draw = (time: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#070912';
      ctx.fillRect(0, 0, w, h);

      const camX = run.player.x * TILE + TILE / 2 - w / 2;
      const camY = run.player.y * TILE + TILE / 2 - h / 2;
      const bob = Math.floor(time / 220) % 2;
      const flicker = Math.floor(time / 140) % 2;

      ctx.save();
      ctx.translate(-Math.round(camX), -Math.round(camY));

      // 1. Tiles Pass
      for (let y = 0; y < run.gridHeight; y++) {
        for (let x = 0; x < run.gridWidth; x++) {
          const isExp = run.explored[y]?.[x];
          const isVis = run.visible[y]?.[x];
          if (!isExp) continue;

          const px = x * TILE;
          const py = y * TILE;
          const tile = run.tiles[y][x];
          const hash = (x * 37 + y * 17) % 11;

          if (tile === 'wall') {
            const southIsFloor = y + 1 < run.gridHeight && run.tiles[y + 1][x] !== 'wall';
            // Top stone wall cap
            ctx.fillStyle = '#181E30';
            ctx.fillRect(px, py, TILE, TILE);
            ctx.fillStyle = '#2B3552';
            ctx.fillRect(px + 1, py + 1, TILE - 2, southIsFloor ? 10 : TILE - 2);
            ctx.fillStyle = '#475577';
            ctx.fillRect(px, py, TILE, 2);

            if (southIsFloor) {
              // 2.5D Brick masonry face on front edge (matches IMG_0659 / IMG_0660)
              ctx.fillStyle = '#6A3A31';
              ctx.fillRect(px, py + 11, TILE, TILE - 11);
              ctx.fillStyle = '#4D2822';
              ctx.fillRect(px, py + 18, TILE, 2);
              ctx.fillRect(px + 12, py + 11, 2, 7);
              ctx.fillRect(px + 4, py + 20, 2, 8);
              ctx.fillRect(px + 20, py + 20, 2, 8);
              ctx.fillStyle = '#8C4F43';
              ctx.fillRect(px + 2, py + 12, 8, 2);
              ctx.fillRect(px + 16, py + 12, 9, 2);

              // Wall torch on periodic south-facing walls
              if ((x + y * 3) % 7 === 0) {
                const tx = px + 12;
                const ty = py + 13;
                ctx.fillStyle = 'rgba(251, 146, 60, 0.16)';
                ctx.fillRect(px - 10, py + 4, TILE + 20, TILE + 18);
                ctx.fillStyle = '#78350F';
                ctx.fillRect(tx + 1, ty + 4, 3, 6);
                ctx.fillStyle = '#F97316';
                ctx.fillRect(tx, ty + flicker, 5, 5);
                ctx.fillStyle = '#FEF08A';
                ctx.fillRect(tx + 1, ty + 1, 3, 3);
              }
            }
          } else {
            // Detailed cobblestone floor
            const base = (x + y) % 2 === 0 ? '#2C211D' : '#332622';
            ctx.fillStyle = base;
            ctx.fillRect(px, py, TILE, TILE);
            ctx.fillStyle = '#211815';
            ctx.fillRect(px, py + 13, TILE, 1);
            ctx.fillRect(px + 13, py, 1, 13);
            ctx.fillRect(px + 21, py + 14, 1, 14);
            ctx.fillStyle = '#42322C';
            ctx.fillRect(px + 3, py + 3, 6, 2);
            ctx.fillRect(px + 16, py + 16, 7, 2);

            // Ambient floor skull / pebble details
            if (hash === 0 && tile === 'floor') {
              ctx.fillStyle = '#CBD5E1';
              ctx.fillRect(px + 9, py + 10, 7, 6);
              ctx.fillStyle = '#1E293B';
              ctx.fillRect(px + 10, py + 12, 2, 2);
              ctx.fillRect(px + 13, py + 12, 2, 2);
            } else if (hash === 3 && tile === 'floor') {
              ctx.fillStyle = '#14532D';
              ctx.fillRect(px + 4, py + 18, 5, 4);
              ctx.fillStyle = '#22C55E';
              ctx.fillRect(px + 5, py + 19, 2, 2);
            }

            if (tile === 'swamp') {
              ctx.fillStyle = '#1D4D22';
              ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
              ctx.fillStyle = '#2F6F31';
              ctx.fillRect(px + 3, py + 3, TILE - 6, TILE - 6);
              ctx.fillStyle = '#4ADE80';
              ctx.fillRect(px + 6 + flicker * 2, py + 7, 4, 3);
              ctx.fillRect(px + 16, py + 17 - flicker, 3, 3);
            } else if (tile === 'spikes') {
              ctx.fillStyle = '#1E293B';
              ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
              for (let sx = 4; sx <= 19; sx += 7) {
                ctx.fillStyle = '#94A3B8';
                ctx.fillRect(px + sx, py + 7, 4, 12);
                ctx.fillStyle = '#F8FAFC';
                ctx.fillRect(px + sx + 1, py + 5, 2, 6);
              }
            } else if (tile === 'stairs') {
              const sp = getCachedSpriteCanvas(run.enemies.length === 0 ? 'portal' : 'gate');
              ctx.drawImage(sp, px + 2, py + 2, TILE - 4, TILE - 4);
            } else if (tile === 'chest') {
              const sp = getCachedSpriteCanvas('chest');
              ctx.drawImage(sp, px + 3, py + 3, TILE - 6, TILE - 6);
            } else if (tile === 'gold') {
              const sp = getCachedSpriteCanvas('coin');
              ctx.drawImage(sp, px + 5, py + 5, TILE - 10, TILE - 10);
            } else if (tile === 'food') {
              ctx.fillStyle = '#0B0D17';
              ctx.fillRect(px + 8, py + 8, 12, 11);
              ctx.fillStyle = '#EF4444';
              ctx.fillRect(px + 9, py + 9, 10, 9);
              ctx.fillStyle = '#FCA5A5';
              ctx.fillRect(px + 10, py + 10, 3, 3);
              ctx.fillStyle = '#4ADE80';
              ctx.fillRect(px + 13, py + 5, 3, 4);
            } else if (tile === 'shrine') {
              const sp = getCachedSpriteCanvas('statue');
              ctx.drawImage(sp, px + 2, py + 1, TILE - 4, TILE - 4);
              if (flicker === 0) {
                ctx.fillStyle = '#67E8F9';
                ctx.fillRect(px + 4, py + 4, 2, 2);
                ctx.fillRect(px + 22, py + 6, 2, 2);
              }
            } else if (tile === 'font') {
              ctx.fillStyle = '#0B0D17';
              ctx.fillRect(px + 4, py + 5, TILE - 8, TILE - 8);
              ctx.fillStyle = '#64748B';
              ctx.fillRect(px + 5, py + 6, TILE - 10, TILE - 10);
              ctx.fillStyle = flicker === 0 ? '#38BDF8' : '#7DD3FC';
              ctx.fillRect(px + 7, py + 8, TILE - 14, TILE - 14);
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(px + 10, py + 10, 4, 3);
            }
          }

          if (!isVis) {
            ctx.fillStyle = 'rgba(7, 9, 18, 0.65)';
            ctx.fillRect(px, py, TILE, TILE);
          }
        }
      }

      // 2. Enemies with crisp outlined pixel sprites
      for (const en of run.enemies) {
        if (!run.visible[en.y]?.[en.x]) continue;
        const ex = en.x * TILE;
        const ey = en.y * TILE;
        const spriteKey = getEnemySpriteKey(en.templateId, en.kind);
        const sp = getCachedSpriteCanvas(spriteKey);

        // Ground shadow
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(ex + 5, ey + TILE - 5, TILE - 10, 4);

        // Elite / Boss glow ring
        if (en.kind === 'boss') {
          ctx.strokeStyle = flicker === 0 ? '#F59E0B' : '#EF4444';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(ex + 1, ey + 1, TILE - 2, TILE - 2);
        } else if (en.kind === 'elite') {
          ctx.strokeStyle = '#C084FC';
          ctx.lineWidth = 1;
          ctx.strokeRect(ex + 2, ey + 2, TILE - 4, TILE - 4);
        }

        const spriteSize = en.kind === 'boss' ? TILE : TILE - 4;
        const offset = en.kind === 'boss' ? 0 : 2;
        ctx.drawImage(sp, ex + offset, ey + offset - bob, spriteSize, spriteSize);

        if (en.hitFlash > 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ctx.fillRect(ex + offset, ey + offset, spriteSize, spriteSize);
        }

        // Enemy name + HP bar
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#070912';
        ctx.fillText(en.name, ex + TILE / 2 + 1, ey - 5);
        ctx.fillStyle = en.kind === 'boss' ? '#FDE047' : en.kind === 'elite' ? '#E879F9' : '#F8FAFC';
        ctx.fillText(en.name, ex + TILE / 2, ey - 6);

        const ePct = Math.max(0, en.hp / Math.max(1, en.maxHp));
        ctx.fillStyle = '#070912';
        ctx.fillRect(ex + 3, ey - 3, TILE - 6, 4);
        ctx.fillStyle = en.kind === 'boss' ? '#F59E0B' : '#22C55E';
        ctx.fillRect(ex + 4, ey - 2, Math.round((TILE - 8) * ePct), 2);
      }

      // 3. Player Sprite (hero_mini with costume palette)
      const hx = run.player.x * TILE;
      const hy = run.player.y * TILE;
      const heroSp = getCachedSpriteCanvas('hero_mini', adventurer.costume);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(hx + 5, hy + TILE - 5, TILE - 10, 4);
      ctx.drawImage(heroSp, hx + 2, hy + 2 - bob, TILE - 4, TILE - 4);

      if (run.player.hitFlash > 0) {
        ctx.fillStyle = 'rgba(248,113,113,0.55)';
        ctx.fillRect(hx + 2, hy + 2, TILE - 4, TILE - 4);
      }

      // Player mini HP bar over head
      ctx.fillStyle = '#070912';
      ctx.fillRect(hx + 3, hy - 3, TILE - 6, 4);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(hx + 4, hy - 2, Math.round((TILE - 8) * (hpPct / 100)), 2);

      // Spirit Orb orbiting hero
      if (run.player.spiritTurns > 0) {
        const ang = time / 180;
        const sx = hx + TILE / 2 + Math.cos(ang) * 16;
        const sy = hy + TILE / 2 + Math.sin(ang) * 12;
        ctx.fillStyle = '#0B0D17';
        ctx.fillRect(sx - 4, sy - 4, 8, 8);
        ctx.fillStyle = '#E879F9';
        ctx.fillRect(sx - 3, sy - 3, 6, 6);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(sx - 1, sy - 1, 2, 2);
      }

      // 4. Crisp Slash & Spell VFX
      const now = Date.now();
      for (const ef of run.effects) {
        const age = now - ef.createdAt;
        if (age > 400) continue;
        const fx = ef.x * TILE + TILE / 2;
        const fy = ef.y * TILE + TILE / 2;
        const col =
          ef.kind === 'crit'
            ? '#FACC15'
            : ef.kind === 'typhoon'
              ? '#38BDF8'
              : ef.kind === 'fire'
                ? '#FB923C'
                : ef.kind === 'spirit'
                  ? '#E879F9'
                  : ef.kind === 'heal'
                    ? '#4ADE80'
                    : '#F8FAFC';

        if (ef.kind === 'slash' || ef.kind === 'crit') {
          ctx.strokeStyle = col;
          ctx.lineWidth = ef.kind === 'crit' ? 3 : 2;
          const r = 8 + (age / 400) * 8;
          ctx.beginPath();
          ctx.moveTo(fx - r, fy - r);
          ctx.lineTo(fx + r, fy + r);
          ctx.moveTo(fx + r, fy - r);
          ctx.lineTo(fx - r, fy + r);
          ctx.stroke();
        } else {
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(fx, fy, 6 + (age / 400) * 14, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 5. Outlined Floating Damage / Heal Text
      for (const ft of run.floatingTexts) {
        const age = now - ft.createdAt;
        if (age > 850) continue;
        const dy = Math.round((age / 850) * 18);
        ctx.font = ft.isBig ? 'bold 12px monospace' : 'bold 10px monospace';
        ctx.textAlign = 'center';
        const tx = ft.x * TILE + TILE / 2;
        const ty = ft.y * TILE - dy;
        ctx.fillStyle = '#070912';
        ctx.fillText(ft.text, tx - 1, ty);
        ctx.fillText(ft.text, tx + 1, ty);
        ctx.fillText(ft.text, tx, ty - 1);
        ctx.fillText(ft.text, tx, ty + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, tx, ty);
      }

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [run, adventurer.costume, hpPct]);

  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto bg-[#080C17] safe-pt safe-pb select-none relative">
      {/* Top Stage & 10-Floor Progress Bar matching IMG_0659 */}
      <header className="px-2.5 py-1.5 bg-[#121829] border-b-2 border-[#3C4B70] flex items-center justify-between gap-2 shrink-0">
        <span className="font-pixel text-xs text-white whitespace-nowrap">STAGE {run.stageLabel}</span>

        <div className="flex items-center gap-1 flex-1 justify-center">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((f) => {
            const currentPos = run.isEndless ? ((run.floor - 1) % 10) + 1 : run.floor;
            const isCurrent = f === currentPos;
            const isCleared = f < currentPos;
            const isBoss = f === 10;
            const isShrine = f === 3 || f === 6 || f === 9;
            return (
              <div key={f} className="relative flex flex-col items-center">
                {isShrine && (
                  <span className="absolute -top-2 text-[7px] text-cyan-300 leading-none" aria-hidden="true">
                    ✦
                  </span>
                )}
                {isBoss && (
                  <span className="absolute -top-2 text-[7px] text-rose-400 leading-none" aria-hidden="true">
                    ♛
                  </span>
                )}
                <div
                  className={`w-2.5 h-2.5 border ${
                    isCurrent
                      ? 'bg-amber-300 border-white scale-125'
                      : isCleared
                        ? 'bg-amber-600 border-amber-400'
                        : isBoss
                          ? 'bg-rose-950 border-rose-400'
                          : isShrine
                            ? 'bg-cyan-950 border-cyan-400'
                            : 'bg-[#1D2742] border-[#475577]'
                  }`}
                  title={`Våning ${f}`}
                />
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="font-num text-[11px] text-amber-200 flex items-center gap-0.5">
            <PixelSprite spriteKey="beer" size={14} />
            {adventurer.beer}
          </span>
          <button
            type="button"
            onClick={onToggleMute}
            className="pixel-btn min-h-[34px] min-w-[34px] px-1.5 bg-[#2D7A4D] border-[#6EE7B7] font-pixel text-[10px] text-white"
          >
            {soundMuted ? 'OFF' : 'SFX'}
          </button>
        </div>
      </header>

      {/* Upper ~48%: Live Dungeon Canvas + Authentic Low-Occlusion Overlays */}
      <div className="relative flex-1 min-h-[220px] bg-[#070912] border-b-2 border-[#3C4B70] overflow-hidden">
        <canvas ref={canvasRef} width={360} height={260} className="w-full h-full pixel-canvas object-cover" />

        {/* Top-Left Run Gold */}
        <div className="pointer-events-none absolute top-2 left-2 flex items-center gap-1.5 bg-[#0B1020]/80 px-2 py-0.5 border border-[#324062]">
          <PixelSprite spriteKey="coin" size={15} />
          <span className="font-num text-xs font-bold text-white">{run.player.goldGained}</span>
        </div>

        {/* Mid-Left MAX DMG / MAX HEAL matching IMG_0659 */}
        <div className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 space-y-1 bg-[#070912]/55 px-1.5 py-1">
          <div className="flex items-center gap-2 text-[9px] font-pixel text-slate-300">
            <span>MAX DMG</span>
            <span className="font-num text-xs font-bold text-amber-300">{run.maxDmgThisRun}</span>
          </div>
          <div className="flex items-center gap-2 text-[9px] font-pixel text-slate-300">
            <span>MAX HEAL</span>
            <span className="font-num text-xs font-bold text-emerald-300">+{Math.round(stats.maxHp * 0.45)}</span>
          </div>
        </div>

        {/* Top-Right Floor Indicator & Looted Gear Icons */}
        <div className="pointer-events-none absolute top-2 right-2 flex flex-col items-end gap-1">
          <span className="bg-[#0B1020]/85 border border-[#475577] px-2 py-0.5 font-pixel text-[10px] text-amber-200">
            Våning {run.floor}
            {run.isEndless ? ' (∞)' : `/${run.maxFloor}`}
          </span>
          {run.lootedItems.length > 0 && (
            <div className="flex items-center gap-1 bg-[#0B1020]/85 px-1.5 py-0.5 border border-[#324062]">
              {run.lootedItems.slice(-4).map((item) => (
                <PixelSprite key={item.id} spriteKey={item.spriteKey} size={16} />
              ))}
              {run.lootedItems.length > 4 && (
                <span className="font-num text-[10px] text-amber-300">+{run.lootedItems.length - 4}</span>
              )}
            </div>
          )}
        </div>

        {/* Bottom-Left Combat Log */}
        <div className="pointer-events-none absolute bottom-2 left-2 right-28 space-y-0.5">
          {run.logs.slice(0, 3).map((l) => (
            <p
              key={l.id}
              className={`text-[10px] leading-tight truncate px-1.5 py-0.5 bg-[#070A14]/75 ${
                l.tone === 'enemy'
                  ? 'text-rose-300'
                  : l.tone === 'heal'
                    ? 'text-emerald-300'
                    : l.tone === 'loot'
                      ? 'text-amber-300'
                      : l.tone === 'boon'
                        ? 'text-fuchsia-300'
                        : 'text-slate-200'
              }`}
            >
              {l.text}
            </p>
          ))}
        </div>

        {/* Bottom-Right Pause & Auto Speed */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePause}
            className="pixel-btn min-h-[44px] min-w-[44px] bg-[#2D3856]/95 border-slate-300 font-pixel text-xs text-white flex items-center justify-center"
            aria-label={run.status === 'paused' ? 'Återuppta' : 'Pausa'}
          >
            {run.status === 'paused' ? '▶' : '||'}
          </button>
          <button
            type="button"
            onClick={onCycleSpeed}
            className="pixel-btn min-h-[44px] px-2.5 bg-[#1C6CA8]/95 border-sky-300 font-pixel text-xs text-white whitespace-nowrap"
          >
            {speed}x AUTO
          </button>
        </div>

        {/* Boon Statue Draft Overlay matching IMG_0658 */}
        {run.status === 'boon_draft' && run.boonChoices && (
          <div className="absolute inset-0 z-20 bg-[#080C17]/92 p-2.5 flex flex-col justify-between overflow-y-auto">
            <div className="text-center space-y-1">
              <div className="flex justify-center">
                <PixelSprite spriteKey="statue" size={38} />
              </div>
              <p className="font-pixel text-[11px] text-white">
                What I grant you is grace, and also a yoke.
              </p>
              <p className="font-pixel text-xs text-amber-300">Choose a Boon.</p>
            </div>

            <div className="grid grid-cols-3 gap-1.5 my-2">
              {run.boonChoices.map((boon) => (
                <button
                  key={boon.id}
                  type="button"
                  onClick={() => onSelectBoon(boon)}
                  className="bg-[#1C2338] border-2 p-2 flex flex-col justify-between text-left min-h-[120px] active:scale-95 transition-transform"
                  style={{ borderColor: RARITY_BORDER[boon.rarity] }}
                >
                  <div>
                    <span className="font-pixel text-[10px] leading-tight block" style={{ color: RARITY_COLOR[boon.rarity] }}>
                      {boon.name}
                    </span>
                    <p className="text-[10px] text-slate-200 mt-1.5 leading-snug">
                      {detailedBoon ? boon.description : boon.shortLabel}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1 mt-1 border-t border-white/10">
                    <span className="font-pixel text-[9px] text-amber-300">{boon.synergyTag}</span>
                    <span className="font-pixel text-[9px] text-slate-400">?</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDetailedBoon((v) => !v)}
                className="pixel-btn min-h-[42px] bg-[#2D3856] font-pixel text-xs text-slate-200"
              >
                {detailedBoon ? 'Compact' : 'Detailed'}
              </button>
              <button
                type="button"
                disabled={run.rerollsLeft <= 0}
                onClick={onRerollBoon}
                className="pixel-btn min-h-[42px] bg-[#2D7A4D] disabled:opacity-40 border-[#6EE7B7] font-pixel text-xs text-white"
              >
                Reroll (Free x{run.rerollsLeft})
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lower ~52%: Authentic Segmented 16-bit Control HUD */}
      <section className="p-2.5 bg-[#121829] space-y-2 shrink-0">
        {/* Segmented 10-Block Yellow EXP Bar */}
        <div className="space-y-0.5">
          <div className="grid grid-cols-10 gap-0.5 bg-[#080C17] p-0.5 border border-[#3C4B70]">
            {Array.from({ length: 10 }, (_, i) => {
              const filled = expPct >= (i + 1) * 10;
              return (
                <div
                  key={i}
                  className={`h-2 ${filled ? 'bg-amber-300' : 'bg-[#18223A]'}`}
                />
              );
            })}
          </div>
          <div className="flex justify-between text-[10px] font-num">
            <span className="text-amber-300">+{expPct}%</span>
            <span className="text-slate-300">
              {adventurer.exp + run.player.expGained}/{adventurer.expToNext} EXP
            </span>
          </div>
        </div>

        {/* Hero Portrait + Stats + Segmented HP/MP Bars */}
        <div className="flex items-center gap-2.5">
          <div className="flex flex-col items-center shrink-0">
            <span className="font-pixel text-[9px] text-amber-300 leading-none mb-0.5">LV {adventurer.level}</span>
            <div className="w-14 h-14 bg-[#0B1020] border-2 border-[#475577] flex items-center justify-center">
              <PixelSprite spriteKey="hero" costume={adventurer.costume} size={46} />
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="grid grid-cols-3 gap-x-2 text-[10px] font-num">
              <span className="text-rose-400">STR <strong className="text-white">{stats.str}</strong></span>
              <span className="text-emerald-400">DEX <strong className="text-white">{stats.dex}</strong></span>
              <span className="text-sky-400">INT <strong className="text-white">{stats.int}</strong></span>
              <span className="text-amber-300">ATK <strong className="text-white">{stats.atk}</strong></span>
              <span className="text-amber-200">CRIT <strong className="text-white">{stats.crit}%</strong></span>
              <span className="text-cyan-300">SPD <strong className="text-white">{stats.spd}</strong></span>
            </div>

            {/* Segmented HP Bar */}
            <div className="flex items-center gap-1.5 text-[10px] font-num">
              <span className="w-5 text-rose-400 font-bold">HP</span>
              <div className="flex-1 grid grid-cols-8 gap-0.5 bg-[#080C17] p-0.5 border border-[#324062]">
                {Array.from({ length: 8 }, (_, i) => (
                  <div
                    key={i}
                    className={`h-2.5 ${hpPct >= ((i + 0.5) / 8) * 100 ? 'bg-rose-500' : 'bg-[#1D2438]'}`}
                  />
                ))}
              </div>
              <span className="w-16 text-right text-white">
                {run.player.hp}/{stats.maxHp}
              </span>
            </div>

            {/* Segmented MP Bar */}
            <div className="flex items-center gap-1.5 text-[10px] font-num">
              <span className="w-5 text-sky-400 font-bold">MP</span>
              <div className="flex-1 grid grid-cols-8 gap-0.5 bg-[#080C17] p-0.5 border border-[#324062]">
                {Array.from({ length: 8 }, (_, i) => (
                  <div
                    key={i}
                    className={`h-2.5 ${mpPct >= ((i + 0.5) / 8) * 100 ? 'bg-sky-500' : 'bg-[#1D2438]'}`}
                  />
                ))}
              </div>
              <span className="w-16 text-right text-white">
                {run.player.mp}/{stats.maxMp}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Thumb-Ready Action Buttons: EXTRACT + 3 Potions */}
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => setConfirmExtractOpen(true)}
            className="pixel-btn min-h-[46px] bg-[#2D4A7C] border-[#93C5FD] font-pixel text-[11px] text-white flex items-center justify-center"
          >
            EXTRACT
          </button>

          <button
            type="button"
            disabled={run.player.hpPotions <= 0 || run.player.hp >= stats.maxHp}
            onClick={onUseHpPotion}
            className="pixel-btn min-h-[46px] bg-[#1C2640] disabled:opacity-40 flex items-center justify-center gap-1 font-num text-xs text-white"
          >
            <PixelSprite spriteKey="pot_hp" size={20} />
            <span>{run.player.hpPotions}/3</span>
          </button>

          <button
            type="button"
            disabled={run.player.mpPotions <= 0 || run.player.mp >= stats.maxMp}
            onClick={onUseMpPotion}
            className="pixel-btn min-h-[46px] bg-[#1C2640] disabled:opacity-40 flex items-center justify-center gap-1 font-num text-xs text-white"
          >
            <PixelSprite spriteKey="pot_mp" size={20} />
            <span>{run.player.mpPotions}/3</span>
          </button>

          <button
            type="button"
            disabled={run.player.teleportCharge < run.player.teleportMax}
            onClick={onUseTeleportPotion}
            className={`pixel-btn min-h-[46px] relative flex items-center justify-center gap-1 font-num text-xs overflow-hidden ${
              run.player.teleportCharge >= run.player.teleportMax
                ? 'bg-amber-700 border-amber-300 text-white'
                : 'bg-[#1C2640] opacity-80 text-slate-200'
            }`}
          >
            <PixelSprite spriteKey="pot_tp" size={20} />
            <span>
              {run.player.teleportCharge}/{run.player.teleportMax}
            </span>
            <div
              className="absolute bottom-0 left-0 h-1 bg-amber-400"
              style={{ width: `${Math.min(100, (run.player.teleportCharge / run.player.teleportMax) * 100)}%` }}
            />
          </button>
        </div>

        {/* Active Boon Synergy Counters */}
        <div className="flex items-center gap-1.5">
          <div className="flex-1 grid grid-cols-4 gap-1 bg-[#0B1020] border border-[#324062] p-1 font-pixel text-[10px]">
            <span className="text-fuchsia-300 text-center">MULT {synergyCounts.MULT}</span>
            <span className="text-amber-300 text-center">CRIT {synergyCounts.CRIT}</span>
            <span className="text-rose-300 text-center">LIFE {synergyCounts.LIFE}</span>
            <span className="text-sky-300 text-center">RING {synergyCounts.RING}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowAllBoonsModal(true)}
            className="pixel-btn min-h-[36px] min-w-[40px] bg-[#1C2640] font-pixel text-xs text-white flex items-center justify-center"
            aria-label="Visa aktiva boons"
          >
            ≡
          </button>
        </div>

        {/* Bottom 3 Equipped Gear Live Trigger Cards */}
        <div className="grid grid-cols-3 gap-1.5">
          {([
            {
              item: equipped.weapon,
              sub:
                equipped.weapon?.effect.spiritEveryHits
                  ? run.player.spiritTurns > 0
                    ? `SPIRIT ${run.player.spiritTurns}T`
                    : `${run.player.attackCounter}/${equipped.weapon.effect.spiritEveryHits}`
                  : equipped.weapon?.effect.tag || 'Tom',
            },
            {
              item: equipped.armor,
              sub:
                run.player.hitsTakenThisTurn > 0
                  ? `HITS ${run.player.hitsTakenThisTurn}`
                  : equipped.armor?.effect.tag || 'Tom',
            },
            {
              item: equipped.ring,
              sub:
                equipped.ring?.effect.ringKind === 'rebirth'
                  ? run.player.rebirthUsedThisRun
                    ? 'USED'
                    : '∞ READY'
                  : run.player.ringCooldown > 0
                    ? `CD ${run.player.ringCooldown}T`
                    : equipped.ring
                      ? 'READY'
                      : 'Tom',
            },
          ]).map(({ item, sub }, idx) => (
            <div
              key={idx}
              className="bg-[#182034] border-2 p-1.5 flex items-center gap-1.5 min-w-0"
              style={{ borderColor: item ? RARITY_BORDER[item.rarity] : '#324062' }}
            >
              {item ? <PixelSprite spriteKey={item.spriteKey} size={24} /> : <span className="text-slate-600">—</span>}
              <div className="min-w-0">
                <p
                  className="font-pixel text-[9px] truncate"
                  style={{ color: item ? RARITY_COLOR[item.rarity] : '#64748B' }}
                >
                  {item ? item.name : 'Tom'}
                </p>
                <p className="font-num text-[10px] text-emerald-300 truncate">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Extract Confirmation Modal */}
      {confirmExtractOpen && (
        <div className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-4">
          <div className="pixel-panel w-full max-w-xs p-4 space-y-3 text-center">
            <h3 className="font-pixel text-sm text-amber-300">EXTRAHERA NU?</h3>
            <p className="text-xs text-slate-200 leading-relaxed">
              Du behåller allt guld (<span className="text-amber-300 font-num">{run.player.goldGained}G</span>), EXP och{' '}
              <span className="text-emerald-300 font-num">{run.lootedItems.length}</span> upplockade föremål i din Stash.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmExtractOpen(false)}
                className="pixel-btn min-h-[44px] bg-[#1C2640] font-pixel text-xs text-slate-200"
              >
                Stanna kvar
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmExtractOpen(false);
                  onConfirmExtract();
                }}
                className="pixel-btn min-h-[44px] bg-emerald-700 border-emerald-300 font-pixel text-xs text-white"
              >
                EXTRACT!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Run Boons List Modal */}
      {showAllBoonsModal && (
        <div className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-4">
          <div className="pixel-panel w-full max-w-xs max-h-[70dvh] flex flex-col overflow-hidden">
            <div className="px-3 py-2 bg-[#1B253E] border-b border-[#3C4B70] flex justify-between items-center">
              <span className="font-pixel text-xs text-amber-300">Aktiva Boons ({run.activeBoons.length})</span>
              <button
                type="button"
                onClick={() => setShowAllBoonsModal(false)}
                className="min-h-[36px] min-w-[36px] bg-rose-700 font-pixel text-xs text-white"
              >
                X
              </button>
            </div>
            <div className="p-2.5 overflow-y-auto space-y-1.5 pixel-scroll">
              {run.activeBoons.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">Inga run-boons plockade än.</p>
              ) : (
                run.activeBoons.map((b, i) => (
                  <div key={`${b.id}_${i}`} className="bg-[#0F1627] border border-[#324062] p-2">
                    <p className="font-pixel text-[11px]" style={{ color: RARITY_COLOR[b.rarity] }}>
                      {b.name}
                    </p>
                    <p className="text-[11px] text-slate-300">{b.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* End-of-Run Outcome Modal */}
      {(run.status === 'extracted' || run.status === 'cleared' || run.status === 'dead') && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="pixel-panel w-full max-w-sm p-4 space-y-3">
            <div className="text-center">
              <h2
                className={`font-pixel text-lg ${
                  run.status === 'dead'
                    ? 'text-rose-400'
                    : run.status === 'cleared'
                      ? 'text-amber-300'
                      : 'text-emerald-400'
                }`}
              >
                {run.status === 'dead'
                  ? 'AUTO-BATTLE GOT YOU KILLED!'
                  : run.status === 'cleared'
                    ? `STAGE ${run.stageLabel} AVKLARAD!`
                    : 'LYCKAD EXTRAKTION!'}
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                {run.status === 'dead'
                  ? `Besegrad av ${run.deathReason}.`
                  : `Nådde Våning ${run.floor}${run.isEndless ? '' : `/${run.maxFloor}`} · ${run.killsThisRun} besegrade fiender.`}
              </p>
            </div>

            <div className="bg-[#0F1627] border border-[#324062] p-3 space-y-1.5 text-xs font-num">
              <div className="flex justify-between">
                <span className="text-slate-400">Guld från rundan:</span>
                <span className={run.status === 'dead' ? 'text-rose-400 line-through' : 'text-amber-300 font-bold'}>
                  +{run.player.goldGained} G
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Intjänad EXP:</span>
                <span className="text-sky-300">+{run.player.expGained} EXP</span>
              </div>
              {outcomeSummary && outcomeSummary.levelUps > 0 && (
                <div className="flex justify-between text-emerald-300 font-bold">
                  <span>Level Up!</span>
                  <span>+{outcomeSummary.levelUps} LV</span>
                </div>
              )}
              {outcomeSummary && outcomeSummary.rewardStatPts > 0 && (
                <div className="flex justify-between text-amber-200 font-bold">
                  <span>Boss-belöning:</span>
                  <span>
                    +{outcomeSummary.rewardStatPts} Pts · +{outcomeSummary.rewardBeer} Beer
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-400">Loot till Stash:</span>
                <span className={run.status === 'dead' ? 'text-rose-400' : 'text-emerald-300'}>
                  {run.status === 'dead' ? 'Förlorat' : `${run.lootedItems.length} föremål`}
                </span>
              </div>
            </div>

            {run.status === 'dead' && outcomeSummary && outcomeSummary.lostNames.length > 0 && (
              <div className="bg-rose-950/50 border border-rose-700 p-2.5 text-xs">
                <p className="font-pixel text-[11px] text-rose-300 mb-1">Förlorad oskyddad utrustning:</p>
                <ul className="list-disc list-inside text-rose-200 space-y-0.5">
                  {outcomeSummary.lostNames.map((n, idx) => (
                    <li key={idx}>{n}</li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={onFinishRun}
              className="pixel-btn w-full min-h-[48px] bg-[#2D6E4E] border-[#6EE7B7] font-pixel text-sm text-white"
            >
              Tillbaka till Hubben
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
