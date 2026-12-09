import React, { useMemo, useState } from 'react';
import { LayoutGrid, List, Plus, Pencil, Trash2 } from 'lucide-react';
import { GameCharacter, GameSpecies, WikiDataset } from '../types/wiki';

interface CharactersSectionProps {
  data: WikiDataset;
  searchQuery: string;
  isAuthenticated: boolean;
  onSelectCharacter: (char: GameCharacter) => void;
  onSelectItemByName: (itemName: string) => void;
  onAddCharacter: () => void;
  onEditCharacter: (char: GameCharacter) => void;
  onDeleteCharacter: (characterId: string) => void;
}

export function CharactersSection({
  data,
  searchQuery,
  isAuthenticated,
  onSelectCharacter,
  onSelectItemByName,
  onAddCharacter,
  onEditCharacter,
  onDeleteCharacter,
}: CharactersSectionProps) {
  const [typeFilter, setTypeFilter] = useState<string>('전체');
  const [tendencyFilter, setTendencyFilter] = useState<string>('전체');
  const [affFilter, setAffFilter] = useState<string>('전체');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const speciesByChar = useMemo(() => {
    const map = new Map<string, GameSpecies[]>();
    for (const sp of data.species) {
      const list = map.get(sp.relation) ?? [];
      list.push(sp);
      map.set(sp.relation, list);
    }
    return map;
  }, [data.species]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.characters.filter((c) => {
      if (typeFilter !== '전체' && c.type !== typeFilter) return false;
      if (tendencyFilter !== '전체' && c.tendency !== tendencyFilter) return false;
      if (affFilter !== '전체' && c.affiliation !== affFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.characterId.toLowerCase().includes(q) ||
        c.job.toLowerCase().includes(q) ||
        c.affiliation.toLowerCase().includes(q) ||
        (c.visitCondition ?? '').toLowerCase().includes(q)
      );
    });
  }, [data.characters, typeFilter, tendencyFilter, affFilter, searchQuery]);

  const tendencyColor = (tendency: string) => {
    if (tendency === '친화') return 'text-emerald-800 dark:text-emerald-400';
    if (tendency === '적대') return 'text-rose-800 dark:text-rose-400';
    return 'text-stone-700 dark:text-stone-300';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-stone-500 dark:text-stone-400">
            Characters Registry · {filtered.length} / {data.characters.length}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-stone-950 dark:text-white mt-1">
            Characters &amp; Special Guests
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1.5">
            Browse base NPCs, conditional visitors, and hidden guests by district, tendency, preferred items, and visit conditions.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center p-1 bg-stone-200/70 dark:bg-slate-800 rounded-md">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              카드
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              표
            </button>
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={onAddCharacter}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#8C4A27] hover:bg-[#733B1D] dark:bg-[#C89B54] dark:hover:bg-[#B58842] text-white dark:text-stone-950 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              캐릭터 추가
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-1 p-1 bg-stone-200/60 dark:bg-slate-800/80 rounded-md">
          {['전체', '기본', '조건', '히든'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                typeFilter === t
                  ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {t === '전체' ? '유형: 전체' : t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-stone-200/60 dark:bg-slate-800/80 rounded-md">
          {['전체', '친화', '중립', '적대'].map((ten) => (
            <button
              key={ten}
              type="button"
              onClick={() => setTendencyFilter(ten)}
              className={`px-3 py-1.5 font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                tendencyFilter === ten
                  ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {ten === '전체' ? '성향: 전체' : ten}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-stone-600 dark:text-stone-300">
          <span>소속 구역</span>
          <select
            value={affFilter}
            onChange={(e) => setAffFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-md border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-stone-900 dark:text-stone-100 text-xs"
          >
            <option value="전체">전체 구역</option>
            {data.affiliations.map((a) => (
              <option key={a.name} value={a.name}>
                {a.name} ({a.atmosphere})
              </option>
            ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-stone-200 dark:border-slate-800 rounded-lg p-12 text-center space-y-2">
          <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
            조건에 일치하는 캐릭터가 없습니다.
          </p>
          <button
            type="button"
            onClick={() => {
              setTypeFilter('전체');
              setTendencyFilter('전체');
              setAffFilter('전체');
            }}
            className="text-xs font-medium text-[#8C4A27] dark:text-[#C89B54] underline cursor-pointer"
          >
            필터 초기화
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((char) => {
            const linkedSpecies = speciesByChar.get(char.characterId) ?? [];
            return (
              <article
                key={char.characterId}
                className="border border-stone-200 dark:border-slate-800 bg-white/70 dark:bg-[#151A24] rounded-lg p-5 flex flex-col justify-between space-y-4 hover:border-stone-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                        <span className="font-mono-tabular font-semibold text-stone-800 dark:text-stone-200">
                          {char.characterId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{char.type}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium ${tendencyColor(char.tendency)}`}>
                          {char.tendency}
                        </span>
                      </div>
                      <h2 className="font-editorial text-2xl font-semibold text-stone-950 dark:text-white mt-1">
                        <button
                          type="button"
                          onClick={() => onSelectCharacter(char)}
                          className="hover:underline text-left cursor-pointer"
                        >
                          {char.name}
                        </button>
                      </h2>
                    </div>

                    {isAuthenticated && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onEditCharacter(char)}
                          aria-label={`${char.name} 수정`}
                          className="p-1.5 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white rounded cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCharacter(char.characterId)}
                          aria-label={`${char.name} 삭제`}
                          className="p-1.5 text-stone-500 hover:text-rose-700 dark:text-stone-400 dark:hover:text-rose-400 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-stone-600 dark:text-stone-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>직업: {char.job}</span>
                    <span aria-hidden="true">·</span>
                    <span>구역: {char.affiliation}</span>
                    {char.status && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>영향 스탯: {char.status}</span>
                      </>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-stone-700 dark:text-stone-300 border-t border-stone-200/80 dark:border-slate-800 pt-3">
                    {char.visitCondition || '기본 상주 NPC (별도 방문 조건 없음)'}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span>
                      선호:{' '}
                      {char.itemL ? (
                        <button
                          type="button"
                          onClick={() => onSelectItemByName(char.itemL!)}
                          className="font-mono-tabular font-medium text-[#8C4A27] dark:text-[#C89B54] hover:underline cursor-pointer"
                        >
                          {char.itemL}
                        </button>
                      ) : (
                        <span className="text-stone-400">-</span>
                      )}
                    </span>
                    <span>
                      비선호:{' '}
                      {char.itemH ? (
                        <button
                          type="button"
                          onClick={() => onSelectItemByName(char.itemH!)}
                          className="font-mono-tabular font-medium text-stone-700 dark:text-stone-300 hover:underline cursor-pointer"
                        >
                          {char.itemH}
                        </button>
                      ) : (
                        <span className="text-stone-400">-</span>
                      )}
                    </span>
                  </div>

                  {linkedSpecies.length > 0 && (
                    <span className="text-stone-500 dark:text-stone-400">
                      연관 종족: {linkedSpecies.map((s) => s.name).join(', ')}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto border border-stone-200 dark:border-slate-800 rounded-lg bg-white/80 dark:bg-[#151A24]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-200 dark:border-slate-800 text-stone-500 dark:text-stone-400">
                <th className="py-3 px-4 font-semibold">ID</th>
                <th className="py-3 px-4 font-semibold">이름</th>
                <th className="py-3 px-4 font-semibold">직업</th>
                <th className="py-3 px-4 font-semibold">유형 · 성향</th>
                <th className="py-3 px-4 font-semibold">소속</th>
                <th className="py-3 px-4 font-semibold">스탯</th>
                <th className="py-3 px-4 font-semibold">선호 / 비선호</th>
                <th className="py-3 px-4 font-semibold">방문 조건</th>
                {isAuthenticated && <th className="py-3 px-4 font-semibold text-right">관리</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/80 dark:divide-slate-800">
              {filtered.map((char) => (
                <tr
                  key={char.characterId}
                  className="hover:bg-stone-100/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-2.5 px-4 font-mono-tabular font-semibold text-stone-800 dark:text-stone-200">
                    {char.characterId}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-stone-950 dark:text-white">
                    <button
                      type="button"
                      onClick={() => onSelectCharacter(char)}
                      className="hover:underline cursor-pointer"
                    >
                      {char.name}
                    </button>
                  </td>
                  <td className="py-2.5 px-4 text-stone-600 dark:text-stone-400">{char.job}</td>
                  <td className="py-2.5 px-4">
                    <span className="text-stone-700 dark:text-stone-300">{char.type}</span>
                    <span className="mx-1.5 text-stone-400">·</span>
                    <span className={tendencyColor(char.tendency)}>{char.tendency}</span>
                  </td>
                  <td className="py-2.5 px-4 text-stone-700 dark:text-stone-300">{char.affiliation}</td>
                  <td className="py-2.5 px-4 text-stone-600 dark:text-stone-400">{char.status || '-'}</td>
                  <td className="py-2.5 px-4 font-mono-tabular">
                    {char.itemL ? (
                      <button
                        type="button"
                        onClick={() => onSelectItemByName(char.itemL!)}
                        className="text-[#8C4A27] dark:text-[#C89B54] hover:underline cursor-pointer"
                      >
                        {char.itemL}
                      </button>
                    ) : (
                      '-'
                    )}
                    <span className="mx-1.5 text-stone-400">/</span>
                    {char.itemH ? (
                      <button
                        type="button"
                        onClick={() => onSelectItemByName(char.itemH!)}
                        className="text-stone-700 dark:text-stone-300 hover:underline cursor-pointer"
                      >
                        {char.itemH}
                      </button>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-stone-600 dark:text-stone-300 max-w-xs">
                    {char.visitCondition || '-'}
                  </td>
                  {isAuthenticated && (
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onEditCharacter(char)}
                        className="text-stone-600 dark:text-stone-300 hover:underline mr-3 cursor-pointer"
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCharacter(char.characterId)}
                        className="text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        삭제
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
