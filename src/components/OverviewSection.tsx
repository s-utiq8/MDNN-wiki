import React, { useState } from 'react';
import { ArrowRight, Compass, Calendar, Sparkles, Database } from 'lucide-react';
import { Affiliation, GameCharacter, WikiDataset, WikiSection } from '../types/wiki';

interface OverviewSectionProps {
  data: WikiDataset;
  onNavigate: (section: WikiSection) => void;
  onSelectCharacter: (char: GameCharacter) => void;
  onSelectDay: (day: number) => void;
  onOpenImport: () => void;
  isAuthenticated: boolean;
}

const DISTRICT_POSITIONS: Record<string, { x: number; y: number; ko: string }> = {
  north: { x: 160, y: 46, ko: '북부 (North)' },
  east: { x: 274, y: 160, ko: '동부 (East)' },
  south: { x: 160, y: 274, ko: '남부 (South)' },
  west: { x: 46, y: 160, ko: '서부 (West)' },
  center: { x: 160, y: 160, ko: '중앙 (Center)' },
  outside: { x: 274, y: 46, ko: '외부 (Outside)' },
};

export function OverviewSection({
  data,
  onNavigate,
  onSelectCharacter,
  onSelectDay,
  onOpenImport,
  isAuthenticated,
}: OverviewSectionProps) {
  const [selectedDistrict, setSelectedDistrict] = useState<string>('center');

  const specialDays = data.calendar.filter((d) => d.dayType === '특수');
  const activeDistrict: Affiliation | undefined = data.affiliations.find(
    (a) => a.name === selectedDistrict
  );
  const districtResidents = data.characters.filter(
    (c) => c.affiliation === selectedDistrict
  );

  const daySlots = data.timetable.filter((t) => t.time !== '어스름' && t.time !== '밤');
  const nightSlots = data.timetable.filter((t) => t.time === '어스름' || t.time === '밤');

  return (
    <div className="space-y-12">
      {/* Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pt-2">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-medium tracking-widest uppercase text-stone-500 dark:text-stone-400">
              Mystic Day and Night · 40-Day World Compendium
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-stone-950 dark:text-stone-50 leading-[1.12] text-balance">
              Forty-Day Urban Archive: Scents by Day, Potions by Night
            </h1>
            <p className="text-base sm:text-lg text-stone-600 dark:text-stone-300 leading-relaxed max-w-2xl">
              Explore the forty-day cycle of Mystic Day and Night (MDNN)—from daytime perfume
              sales to nocturnal potion brewing, four-day milestone events, city district
              tendencies, and special guests.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('characters')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#8C4A27] hover:bg-[#733B1D] dark:bg-[#C89B54] dark:hover:bg-[#B58842] text-white dark:text-stone-950 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              캐릭터 도감 보기
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border border-stone-300 dark:border-slate-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Calendar className="w-4 h-4" />
              40일 캘린더 탐색
            </button>
            {isAuthenticated && (
              <button
                type="button"
                onClick={onOpenImport}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-stone-300 dark:border-slate-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Database className="w-4 h-4" />
                JSON 일괄 가져오기
              </button>
            )}
          </div>
        </div>

        {/* Right Hero Anchor: Interactive Day/Night Cycle Dual Panel */}
        <div className="lg:col-span-5 border border-stone-200 dark:border-slate-800 bg-[#F2ECE1]/70 dark:bg-[#151A24] rounded-lg p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
            <span className="font-editorial text-xl font-semibold text-stone-900 dark:text-stone-100">
              Daily Time Cycle
            </span>
            <span className="text-xs font-mono-tabular text-stone-500 dark:text-stone-400">
              8개 시간대
            </span>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#8C4A27] dark:text-amber-400">
                <span>낮 구간</span>
                <span className="font-mono-tabular">{daySlots.length}구간</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {daySlots.map((slot) => (
                  <div
                    key={slot.time}
                    className="border border-stone-200/90 dark:border-slate-800 bg-[#FAF7F0] dark:bg-[#0D1017] rounded px-2.5 py-2"
                  >
                    <div className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                      {slot.time}
                    </div>
                    <div className="text-[11px] font-mono-tabular text-stone-500 dark:text-stone-400 mt-0.5">
                      바쁨 {slot.busyness} · 난도 {slot.difficulty}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1 border-t border-stone-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold text-indigo-900 dark:text-indigo-300 pt-1">
                <span>밤 구간</span>
                <span className="font-mono-tabular">{nightSlots.length}구간</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {nightSlots.map((slot) => (
                  <div
                    key={slot.time}
                    className="border border-stone-300/80 dark:border-slate-700 bg-stone-900 dark:bg-slate-900/90 text-stone-100 rounded px-3 py-2"
                  >
                    <div className="text-xs font-semibold">{slot.time}</div>
                    <div className="text-[11px] font-mono-tabular text-stone-300 mt-0.5">
                      바쁨 {slot.busyness} · 난도 {slot.difficulty}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('world')}
            className="text-xs font-medium text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white inline-flex items-center gap-1.5 self-start cursor-pointer"
          >
            시간표 및 구역 상세 분석 보기
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 4-Column Summary Strip */}
      <section
        aria-label="데이터 요약"
        className="grid grid-cols-2 lg:grid-cols-4 border-y border-stone-200 dark:border-slate-800 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 dark:divide-slate-800"
      >
        <button
          type="button"
          onClick={() => onNavigate('characters')}
          className="p-5 text-left hover:bg-stone-100/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
        >
          <div className="text-xs text-stone-500 dark:text-stone-400">캐릭터 (NPC · 손님)</div>
          <div className="mt-1 font-mono-tabular text-3xl font-semibold text-stone-950 dark:text-white">
            {data.characters.length}
          </div>
          <div className="mt-1 text-xs text-stone-600 dark:text-stone-400">
            기본 {data.characters.filter((c) => c.type === '기본').length} · 조건{' '}
            {data.characters.filter((c) => c.type === '조건').length} · 히든{' '}
            {data.characters.filter((c) => c.type === '히든').length}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="p-5 text-left hover:bg-stone-100/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
        >
          <div className="text-xs text-stone-500 dark:text-stone-400">아이템 아카이브</div>
          <div className="mt-1 font-mono-tabular text-3xl font-semibold text-stone-950 dark:text-white">
            {data.items.length}
          </div>
          <div className="mt-1 text-xs text-stone-600 dark:text-stone-400">
            일반·고급·희귀·히든 등급 수록
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="p-5 text-left hover:bg-stone-100/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
        >
          <div className="text-xs text-stone-500 dark:text-stone-400">플레이 종족</div>
          <div className="mt-1 font-mono-tabular text-3xl font-semibold text-stone-950 dark:text-white">
            {data.species.length}
          </div>
          <div className="mt-1 text-xs text-stone-600 dark:text-stone-400">
            고유 아이템 및 연관 캐릭터 연결
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('calendar')}
          className="p-5 text-left hover:bg-stone-100/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
        >
          <div className="text-xs text-stone-500 dark:text-stone-400">진행 일수</div>
          <div className="mt-1 font-mono-tabular text-3xl font-semibold text-stone-950 dark:text-white">
            {data.calendar.length}일
          </div>
          <div className="mt-1 text-xs text-stone-600 dark:text-stone-400">
            특수 이벤트 {specialDays.length}회 (4의 배수 주기)
          </div>
        </button>
      </section>

      {/* Interactive City Compass + Special Milestones */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* City Compass */}
        <div className="lg:col-span-6 space-y-5">
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-stone-950 dark:text-white">
                City Map: Five Districts &amp; Outside
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                Select a district on the compass to inspect its atmosphere, tendency, and residing characters.
              </p>
            </div>
            <Compass className="w-5 h-5 text-stone-400 shrink-0" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-6 flex justify-center">
              <svg
                viewBox="0 0 320 320"
                className="w-64 h-64 select-none"
                role="img"
                aria-label="도시 구역 나침반 지도"
              >
                <circle
                  cx="160"
                  cy="160"
                  r="128"
                  fill="none"
                  className="stroke-stone-300 dark:stroke-slate-700"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <circle
                  cx="160"
                  cy="160"
                  r="76"
                  fill="none"
                  className="stroke-stone-200 dark:stroke-slate-800"
                  strokeWidth="1"
                />
                <line
                  x1="160"
                  y1="30"
                  x2="160"
                  y2="290"
                  className="stroke-stone-200 dark:stroke-slate-800"
                  strokeWidth="1"
                />
                <line
                  x1="30"
                  y1="160"
                  x2="290"
                  y2="160"
                  className="stroke-stone-200 dark:stroke-slate-800"
                  strokeWidth="1"
                />

                {Object.entries(DISTRICT_POSITIONS).map(([key, pos]) => {
                  const isSelected = selectedDistrict === key;
                  return (
                    <g
                      key={key}
                      onClick={() => setSelectedDistrict(key)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={key === 'center' ? 28 : 24}
                        className={
                          isSelected
                            ? 'fill-[#8C4A27] dark:fill-[#C89B54] stroke-stone-900 dark:stroke-white'
                            : 'fill-[#FAF7F0] dark:fill-[#151A24] stroke-stone-300 dark:stroke-slate-700 hover:stroke-stone-500'
                        }
                        strokeWidth={isSelected ? '2' : '1.2'}
                      />
                      <text
                        x={pos.x}
                        y={pos.y + 4}
                        textAnchor="middle"
                        className={`text-[11px] font-semibold uppercase tracking-wide pointer-events-none ${
                          isSelected
                            ? 'fill-white dark:fill-stone-950'
                            : 'fill-stone-800 dark:fill-stone-200'
                        }`}
                      >
                        {key}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="sm:col-span-6 space-y-4">
              {activeDistrict && (
                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-mono-tabular uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      {DISTRICT_POSITIONS[activeDistrict.name]?.ko ?? activeDistrict.name}
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold text-stone-950 dark:text-white mt-0.5 capitalize">
                      {activeDistrict.name}
                    </h3>
                  </div>

                  <dl className="divide-y divide-stone-200 dark:divide-slate-800 border-y border-stone-200 dark:border-slate-800 text-sm">
                    <div className="py-2 flex justify-between gap-4">
                      <dt className="text-stone-500 dark:text-stone-400">분위기</dt>
                      <dd className="font-medium text-stone-900 dark:text-stone-100">
                        {activeDistrict.atmosphere}
                      </dd>
                    </div>
                    <div className="py-2 flex justify-between gap-4">
                      <dt className="text-stone-500 dark:text-stone-400">성향</dt>
                      <dd className="font-medium text-stone-900 dark:text-stone-100">
                        {activeDistrict.tendency}
                      </dd>
                    </div>
                  </dl>

                  <div>
                    <div className="text-xs text-stone-500 dark:text-stone-400 mb-2">
                      소속 캐릭터 ({districtResidents.length}명)
                    </div>
                    <div className="space-y-1.5">
                      {districtResidents.map((char) => (
                        <button
                          key={char.characterId}
                          type="button"
                          onClick={() => onSelectCharacter(char)}
                          className="w-full flex items-center justify-between px-3 py-2 text-left text-xs border border-stone-200 dark:border-slate-800 hover:bg-stone-100/80 dark:hover:bg-slate-800/60 rounded transition-colors cursor-pointer"
                        >
                          <span className="font-medium text-stone-900 dark:text-stone-100">
                            <span className="font-mono-tabular text-stone-500 dark:text-stone-400 mr-2">
                              {char.characterId}
                            </span>
                            {char.name}
                          </span>
                          <span className="text-stone-500 dark:text-stone-400">
                            {char.type} · {char.tendency}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4-Day Special Milestones + ERD Preview */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-stone-950 dark:text-white">
                Four-Day Milestone Chronicle
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                Browse pivotal turning points occurring every fourth day and click any milestone to open its calendar entry.
              </p>
            </div>
            <Sparkles className="w-5 h-5 text-stone-400 shrink-0" />
          </div>

          <div className="divide-y divide-stone-200 dark:divide-slate-800 border-b border-stone-200 dark:border-slate-800">
            {specialDays.map((day) => (
              <button
                key={day.day}
                type="button"
                onClick={() => {
                  onSelectDay(day.day);
                  onNavigate('calendar');
                }}
                className="w-full py-2.5 px-2 flex items-center justify-between gap-4 text-left hover:bg-stone-100/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-mono-tabular text-xs font-semibold text-[#8C4A27] dark:text-[#C89B54] w-14 shrink-0">
                    Day {String(day.day).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                    {day.event || '특수 이벤트'}
                  </span>
                </div>
                <span className="text-xs text-stone-500 dark:text-stone-400 shrink-0">
                  위험도: {day.riskLevel}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
