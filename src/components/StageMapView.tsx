import React, { useEffect, useRef, useState } from 'react';
import { ENDLESS_STAGE, ZONE_1_STAGES, ZONE_2_STAGES, ZONE_3_STAGES } from '../data/stages';
import { AdventurerProfile, StageNodeDef } from '../types/game';
import { getCachedSpriteCanvas } from '../utils/pixelArt';
import { PixelSprite } from './PixelSprite';

interface StageMapViewProps {
  adventurer: AdventurerProfile;
  selectedStageId: string;
  onSelectStage: (stageId: string) => void;
  onOpenStagePrep: (stageId: string) => void;
  onOpenModal: (modal: 'character' | 'town' | 'boons' | 'traits' | 'codex' | 'tavern' | 'settings') => void;
}

export const StageMapView: React.FC<StageMapViewProps> = ({
  adventurer,
  selectedStageId,
  onSelectStage,
  onOpenStagePrep,
  onOpenModal,
}) => {
  const [zone, setZone] = useState<1 | 2 | 3>(1);
  const mapCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const stages = zone === 1 ? ZONE_1_STAGES : zone === 2 ? ZONE_2_STAGES : ZONE_3_STAGES;

  const isStageUnlocked = (stage: StageNodeDef): boolean => {
    if (stage.requires.length === 0) return true;
    return stage.requires.some((req) => (adventurer.stageClears[req] ?? 0) > 0);
  };

  const nextGoalStage =
    stages.find((s) => isStageUnlocked(s) && (adventurer.stageClears[s.id] ?? 0) === 0) ||
    stages[stages.length - 1];

  // Draw crisp 16-bit pixel-art island matching IMG_0626 (Zone 1), IMG_0627 (Zone 2), IMG_0628 (Zone 3)
  useEffect(() => {
    const canvas = mapCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const drawIsland = (time: number) => {
      const w = canvas.width; // 180
      const h = canvas.height; // 240
      ctx.imageSmoothingEnabled = false;

      // 1. Pixel Ocean + animated wave dashes
      ctx.fillStyle = '#0D62B8';
      ctx.fillRect(0, 0, w, h);
      const waveOff = Math.floor(time / 450) % 2;
      for (let wy = 10; wy < h; wy += 14) {
        for (let wx = 6; wx < w; wx += 26) {
          if ((wx + wy) % 3 === 0) {
            ctx.fillStyle = '#2580D8';
            ctx.fillRect(wx + waveOff * 2, wy, 10, 2);
            ctx.fillStyle = '#60A5FA';
            ctx.fillRect(wx + 2 + waveOff * 2, wy, 4, 1);
          }
        }
      }

      // 2. Stepped Pixel Island Shape & Cliff Wall
      const cliffTop = zone === 1 ? '#7C421A' : zone === 2 ? '#854D0E' : '#92400E';
      const cliffDark = '#4A250C';
      const topFill = zone === 1 ? '#1E6F2D' : zone === 2 ? '#EAB308' : '#FACC15';
      const topShade = zone === 1 ? '#14532D' : zone === 2 ? '#CA8A04' : '#EAB308';

      // Cliff silhouette (stepped pixel rectangles)
      const slices = [
        { y: 18, x: 46, sw: 88, sh: 16 },
        { y: 34, x: 26, sw: 128, sh: 24 },
        { y: 58, x: 16, sw: 148, sh: 64 },
        { y: 122, x: 14, sw: 152, sh: 64 },
        { y: 186, x: 24, sw: 132, sh: 26 },
        { y: 212, x: 42, sw: 96, sh: 16 },
      ];

      // Black pixel border + cliff base
      for (const s of slices) {
        ctx.fillStyle = '#0B0D17';
        ctx.fillRect(s.x - 2, s.y - 2, s.sw + 4, s.sh + 14);
      }
      for (const s of slices) {
        ctx.fillStyle = cliffDark;
        ctx.fillRect(s.x, s.y + 6, s.sw, s.sh + 4);
        ctx.fillStyle = cliffTop;
        ctx.fillRect(s.x + 2, s.y + 4, s.sw - 4, s.sh + 2);
        // vertical cliff striations
        ctx.fillStyle = '#5C3114';
        for (let vx = s.x + 6; vx < s.x + s.sw - 4; vx += 8) {
          ctx.fillRect(vx, s.y + s.sh - 4, 2, 8);
        }
      }
      // Top terrain
      for (const s of slices) {
        ctx.fillStyle = topFill;
        ctx.fillRect(s.x, s.y, s.sw, s.sh);
        ctx.fillStyle = topShade;
        ctx.fillRect(s.x + 4, s.y + 4, s.sw - 8, 2);
      }

      // 3. Biome-Specific Pixel Landmarks
      if (zone === 1) {
        // Dark forest trees & tombstones & pond & ruined chapel & stone castle
        const trees = [
          [24, 64], [32, 84], [22, 134], [140, 74], [148, 96], [134, 152], [30, 178], [144, 182],
        ];
        for (const [tx, ty] of trees) {
          ctx.fillStyle = '#451A03';
          ctx.fillRect(tx + 3, ty + 8, 3, 5);
          ctx.fillStyle = '#14532D';
          ctx.fillRect(tx, ty + 2, 9, 7);
          ctx.fillStyle = '#166534';
          ctx.fillRect(tx + 1, ty, 7, 6);
          ctx.fillStyle = '#22C55E';
          ctx.fillRect(tx + 2, ty + 1, 3, 2);
        }
        // Pond
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(28, 102, 18, 10);
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(30, 104, 10, 4);
        // Gravestones
        for (const [gx, gy] of [[24, 160], [34, 166], [142, 140]]) {
          ctx.fillStyle = '#64748B';
          ctx.fillRect(gx, gy, 5, 7);
          ctx.fillStyle = '#CBD5E1';
          ctx.fillRect(gx + 1, gy + 1, 3, 4);
        }
        // Central ruined chapel
        ctx.fillStyle = '#475569';
        ctx.fillRect(76, 86, 26, 18);
        ctx.fillStyle = '#7C2D12';
        ctx.fillRect(74, 82, 30, 6);
        ctx.fillStyle = '#0B0D17';
        ctx.fillRect(86, 94, 6, 10);
        // Top Castle (1-5)
        ctx.fillStyle = '#334155';
        ctx.fillRect(54, 14, 72, 24);
        ctx.fillStyle = '#64748B';
        ctx.fillRect(58, 18, 64, 18);
        ctx.fillStyle = '#16A34A'; // vines
        ctx.fillRect(64, 18, 4, 12);
        ctx.fillRect(110, 20, 4, 10);
      } else if (zone === 2) {
        // Savanna acacia trees, ponds, wooden palisade & Warlord Fort
        for (const [tx, ty] of [[24, 72], [142, 82], [32, 144], [136, 152], [30, 192]]) {
          ctx.fillStyle = '#78350F';
          ctx.fillRect(tx + 4, ty + 5, 3, 8);
          ctx.fillStyle = '#3F6212';
          ctx.fillRect(tx - 2, ty + 2, 14, 4);
          ctx.fillStyle = '#65A30D';
          ctx.fillRect(tx, ty, 10, 3);
        }
        // Watering holes
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(36, 174, 22, 12);
        ctx.fillRect(122, 172, 22, 12);
        // Wooden Fort at Top (2-5)
        ctx.fillStyle = '#78350F';
        ctx.fillRect(46, 14, 88, 28);
        ctx.fillStyle = '#B45309';
        for (let px = 48; px < 132; px += 4) {
          ctx.fillRect(px, 12, 3, 28);
        }
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(54, 22, 72, 16);
      } else {
        // Desert oasis palm, sandstone ruins & Pyramids
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(28, 146, 22, 12);
        ctx.fillStyle = '#16A34A';
        ctx.fillRect(34, 134, 8, 5);
        // Small pyramids
        for (const [px, py] of [[26, 94], [134, 72], [130, 186]]) {
          ctx.fillStyle = '#B45309';
          ctx.fillRect(px, py + 8, 18, 6);
          ctx.fillStyle = '#D97706';
          ctx.fillRect(px + 3, py + 4, 12, 4);
          ctx.fillStyle = '#F59E0B';
          ctx.fillRect(px + 6, py, 6, 4);
        }
        // Great Pyramid at Top (3-5)
        ctx.fillStyle = '#78350F';
        ctx.fillRect(48, 26, 84, 14);
        ctx.fillStyle = '#B45309';
        ctx.fillRect(58, 18, 64, 10);
        ctx.fillStyle = '#D97706';
        ctx.fillRect(70, 10, 40, 10);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(82, 4, 16, 8);
      }

      // 4. Pixel Road connecting 1 -> 2 -> 3a/3b -> 4a/4b -> 5
      ctx.fillStyle = '#D97706';
      ctx.fillRect(87, 40, 6, 174); // central trunk
      ctx.fillRect(48, 104, 84, 6); // upper branch
      ctx.fillRect(48, 156, 84, 6); // mid branch
      ctx.fillRect(48, 104, 6, 56);
      ctx.fillRect(126, 104, 6, 56);
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(88, 41, 4, 172);
      ctx.fillRect(49, 105, 82, 4);
      ctx.fillRect(49, 157, 82, 4);
      ctx.fillRect(49, 105, 4, 54);
      ctx.fillRect(127, 105, 4, 54);

      // 5. Boss Vortex & Boss Sprite at Top-Left of Stage x-5 (matching IMG_0626/0627/0628)
      const bx = 54;
      const by = 24;
      const pulse = Math.floor(time / 200) % 2;
      ctx.fillStyle = '#3B0764';
      ctx.beginPath();
      ctx.arc(bx, by, 13 + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.stroke();
      const bossKey = zone === 1 ? 'boss_demon' : zone === 2 ? 'boss_warlord' : 'boss_pharaoh';
      const bossSp = getCachedSpriteCanvas(bossKey);
      ctx.drawImage(bossSp, bx - 9, by - 9, 18, 18);

      rafId = requestAnimationFrame(drawIsland);
    };
    rafId = requestAnimationFrame(drawIsland);
    return () => cancelAnimationFrame(rafId);
  }, [zone]);

  const starColor = zone === 1 ? 'text-fuchsia-400' : 'text-cyan-300';

  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto bg-[#0B1020] safe-pt safe-pb select-none">
      {/* Top Currency & Status Bar matching IMG_0626 */}
      <header className="px-2.5 py-1.5 bg-[#121829] border-b-2 border-[#3C4B70] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-pixel text-xs text-amber-300 whitespace-nowrap">
            LV <span className="font-num text-white">{adventurer.level}</span>
          </span>
          <span className="flex items-center gap-1 font-num text-xs font-bold text-amber-300 whitespace-nowrap">
            <PixelSprite spriteKey="coin" size={16} />
            {adventurer.gold.toLocaleString('sv-SE')}
          </span>
          <button
            type="button"
            onClick={() => onOpenModal('tavern')}
            className="flex items-center gap-1 font-num text-xs font-bold text-amber-200 min-h-[38px] px-1.5 bg-[#1C2640] border border-[#3C4B70]"
            aria-label="Fyll på öl i Tavern"
          >
            <PixelSprite spriteKey="beer" size={16} />
            <span>{adventurer.beer}</span>
            <span className="text-emerald-400">+</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenModal('codex')}
            className="pixel-btn min-h-[40px] min-w-[40px] bg-[#C2861C] border-[#FEF08A] font-pixel text-sm text-white flex items-center justify-center"
            aria-label="Codex"
          >
            ?
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('settings')}
            className="pixel-btn min-h-[40px] min-w-[40px] bg-[#2D7A4D] border-[#6EE7B7] font-pixel text-sm text-white flex items-center justify-center"
            aria-label="Meny"
          >
            ≡
          </button>
        </div>
      </header>

      {/* Interactive Pixel Island Map (Zone 1–3 + Endless Portal) */}
      <div className="relative flex-1 bg-[#0D62B8] border-b-2 border-[#3C4B70] overflow-hidden">
        <canvas
          ref={mapCanvasRef}
          width={180}
          height={240}
          className="absolute inset-0 w-full h-full pixel-canvas object-cover pointer-events-none"
        />

        <div className="relative z-10 px-3 py-1 bg-[#0D1322]/80 flex items-center justify-between text-xs">
          <span className="font-pixel text-amber-200">Stage Map - Zone {zone}</span>
          <span className="font-num text-slate-200">
            Runs: {adventurer.records.runsEnded} | Best: {adventurer.records.bestStage}
          </span>
        </div>

        {/* Stage Gate Portals */}
        <div className="relative z-10 w-full h-full">
          {stages.map((stage) => {
            const unlocked = isStageUnlocked(stage);
            const clears = adventurer.stageClears[stage.id] ?? 0;
            const stars = Math.min(3, clears);
            const isSelected = selectedStageId === stage.id;

            return (
              <button
                key={stage.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  onSelectStage(stage.id);
                  onOpenStagePrep(stage.id);
                }}
                style={{ left: `${stage.mapPos.x}%`, top: `${stage.mapPos.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[54px] min-h-[54px] flex flex-col items-center justify-center transition-transform active:scale-95 ${
                  !unlocked ? 'opacity-55 grayscale' : ''
                }`}
              >
                {stage.isSpecial && (
                  <span className="font-pixel text-[8px] text-amber-200 bg-rose-800/95 px-1 mb-0.5 whitespace-nowrap">
                    Special
                  </span>
                )}
                <div className="relative flex items-center justify-center">
                  <div
                    className={`p-0.5 ${
                      isSelected ? 'ring-2 ring-amber-300 bg-amber-300/20' : ''
                    }`}
                  >
                    <PixelSprite spriteKey="gate" size={32} />
                  </div>
                  <div className="-ml-2 mt-2">
                    <PixelSprite spriteKey="statue" size={16} />
                  </div>
                </div>
                <span className="px-1.5 bg-[#0B1020]/90 font-pixel text-[10px] text-white whitespace-nowrap">
                  {stage.label}
                </span>
                <div className="flex gap-0.5 text-[9px] leading-none">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={i < stars ? starColor : 'text-slate-600'}>
                      ★
                    </span>
                  ))}
                </div>
              </button>
            );
          })}

          {/* Endless Dungeon Floating Portal */}
          <button
            type="button"
            onClick={() => {
              onSelectStage(ENDLESS_STAGE.id);
              onOpenStagePrep(ENDLESS_STAGE.id);
            }}
            className="absolute right-1.5 top-[22%] z-20 flex flex-col items-center bg-[#0B1020]/80 border border-teal-400 p-1.5 active:scale-95"
          >
            <PixelSprite spriteKey="portal" size={28} />
            <span className="font-pixel text-[9px] text-amber-200 leading-tight text-center mt-0.5">
              Endless
              <br />
              <span className="text-cyan-300">F{adventurer.records.endlessBestFloor}</span>
            </span>
          </button>
        </div>

        {/* Bottom Overlay: Next Goal + Zone Up/Down */}
        <div className="absolute bottom-2 left-2.5 right-2.5 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenStagePrep(nextGoalStage.id)}
            className="flex-1 min-h-[38px] px-3 bg-[#0D1322]/90 border border-[#475577] flex items-center justify-between text-xs"
          >
            <span className="font-pixel text-amber-300 truncate">Next Goal: {nextGoalStage.label}</span>
            <span className="font-num text-emerald-300 shrink-0 ml-1">Starta ›</span>
          </button>
          <button
            type="button"
            disabled={zone <= 1}
            onClick={() => setZone((z) => (z > 1 ? ((z - 1) as 1 | 2 | 3) : 1))}
            className="pixel-btn min-h-[38px] min-w-[38px] bg-[#2D3856] disabled:opacity-40 font-pixel text-xs text-white flex items-center justify-center"
            aria-label="Föregående zon"
          >
            ▼
          </button>
          <button
            type="button"
            disabled={zone >= 3}
            onClick={() => setZone((z) => (z < 3 ? ((z + 1) as 1 | 2 | 3) : 3))}
            className="pixel-btn min-h-[38px] min-w-[38px] bg-[#2D3856] disabled:opacity-40 font-pixel text-xs text-white flex items-center justify-center"
            aria-label="Nästa zon"
          >
            ▲
          </button>
        </div>
      </div>

      {/* Bottom Persistent Hub Menu matching IMG_0626 */}
      <footer className="p-2.5 bg-[#121829] space-y-2 shrink-0">
        <button
          type="button"
          onClick={() => onOpenStagePrep(selectedStageId || nextGoalStage.id)}
          className="pixel-btn w-full min-h-[50px] bg-[#2E4F82] hover:bg-[#375E99] border-[#CBD5E1] text-white font-pixel text-base flex items-center justify-center gap-2.5"
        >
          <PixelSprite spriteKey="portal" size={24} />
          <span>TO THE DUNGEON</span>
        </button>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => onOpenModal('character')}
            className="pixel-btn min-h-[44px] bg-[#1E2740] px-1.5 flex items-center justify-center gap-1.5 relative"
          >
            <PixelSprite spriteKey="hero" costume={adventurer.costume} size={20} />
            <span className="font-pixel text-[10px] text-amber-200 whitespace-nowrap">CHARACTER</span>
            {adventurer.unspentPoints > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white font-num text-[10px] px-1 leading-tight">
                {adventurer.unspentPoints}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('town')}
            className="pixel-btn min-h-[44px] bg-[#1E2740] px-1.5 flex items-center justify-center gap-1.5"
          >
            <PixelSprite spriteKey="coin" size={18} />
            <span className="font-pixel text-[10px] text-slate-100 whitespace-nowrap">TOWN</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('boons')}
            className="pixel-btn min-h-[44px] bg-[#1E2740] px-1.5 flex items-center justify-center gap-1.5"
          >
            <PixelSprite spriteKey="statue" size={18} />
            <span className="font-pixel text-[10px] text-slate-100 whitespace-nowrap">BOONS</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('traits')}
            className="pixel-btn min-h-[44px] bg-[#1E2740] px-1.5 flex items-center justify-center gap-1.5 relative"
          >
            <PixelSprite spriteKey="scroll" size={18} />
            <span className="font-pixel text-[10px] text-slate-100 whitespace-nowrap">TRAITS</span>
            {adventurer.traitPoints > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white font-num text-[10px] px-1 leading-tight">
                {adventurer.traitPoints}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('codex')}
            className="pixel-btn min-h-[44px] bg-[#1E2740] px-1.5 flex items-center justify-center gap-1.5"
          >
            <PixelSprite spriteKey="book" size={18} />
            <span className="font-pixel text-[10px] text-slate-100 whitespace-nowrap">CODEX</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('tavern')}
            className="pixel-btn min-h-[44px] bg-[#1E2740] px-1.5 flex items-center justify-center gap-1.5 relative"
          >
            <PixelSprite spriteKey="beer" size={18} />
            <span className="font-pixel text-[10px] text-amber-200 whitespace-nowrap">TAVERN</span>
            <span className="absolute -top-1 right-0 bg-emerald-600 text-white font-pixel text-[8px] px-1 leading-tight">
              FREE
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
};
