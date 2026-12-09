import React, { useMemo, useState } from 'react';
import { Pencil } from 'lucide-react';
import { CalendarDay, GameCharacter, GameItem, WikiDataset } from '../types/wiki';

interface CalendarSectionProps {
  data: WikiDataset;
  selectedDay: number;
  onSelectDay: (day: number) => void;
  searchQuery: string;
  isAuthenticated: boolean;
  onEditDay: (day: CalendarDay) => void;
  onSelectItem: (item: GameItem) => void;
  onSelectCharacter: (char: GameCharacter) => void;
}

const RISK_LEVELS = ['전체', '안심', '낮음', '조심', '경계', '심각', '급박'];

export function CalendarSection({
  data,
  selectedDay,
  onSelectDay,
  searchQuery,
  isAuthenticated,
  onEditDay,
  onSelectItem,
  onSelectCharacter,
}: CalendarSectionProps) {
  const [dayTypeFilter, setDayTypeFilter] = useState<'전체' | '특수' | '일반'>('전체');
  const [riskFilter, setRiskFilter] = useState<string>('전체');

  const filteredDays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.calendar.filter((d) => {
      if (dayTypeFilter !== '전체' && d.dayType !== dayTypeFilter) return false;
      if (riskFilter !== '전체' && d.riskLevel !== riskFilter) return false;
      if (!q) return true;
      return (
        String(d.day).includes(q) ||
        d.riskLevel.toLowerCase().includes(q) ||
        (d.event ?? '').toLowerCase().includes(q)
      );
    });
  }, [data.calendar, dayTypeFilter, riskFilter, searchQuery]);

  const activeDay =
    data.calendar.find((d) => d.day === selectedDay) ?? data.calendar[0];

  const unlockedItemsOnDay = useMemo(() => {
    if (!activeDay) return [];
    return data.items.filter((i) => i.minDay === activeDay.day);
  }, [data.items, activeDay]);

  const mentionedCharactersOnDay = useMemo(() => {
    if (!activeDay) return [];
    const dayToken = `${activeDay.day}일차`;
    return data.characters.filter((c) => {
      const cond = c.visitCondition ?? '';
      const eventStr = activeDay.event ?? '';
      return (
        cond.includes(dayToken) ||
        eventStr.toLowerCase().includes(c.name.toLowerCase())
      );
    });
  }, [data.characters, activeDay]);

  const riskTextColor = (
    risk: string,
    variant: 'inspector' | 'early' | 'late' | 'green' = 'inspector'
  ) => {
    if (variant === 'green') {
      switch (risk) {
        case '안심':
          return 'text-emerald-200';
        case '낮음':
          return 'text-sky-200';
        case '조심':
          return 'text-amber-200';
        case '경계':
          return 'text-orange-200';
        case '심각':
          return 'text-rose-200';
        case '급박':
          return 'text-red-200 font-bold';
        default:
          return 'text-emerald-100';
      }
    }
    if (variant === 'late') {
      switch (risk) {
        case '안심':
          return 'text-emerald-300 dark:text-emerald-900';
        case '낮음':
          return 'text-sky-300 dark:text-sky-900';
        case '조심':
          return 'text-amber-200 dark:text-amber-950';
        case '경계':
          return 'text-orange-300 dark:text-orange-950';
        case '심각':
          return 'text-rose-300 dark:text-rose-950';
        case '급박':
          return 'text-red-300 dark:text-red-950 font-bold';
        default:
          return 'text-neutral-200 dark:text-neutral-900';
      }
    }
    switch (risk) {
      case '안심':
        return 'text-emerald-800 dark:text-emerald-300';
      case '낮음':
        return 'text-sky-800 dark:text-sky-300';
      case '조심':
        return 'text-amber-900 dark:text-amber-200';
      case '경계':
        return 'text-orange-900 dark:text-orange-300';
      case '심각':
        return 'text-rose-900 dark:text-rose-300';
      case '급박':
        return 'text-red-950 dark:text-red-300 font-bold';
      default:
        return 'text-neutral-800 dark:text-neutral-200';
    }
  };

  const getDayBoxTheme = (dayNum: number) => {
    if (dayNum === 28) {
      return {
        box: 'bg-[#14532D] border-[#0D3B1F] hover:border-[#1E6B3C] dark:bg-[#14532D] dark:border-[#1E6B3C] dark:hover:border-[#2C8A50]',
        primaryText: 'text-emerald-50 dark:text-emerald-50',
        secondaryText: 'text-emerald-200 dark:text-emerald-200',
        riskVariant: 'green' as const,
      };
    }
    // 8-day step progression in Day mode (very light -> pitch black at Day 40)
    // Inverted in Night mode (deep dark -> pure white at Day 40)
    if (dayNum <= 8) {
      return {
        box: 'bg-[#F5F5F5] border-[#E0E0E0] hover:border-[#BDBDBD] dark:bg-[#14171F] dark:border-[#242936] dark:hover:border-[#3B4254]',
        primaryText: 'text-neutral-900 dark:text-neutral-100',
        secondaryText: 'text-neutral-500 dark:text-neutral-400',
        riskVariant: 'early' as const,
      };
    }
    if (dayNum <= 16) {
      return {
        box: 'bg-[#DCDCDC] border-[#C4C4C4] hover:border-[#9E9E9E] dark:bg-[#232732] dark:border-[#343A4A] dark:hover:border-[#4C546A]',
        primaryText: 'text-neutral-900 dark:text-neutral-100',
        secondaryText: 'text-neutral-600 dark:text-neutral-300',
        riskVariant: 'early' as const,
      };
    }
    if (dayNum <= 24) {
      return {
        box: 'bg-[#B5B5B5] border-[#999999] hover:border-[#737373] dark:bg-[#3A3F4B] dark:border-[#4D5463] dark:hover:border-[#687185]',
        primaryText: 'text-neutral-950 dark:text-white',
        secondaryText: 'text-neutral-700 dark:text-neutral-200',
        riskVariant: 'early' as const,
      };
    }
    if (dayNum <= 32) {
      return {
        box: 'bg-[#595959] border-[#454545] hover:border-[#2E2E2E] dark:bg-[#A6A6A6] dark:border-[#BFBFBF] dark:hover:border-[#D4D4D4]',
        primaryText: 'text-neutral-50 dark:text-neutral-950',
        secondaryText: 'text-neutral-200 dark:text-neutral-800',
        riskVariant: 'late' as const,
      };
    }
    if (dayNum <= 36) {
      return {
        box: 'bg-[#3B3B3B] border-[#292929] hover:border-[#141414] dark:bg-[#C7C7C7] dark:border-[#D9D9D9] dark:hover:border-[#EBEBEB]',
        primaryText: 'text-neutral-50 dark:text-neutral-950',
        secondaryText: 'text-neutral-300 dark:text-neutral-700',
        riskVariant: 'late' as const,
      };
    }
    if (dayNum <= 39) {
      return {
        box: 'bg-[#212121] border-[#141414] hover:border-black dark:bg-[#E4E4E4] dark:border-[#F2F2F2] dark:hover:border-white',
        primaryText: 'text-white dark:text-neutral-950',
        secondaryText: 'text-neutral-300 dark:text-neutral-700',
        riskVariant: 'late' as const,
      };
    }
    // Day 40: completely black in Day mode, completely white in Night mode
    return {
      box: 'bg-[#050505] border-black hover:border-neutral-700 dark:bg-[#FFFFFF] dark:border-[#FFFFFF] dark:hover:border-neutral-300',
      primaryText: 'text-white dark:text-neutral-950',
      secondaryText: 'text-neutral-300 dark:text-neutral-600',
      riskVariant: 'late' as const,
    };
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-stone-500 dark:text-stone-400">
            40-Day Almanac · 4일 주기 특수 이벤트
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-stone-950 dark:text-white mt-1">
            40-Day Calendar
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1.5">
            Inspect risk levels, day types, major events, and unlocked items by day from Day 1 through Day 40.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-1 p-1 bg-stone-200/60 dark:bg-slate-800/80 rounded-md">
          {(['전체', '특수', '일반'] as const).map((dt) => (
            <button
              key={dt}
              type="button"
              onClick={() => setDayTypeFilter(dt)}
              className={`px-3 py-1.5 font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                dayTypeFilter === dt
                  ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {dt === '전체' ? '전체 일차' : `${dt} 일차`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-stone-200/60 dark:bg-slate-800/80 rounded-md overflow-x-auto">
          {RISK_LEVELS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRiskFilter(r)}
              className={`px-3 py-1.5 font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                riskFilter === r
                  ? 'bg-white dark:bg-slate-900 text-stone-950 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              {r === '전체' ? '위험도: 전체' : r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* 4-column cycle grid */}
        <div className="lg:col-span-8">
          {filteredDays.length === 0 ? (
            <div className="border border-stone-200 dark:border-slate-800 rounded-lg p-10 text-center text-sm text-stone-600 dark:text-stone-400">
              조건에 맞는 일차가 없습니다.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {filteredDays.map((d) => {
                const isSelected = activeDay?.day === d.day;
                const theme = getDayBoxTheme(d.day);
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => onSelectDay(d.day)}
                    className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer flex flex-col justify-between min-h-[104px] ${
                      theme.box
                    } ${
                      isSelected
                        ? 'ring-2 ring-[#8C4A27] dark:ring-[#C89B54] ring-offset-2 ring-offset-[#FAF7F0] dark:ring-offset-[#0D1017]'
                        : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className={`font-mono-tabular text-xs font-semibold ${theme.primaryText}`}>
                        Day {d.day}
                      </span>
                      <span className={`text-[11px] font-medium ${riskTextColor(d.riskLevel, theme.riskVariant)}`}>
                        {d.riskLevel}
                      </span>
                    </div>

                    <div className="mt-2">
                      <div className={`text-[11px] ${theme.secondaryText}`}>
                        {d.dayType}
                      </div>
                      <div className={`text-xs font-medium mt-0.5 line-clamp-2 ${theme.primaryText}`}>
                        {d.event && d.event.trim() !== '' ? d.event : '특이사항 없음'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Detail Inspector */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 border border-stone-200 dark:border-slate-800 bg-white/85 dark:bg-[#151A24] rounded-lg p-6 space-y-5">
          {activeDay && (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-4">
                <div>
                  <div className="text-xs font-mono-tabular uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Day {String(activeDay.day).padStart(2, '0')} · {activeDay.dayType}
                  </div>
                  <h2 className="font-editorial text-2xl font-semibold text-stone-950 dark:text-white mt-1">
                    {activeDay.event && activeDay.event.trim() !== ''
                      ? activeDay.event
                      : `${activeDay.day}일차 일상`}
                  </h2>
                </div>

                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={() => onEditDay(activeDay)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-stone-300 dark:border-slate-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 rounded cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Pencil className="w-3 h-3" />
                    수정
                  </button>
                )}
              </div>

              <dl className="divide-y divide-stone-200 dark:divide-slate-800 text-xs">
                <div className="py-2.5 flex justify-between">
                  <dt className="text-stone-500 dark:text-stone-400">일차 구분</dt>
                  <dd className="font-medium text-stone-900 dark:text-stone-100">
                    {activeDay.dayType}
                    {activeDay.day % 4 === 0 ? ' (4일 주기)' : ''}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-stone-500 dark:text-stone-400">위험도</dt>
                  <dd className={`font-medium ${riskTextColor(activeDay.riskLevel, 'inspector')}`}>
                    {activeDay.riskLevel}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2 pt-1">
                <h3 className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  이 일차부터 해금되는 아이템 ({unlockedItemsOnDay.length})
                </h3>
                {unlockedItemsOnDay.length === 0 ? (
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    해당 일차에 새로 해금되는 아이템이 없습니다.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {unlockedItemsOnDay.map((it) => (
                      <button
                        key={it.name}
                        type="button"
                        onClick={() => onSelectItem(it)}
                        className="w-full flex items-center justify-between px-3 py-2 text-xs border border-stone-200 dark:border-slate-800 rounded hover:bg-stone-100/70 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                      >
                        <span className="font-mono-tabular font-medium text-[#8C4A27] dark:text-[#C89B54]">
                          {it.name}
                        </span>
                        <span className="text-stone-500 dark:text-stone-400">
                          {it.type} · {it.grade}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-1">
                <h3 className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  연관 캐릭터 ({mentionedCharactersOnDay.length})
                </h3>
                {mentionedCharactersOnDay.length === 0 ? (
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    직접 연관된 방문 조건이나 이벤트 캐릭터가 없습니다.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {mentionedCharactersOnDay.map((c) => (
                      <button
                        key={c.characterId}
                        type="button"
                        onClick={() => onSelectCharacter(c)}
                        className="w-full flex items-center justify-between px-3 py-2 text-xs border border-stone-200 dark:border-slate-800 rounded hover:bg-stone-100/70 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                      >
                        <span className="font-medium text-stone-900 dark:text-stone-100">
                          {c.name} ({c.characterId})
                        </span>
                        <span className="text-stone-500 dark:text-stone-400">
                          {c.tendency}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
