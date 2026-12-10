import React, { useMemo, useState } from 'react';
import { RARITY_BORDER, RARITY_COLOR } from '../data/items';
import { computeDerivedStats, computeRingDamagePreview, getEquippedItems } from '../engine/stats';
import { AdventurerProfile, BaseStats, CostumeId, GearItem, GearSlot, Rarity } from '../types/game';
import { PixelSprite } from './PixelSprite';

interface CharacterModalProps {
  adventurer: AdventurerProfile;
  stash: GearItem[];
  onClose: () => void;
  onAllocateStat: (stat: keyof BaseStats, amount: number) => void;
  onResetStats: () => void;
  onEquipGear: (slot: GearSlot, gearId: string | null) => void;
  onToggleLockGear: (gearId: string) => void;
  onSelectCostume: (costume: CostumeId) => void;
}

const COSTUME_LABELS: Record<CostumeId, { name: string; desc: string }> = {
  default: { name: 'Explorer Cloak', desc: 'Klassisk gyllene huva och ryggsäck.' },
  tavern: { name: 'Tavern Brewmaster', desc: 'Skummande ölhatt och bärnstensrock.' },
  shadow: { name: 'Abyssal Shadow', desc: 'Mörkviolett mantel för skuggjägare.' },
  paladin: { name: 'Sun Paladin', desc: 'Kunglig blå rustning med guldkrona.' },
};

