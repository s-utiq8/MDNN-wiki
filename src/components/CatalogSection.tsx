import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { GameItem, GameSpecies, WikiDataset } from '../types/wiki';

interface CatalogSectionProps {
  data: WikiDataset;
  searchQuery: string;
  isAuthenticated: boolean;
  onSelectItem: (item: GameItem) => void;
  onSelectCharacterById: (id: string) => void;
  onSelectDay: (day: number) => void;
  onAddItem: () => void;
  onEditItem: (item: GameItem) => void;
  onDeleteItem: (name: string) => void;
  onAddSpecies: () => void;
  onEditSpecies: (sp: GameSpecies) => void;
  onDeleteSpecies: (name: string) => void;
}

export function CatalogSection({
  data,
  searchQuery,
  isAuthenticated,
  onSelectItem,
  onSelectCharacterById,
  onSelectDay,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onAddSpecies,
  onEditSpecies,
  onDeleteSpecies,
}: CatalogSectionProps) {
  const [itemTypeFilter, setItemTypeFilter] = useState<string>('전체');
  const [gradeFilter, setGradeFilter] = useState<string>('전체');

  const charMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of data.characters) {
      map.set(c.characterId, c.name);
    }
    return map;
  }, [data.characters]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.items.filter((i) => {
      if (itemTypeFilter !== '전체' && i.type !== itemTypeFilter) return false;
      if (gradeFilter !== '전체' && i.grade !== gradeFilter) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        i.type.toLowerCase().includes(q) ||
        i.grade.toLowerCase().includes(q)
      );
    });
  }, [data.items, itemTypeFilter, gradeFilter, searchQuery]);

  const filteredSpecies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.species.filter((sp) => {
      if (!q) return true;
      return (
        sp.name.toLowerCase().includes(q) ||
        sp.item.toLowerCase().includes(q) ||
        sp.note.toLowerCase().includes(q) ||
        sp.unlockRequirements.toLowerCase().includes(q) ||
        (charMap.get(sp.relation) ?? '').toLowerCase().includes(q)
      );
    });
  }, [data.species, searchQuery, charMap]);

  const gradeTextClass = (grade: string) => {
    if (grade === '히든') return 'text-rose-800 dark:text-rose-400 font-semibold';
    if (grade === '희귀') return 'text-[#8C4A27] dark:text-[#C89B54] font-semibold';
    if (grade === '고급') return 'text-indigo-800 dark:text-indigo-300 font-medium';
    return 'text-stone-700 dark:text-stone-300';
  };

  return (
    <div className="space-y-14">
      {/* Items Archive */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-5">
          <div>
            <p className="text-xs font-mono-tabular uppercase tracking-widest text-stone-500 dark:text-stone-400">
              Item Archive · {filteredItems.length} / {data.items.length}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-stone-950 dark:text-white mt-1">
              Item Archive
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-400 mt-1.5">
              Explore consumables, persistent artifacts, currencies, stats, and their minimum unlock day across the 40-day cycle.
            </p>
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={onAddItem}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#8C4A27] hover:bg-[#733B1D] dark:bg-[#C89B54] dark:hover:bg-[#B58842] text-white dark:text-stone-950 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              아이템 추가
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1 p-1 bg-stone-200/60 dark:bg-slate-800/80 rounded-md overflow-x-auto">
            {['전체', '소비아이템', '지속아이템', '재화', '스탯'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setItemTypeFilter(t)}
                className={`px-3 py-1.5 font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  itemTypeFilter === t
                    ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-stone-200/60 dark:bg-slate-800/80 rounded-md">
            {['전체', '일반', '고급', '희귀', '히든'].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGradeFilter(g)}
                className={`px-3 py-1.5 font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  gradeFilter === g
                    ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                {g === '전체' ? '등급: 전체' : g}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto border border-stone-200 dark:border-slate-800 rounded-lg bg-white/80 dark:bg-[#151A24]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-200 dark:border-slate-800 text-stone-500 dark:text-stone-400">
                <th className="py-3 px-4 font-semibold">아이템명</th>
                <th className="py-3 px-4 font-semibold">분류</th>
                <th className="py-3 px-4 font-semibold">등급</th>
                <th className="py-3 px-4 font-semibold">최소 등장일</th>
                <th className="py-3 px-4 font-semibold">연관 캐릭터 (선호 / 비선호)</th>
                {isAuthenticated && <th className="py-3 px-4 font-semibold text-right">관리</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/80 dark:divide-slate-800">
              {filteredItems.map((it) => {
                const likers = data.characters.filter((c) => c.itemL === it.name);
                const haters = data.characters.filter((c) => c.itemH === it.name);
                return (
                  <tr
                    key={it.name}
                    className="hover:bg-stone-100/60 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono-tabular font-semibold text-stone-950 dark:text-white">
                      <button
                        type="button"
                        onClick={() => onSelectItem(it)}
                        className="hover:underline cursor-pointer"
                      >
                        {it.name}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-stone-700 dark:text-stone-300">{it.type}</td>
                    <td className={`py-3 px-4 ${gradeTextClass(it.grade)}`}>{it.grade}</td>
                    <td className="py-3 px-4 font-mono-tabular">
                      <button
                        type="button"
                        onClick={() => onSelectDay(it.minDay)}
                        className="text-[#8C4A27] dark:text-[#C89B54] hover:underline cursor-pointer"
                      >
                        Day {it.minDay}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-stone-600 dark:text-stone-300">
                      <span className="mr-3">
                        선호:{' '}
                        {likers.length > 0
                          ? likers.map((c) => c.name).join(', ')
                          : '-'}
                      </span>
                      <span>
                        비선호:{' '}
                        {haters.length > 0
                          ? haters.map((c) => c.name).join(', ')
                          : '-'}
                      </span>
                    </td>
                    {isAuthenticated && (
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onEditItem(it)}
                          className="text-stone-600 dark:text-stone-300 hover:underline mr-3 cursor-pointer"
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(it.name)}
                          className="text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                        >
                          삭제
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Species Compendium */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-5">
          <div>
            <p className="text-xs font-mono-tabular uppercase tracking-widest text-stone-500 dark:text-stone-400">
              Species Compendium · {filteredSpecies.length} / {data.species.length}
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-stone-950 dark:text-white mt-1">
              Species &amp; Traits Compendium
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 mt-1.5">
              Review each species' difficulty rating, signature item, linked character, special modifiers, and unlock requirements.
            </p>
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={onAddSpecies}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#8C4A27] hover:bg-[#733B1D] dark:bg-[#C89B54] dark:hover:bg-[#B58842] text-white dark:text-stone-950 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              종족 추가
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredSpecies.map((sp) => {
            const relName = charMap.get(sp.relation) ?? sp.relation;
            return (
              <article
                key={sp.name}
                className="border border-stone-200 dark:border-slate-800 bg-white/70 dark:bg-[#151A24] rounded-lg p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                        <span>난이도 {sp.difficulty}/5</span>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => onSelectCharacterById(sp.relation)}
                          className="hover:underline cursor-pointer"
                        >
                          연관: {relName} ({sp.relation})
                        </button>
                      </div>
                      <h3 className="font-editorial text-2xl font-semibold text-stone-950 dark:text-white mt-1">
                        {sp.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Geometric difficulty meter */}
                      <div
                        className="flex items-center gap-1"
                        aria-label={`난이도 5점 중 ${sp.difficulty}점`}
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span
                            key={n}
                            className={`w-3 h-1.5 rounded-xs ${
                              n <= sp.difficulty
                                ? 'bg-[#8C4A27] dark:bg-[#C89B54]'
                                : 'bg-stone-200 dark:bg-slate-700'
                            }`}
                          />
                        ))}
                      </div>

                      {isAuthenticated && (
                        <div className="flex items-center gap-1 ml-2">
                          <button
                            type="button"
                            onClick={() => onEditSpecies(sp)}
                            aria-label={`${sp.name} 수정`}
                            className="p-1 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSpecies(sp.name)}
                            aria-label={`${sp.name} 삭제`}
                            className="p-1 text-stone-500 hover:text-rose-700 dark:text-stone-400 dark:hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                    {sp.note}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                  <span>
                    핵심 아이템:{' '}
                    <button
                      type="button"
                      onClick={() => {
                        const found = data.items.find((i) => i.name === sp.item);
                        if (found) onSelectItem(found);
                      }}
                      className="font-mono-tabular font-medium text-[#8C4A27] dark:text-[#C89B54] hover:underline cursor-pointer"
                    >
                      {sp.item}
                    </button>
                  </span>
                  <span>
                    해금 조건: {sp.unlockRequirements || '기본 해금'}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