export const CharacterModal: React.FC<CharacterModalProps> = ({
  adventurer,
  stash,
  onClose,
  onAllocateStat,
  onResetStats,
  onEquipGear,
  onToggleLockGear,
  onSelectCostume,
}) => {
  const [topTab, setTopTab] = useState<'character' | 'wardrobe'>('character');
  const [mult, setMult] = useState<1 | 5 | 10>(1);
  const [pickerSlot, setPickerSlot] = useState<GearSlot | null>(null);
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'All'>('All');
  const [onlyLocked, setOnlyLocked] = useState(false);
  const [onlyInfused, setOnlyInfused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const stats = computeDerivedStats(adventurer, stash);
  const equipped = getEquippedItems(adventurer, stash);
  const expPct = Math.min(100, Math.round((adventurer.exp / Math.max(1, adventurer.expToNext)) * 100));
  const resetCost = Math.max(200, adventurer.level * 120);

  const pickerItems = useMemo(() => {
    if (!pickerSlot) return [];
    return stash.filter((item) => {
      if (item.slot !== pickerSlot) return false;
      if (rarityFilter !== 'All' && item.rarity !== rarityFilter) return false;
      if (onlyLocked && !item.locked) return false;
      if (onlyInfused && item.infused <= 0) return false;
      if (searchQuery.trim() && !item.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [pickerSlot, stash, rarityFilter, onlyLocked, onlyInfused, searchQuery]);

  const cycleMult = () => {
    setMult((prev) => (prev === 1 ? 5 : prev === 5 ? 10 : 1));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 safe-pt safe-pb">
      <div className="pixel-modal-frame w-full max-w-md max-h-[88dvh] flex flex-col overflow-hidden relative">
        {/* Top Tabs Header matching IMG_0629 */}
        <div className="bg-[#121829] border-b-2 border-[#3C4B70] flex items-center justify-between gap-1 px-2 py-1.5 shrink-0">
          <div className="grid grid-cols-2 gap-1 flex-1">
            <button
              type="button"
              onClick={() => setTopTab('character')}
              className={`min-h-[42px] font-pixel text-xs border-2 flex items-center justify-center gap-1.5 ${
                topTab === 'character'
                  ? 'bg-[#283556] border-amber-300 text-amber-300'
                  : 'bg-[#18223A] border-[#324062] text-slate-400'
              }`}
            >
              <PixelSprite spriteKey="hero" costume={adventurer.costume} size={20} />
              <span>CHARACTER</span>
            </button>
            <button
              type="button"
              onClick={() => setTopTab('wardrobe')}
              className={`min-h-[42px] font-pixel text-xs border-2 flex items-center justify-center gap-1.5 ${
                topTab === 'wardrobe'
                  ? 'bg-[#283556] border-amber-300 text-amber-300'
                  : 'bg-[#18223A] border-[#324062] text-slate-400'
              }`}
            >
              <span>Wardrobe</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn min-h-[42px] min-w-[42px] bg-[#B91C1C] border-white text-white font-pixel text-sm flex items-center justify-center"
            aria-label="Stäng"
          >
            X
          </button>
        </div>

        {/* Wardrobe Tab */}
        {topTab === 'wardrobe' ? (
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 pixel-scroll">
            <p className="text-xs text-slate-300">
              Välj utseende för din äventyrare. Fler kostymer låses upp gratis för guld i <span className="text-amber-300">Tavern → Magic Salon</span>!
            </p>
            {(Object.keys(COSTUME_LABELS) as CostumeId[]).map((cid) => {
              const owned = adventurer.ownedCostumes.includes(cid);
              const active = adventurer.costume === cid;
              return (
                <div
                  key={cid}
                  className={`pixel-card p-3 flex items-center justify-between gap-3 ${
                    active ? 'border-emerald-400' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-14 bg-[#0F1627] border border-[#324062] flex items-center justify-center shrink-0">
                      <PixelSprite spriteKey="hero" costume={cid} size={46} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-pixel text-xs text-white truncate">{COSTUME_LABELS[cid].name}</p>
                      <p className="text-[11px] text-slate-300 mt-0.5">{COSTUME_LABELS[cid].desc}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!owned}
                    onClick={() => onSelectCostume(cid)}
                    className={`pixel-btn min-h-[42px] px-3 font-pixel text-xs shrink-0 ${
                      active
                        ? 'bg-emerald-700 border-emerald-300 text-white'
                        : owned
                          ? 'bg-[#283556] text-amber-200'
                          : 'bg-slate-800 opacity-40 text-slate-400'
                    }`}
                  >
                    {active ? 'PÅ' : owned ? 'Välj' : 'Låst'}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-3 space-y-3 pixel-scroll">
            {/* Top Profile matching IMG_0629 */}
            <div className="flex items-center gap-3 bg-[#101628] border-2 border-[#324062] p-2.5">
              <div className="w-16 h-16 bg-[#0A0E1A] border border-[#475577] flex items-center justify-center shrink-0">
                <PixelSprite spriteKey="hero" costume={adventurer.costume} size={52} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-sm text-white truncate">
                    {adventurer.name} <span className="text-amber-300">LV.{adventurer.level}</span>
                  </span>
                  <span className="font-num text-xs font-bold text-amber-300">
                    Pts: {adventurer.unspentPoints}
                  </span>
                </div>
                <div className="space-y-1 mt-1.5 text-[11px] font-num">
                  <div className="flex items-center gap-2">
                    <span className="w-7 text-rose-400 font-bold">HP</span>
                    <div className="flex-1 h-2.5 bg-[#080C17] border border-[#2C3858]">
                      <div className="h-full bg-rose-500 w-full" />
                    </div>
                    <span className="w-16 text-right text-slate-200">{stats.maxHp}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-7 text-sky-400 font-bold">MP</span>
                    <div className="flex-1 h-2.5 bg-[#080C17] border border-[#2C3858]">
                      <div className="h-full bg-sky-500 w-full" />
                    </div>
                    <span className="w-16 text-right text-slate-200">{stats.maxMp}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-7 text-amber-300 font-bold">EXP</span>
                    <div className="flex-1 h-2.5 bg-[#080C17] border border-[#2C3858]">
                      <div className="h-full bg-amber-300" style={{ width: `${expPct}%` }} />
                    </div>
                    <span className="w-16 text-right text-slate-300">{expPct}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Allocation & Derived Combat Stats matching IMG_0629 */}
            <section className="pixel-card p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-pixel text-xs text-white">Stats</h3>
                  <button
                    type="button"
                    onClick={cycleMult}
                    className="pixel-btn min-h-[34px] px-2.5 bg-[#283556] font-num text-xs font-bold text-amber-300"
                  >
                    *{mult}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={onResetStats}
                  disabled={adventurer.gold < resetCost}
                  className="pixel-btn min-h-[34px] px-2.5 bg-rose-900/70 disabled:opacity-40 text-[11px] font-num text-rose-200 whitespace-nowrap"
                >
                  Reset {resetCost}G
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  {([
                    { key: 'str', label: 'STR', val: stats.str, color: 'text-rose-400', bar: 'bg-rose-500' },
                    { key: 'dex', label: 'DEX', val: stats.dex, color: 'text-emerald-400', bar: 'bg-emerald-500' },
                    { key: 'int', label: 'INT', val: stats.int, color: 'text-sky-400', bar: 'bg-sky-500' },
                    { key: 'hp', label: 'HP', val: stats.maxHp, color: 'text-amber-300', bar: 'bg-amber-400' },
                    { key: 'mp', label: 'MP', val: stats.maxMp, color: 'text-cyan-300', bar: 'bg-cyan-400' },
                  ] as const).map((row) => (
                    <div key={row.key} className="flex items-center justify-between gap-1.5 bg-[#101628] px-2 py-1 border border-[#2A3554]">
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between text-[10px]">
                          <span className={`font-pixel ${row.color}`}>{row.label}</span>
                          <span className="font-num text-white font-bold">{row.val}</span>
                        </div>
                        <div className="h-1 bg-[#080C17] mt-0.5">
                          <div className={`h-full ${row.bar}`} style={{ width: `${Math.min(100, Math.max(18, row.val / 3))}%` }} />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAllocateStat(row.key, mult)}
                        disabled={adventurer.unspentPoints <= 0}
                        className="min-h-[30px] min-w-[30px] bg-emerald-700 disabled:bg-slate-700 disabled:opacity-40 text-white font-pixel text-xs flex items-center justify-center shrink-0"
                        aria-label={`Öka ${row.label}`}
                      >
                        +
                      </button>
                    </div>
                  ))}
                </div>

                <div className="bg-[#101628] border border-[#2A3554] p-2 space-y-1 text-xs font-num">
                  <div className="flex justify-between">
                    <span className="text-slate-400">ATK</span>
                    <span className="text-white font-bold">{stats.atk}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">MATK</span>
                    <span className="text-sky-300 font-bold">{stats.matk}x</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">DEF</span>
                    <span className="text-emerald-300">{stats.def}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">MDEF</span>
                    <span className="text-indigo-300">{stats.mdef}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">HIT / EVA</span>
                    <span className="text-slate-200">{stats.hit} / {stats.eva}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">CRIT</span>
                    <span className="text-amber-300">{stats.crit}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">SPD</span>
                    <span className="text-white">{stats.spd}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Equipped Gear Cards */}
            <section className="pixel-card p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-pixel text-xs text-white">Gear (Tryck för att byta)</h3>
                <span className="text-[10px] text-amber-300">Lås skyddar vid död</span>
              </div>

              {([
                { slot: 'weapon' as const, label: 'Weapon', item: equipped.weapon },
                { slot: 'armor' as const, label: 'Armor', item: equipped.armor },
                { slot: 'ring' as const, label: 'Ring', item: equipped.ring },
              ]).map(({ slot, label, item }) => (
                <div
                  key={slot}
                  className="flex items-stretch gap-1.5 bg-[#11182B] border-2 p-2"
                  style={{ borderColor: item ? RARITY_BORDER[item.rarity] : '#324062' }}
                >
                  <button
                    type="button"
                    onClick={() => setPickerSlot(slot)}
                    className="flex-1 flex items-center gap-2.5 text-left min-w-0 min-h-[44px]"
                  >
                    <div className="w-11 h-11 bg-[#1B243B] border border-[#3C4B70] flex items-center justify-center shrink-0">
                      {item ? <PixelSprite spriteKey={item.spriteKey} size={32} /> : <span className="text-slate-500 text-xs">+</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-num text-[10px] text-slate-400">
                          {item ? `[T${item.tier}]` : `[${label}]`}
                        </span>
                        <span
                          className="font-pixel text-xs truncate"
                          style={{ color: item ? RARITY_COLOR[item.rarity] : '#94A3B8' }}
                        >
                          {item ? item.name : `Välj ${label}`}
                        </span>
                        {item && item.infused > 0 && (
                          <span className="font-num text-[10px] text-fuchsia-300">+{item.infused}</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-300 line-clamp-2 mt-0.5">
                        {item ? item.effect.description : 'Ingen utrustning vald i denna plats.'}
                      </p>
                    </div>
                  </button>
                  {item && (
                    <button
                      type="button"
                      onClick={() => onToggleLockGear(item.id)}
                      className={`min-w-[44px] min-h-[44px] px-2 border text-xs font-pixel flex flex-col items-center justify-center shrink-0 ${
                        item.locked
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-[#18223A] border-[#3C4B70] text-slate-400'
                      }`}
                      aria-label={item.locked ? 'Lås upp föremål' : 'Lås föremål'}
                    >
                      <span>{item.locked ? '🔒' : '🔓'}</span>
                      <span className="text-[9px]">{item.locked ? 'SAFE' : 'RISK'}</span>
                    </button>
                  )}
                </div>
              ))}
            </section>

            {/* Sp. Potion Section matching IMG_0630 */}
            <section className="pixel-card p-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 bg-[#101628] border border-[#324062] flex items-center justify-center shrink-0">
                  <PixelSprite spriteKey="pot_tp" size={28} />
                </div>
                <div>
                  <p className="font-pixel text-xs text-white">Teleport Potion</p>
                  <p className="text-[10px] text-slate-300">Teleportera bort från fara &amp; återställ 50% HP.</p>
                </div>
              </div>
              <span className="font-num text-xs font-bold text-amber-300 shrink-0">20/20</span>
            </section>
          </div>
        )}

        {/* Sub-Modal: Select Gear Picker */}
        {pickerSlot && (
          <div className="absolute inset-0 z-10 bg-[#111728] flex flex-col">
            <div className="px-3 py-2.5 bg-[#1B253E] border-b-2 border-[#3C4B70] flex items-center justify-between gap-2 shrink-0">
              <h3 className="font-pixel text-sm text-amber-200 capitalize">Select {pickerSlot}</h3>
              <button
                type="button"
                onClick={() => setPickerSlot(null)}
                className="pixel-btn min-h-[44px] min-w-[44px] bg-[#B91C1C] border-white text-white font-pixel text-sm flex items-center justify-center"
              >
                X
              </button>
            </div>

            <div className="p-2.5 border-b border-[#2A3554] space-y-2 shrink-0 bg-[#131B2E]">
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setOnlyInfused((v) => !v)}
                  className={`min-h-[38px] text-[11px] font-pixel border ${
                    onlyInfused
                      ? 'bg-fuchsia-900/50 border-fuchsia-400 text-fuchsia-200'
                      : 'bg-[#1C2640] border-[#3C4B70] text-slate-300'
                  }`}
                >
                  Infused
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyLocked((v) => !v)}
                  className={`min-h-[38px] text-[11px] font-pixel border ${
                    onlyLocked
                      ? 'bg-amber-900/50 border-amber-400 text-amber-200'
                      : 'bg-[#1C2640] border-[#3C4B70] text-slate-300'
                  }`}
                >
                  Locked
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOnlyInfused(false);
                    setOnlyLocked(false);
                    setRarityFilter('All');
                    setSearchQuery('');
                  }}
                  className="min-h-[38px] text-[11px] font-pixel bg-[#1C2640] border border-[#3C4B70] text-slate-300"
                >
                  Reset
                </button>
              </div>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Sök föremål..."
                className="w-full bg-[#0B1020] border border-[#3C4B70] px-2.5 py-2 text-xs text-white"
              />
              <div className="grid grid-cols-4 gap-1">
                {(['All', 'Epic', 'Legend', 'Unique'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRarityFilter(r)}
                    className={`min-h-[36px] text-[11px] font-pixel border ${
                      rarityFilter === r
                        ? 'bg-sky-800/60 border-sky-300 text-white'
                        : 'bg-[#18223A] border-[#324062] text-slate-400'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2 pixel-scroll">
              <button
                type="button"
                onClick={() => {
                  onEquipGear(pickerSlot, null);
                  setPickerSlot(null);
                }}
                className="w-full min-h-[44px] bg-[#161F36] border border-[#324062] text-xs text-slate-300 font-pixel"
              >
                (Empty Slot — Unequip)
              </button>

              {pickerItems.map((item) => {
                const isCurrent = adventurer.equippedIds[pickerSlot] === item.id;
                const previewStats = computeDerivedStats(adventurer, stash, [], { [pickerSlot]: item });
                const ringPreviewDmg =
                  item.slot === 'ring' ? computeRingDamagePreview(item, previewStats) : null;

                return (
                  <div
                    key={item.id}
                    className={`bg-[#1B243B] border-2 p-2.5 flex items-start gap-2.5 ${
                      isCurrent ? 'ring-2 ring-emerald-400' : ''
                    }`}
                    style={{ borderColor: RARITY_BORDER[item.rarity] }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onEquipGear(pickerSlot, item.id);
                        setPickerSlot(null);
                      }}
                      className="flex-1 flex items-start gap-2.5 text-left min-w-0"
                    >
                      <div className="w-12 h-12 bg-[#0F1627] border border-[#324062] flex items-center justify-center shrink-0 mt-0.5">
                        <PixelSprite spriteKey={item.spriteKey} size={36} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-num text-[11px] text-slate-400">[T{item.tier}]</span>
                          {isCurrent && <span className="font-pixel text-[10px] text-emerald-400">[Current]</span>}
                          <span className="font-pixel text-xs" style={{ color: RARITY_COLOR[item.rarity] }}>
                            {item.name}
                          </span>
                          {item.infused > 0 && (
                            <span className="font-num text-[10px] text-fuchsia-300">+{item.infused}</span>
                          )}
                        </div>
                        <div className="text-[11px] font-num text-slate-300 mt-0.5">
                          {item.weaponType ? `[${item.weaponType}] ` : ''}
                          {item.atkPct ? `ATK+${item.atkPct}% ` : ''}
                          {item.def ? `DEF+${item.def} ` : ''}
                          {item.mdef ? `MDEF+${item.mdef} ` : ''}
                          {item.str ? `STR+${item.str} ` : ''}
                          {item.dex ? `DEX+${item.dex} ` : ''}
                          {item.int ? `INT+${item.int} ` : ''}
                          {item.hp ? `HP+${item.hp} ` : ''}
                        </div>
                        <p className="text-[11px] text-slate-200 mt-1 leading-snug">
                          <span className="text-amber-300">[{item.effect.tag}]</span> {item.effect.description}
                        </p>
                        <p className="text-[10px] font-num text-emerald-300 mt-1">
                          ↳ Equip preview: ATK {previewStats.atk} · HP {previewStats.maxHp}
                          {ringPreviewDmg ? ` · Ring ~${ringPreviewDmg} dmg · Success ${previewStats.spellSuccessPct}%` : ''}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleLockGear(item.id)}
                      className={`min-w-[40px] min-h-[44px] border text-xs flex items-center justify-center shrink-0 ${
                        item.locked
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-[#0F1627] border-[#324062] text-slate-400'
                      }`}
                      aria-label="Växla skyddslås"
                    >
                      {item.locked ? '🔒' : '🔓'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
