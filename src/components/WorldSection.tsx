import React from 'react';
import { Pencil, Sun, Moon } from 'lucide-react';
import { Affiliation, GameCharacter, TimetableSlot, WikiDataset } from '../types/wiki';

interface WorldSectionProps {
  data: WikiDataset;
  isAuthenticated: boolean;
  onSelectCharacter: (char: GameCharacter) => void;
  onEditAffiliation: (aff: Affiliation) => void;
  onEditTimetable: (slot: TimetableSlot) => void;
}

export function WorldSection({
  data,
  isAuthenticated,
  onSelectCharacter,
  onEditAffiliation,
  onEditTimetable,
}: WorldSectionProps) {
  return (
    <div className="space-y-14">
      {/* Affiliations / City Districts */}
      <section className="space-y-6">
        <div className="border-b border-stone-200 dark:border-slate-800 pb-5">
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-stone-500 dark:text-stone-400">
            City Affiliations · {data.affiliations.length}개 지역
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-stone-950 dark:text-white mt-1">
            City District Tendencies
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1.5">
            Gauge visiting characters' tastes through the atmosphere and tendency of the five city districts and the outside region.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.affiliations.map((aff) => {
            const residents = data.characters.filter((c) => c.affiliation === aff.name);
            return (
              <article
                key={aff.name}
                className="border border-stone-200 dark:border-slate-800 bg-white/75 dark:bg-[#151A24] rounded-lg p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono-tabular text-stone-500 dark:text-stone-400">
                        소속 캐릭터 {residents.length}명
                      </div>
                      <h2 className="font-editorial text-2xl font-semibold text-stone-950 dark:text-white capitalize mt-0.5">
                        {aff.name}
                      </h2>
                    </div>

                    {isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => onEditAffiliation(aff)}
                        aria-label={`${aff.name} 수정`}
                        className="p-1.5 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <dl className="divide-y divide-stone-200/80 dark:divide-slate-800 border-y border-stone-200/80 dark:border-slate-800 text-xs">
                    <div className="py-2 flex justify-between gap-3">
                      <dt className="text-stone-500 dark:text-stone-400">분위기 (atmosphere)</dt>
                      <dd className="font-medium text-stone-900 dark:text-stone-100">
                        {aff.atmosphere}
                      </dd>
                    </div>
                    <div className="py-2 flex justify-between gap-3">
                      <dt className="text-stone-500 dark:text-stone-400">성향 (tendency)</dt>
                      <dd className="font-medium text-stone-900 dark:text-stone-100">
                        {aff.tendency}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs text-stone-500 dark:text-stone-400">소속 캐릭터</div>
                  <div className="flex flex-wrap gap-2">
                    {residents.map((c) => (
                      <button
                        key={c.characterId}
                        type="button"
                        onClick={() => onSelectCharacter(c)}
                        className="text-xs font-medium text-[#8C4A27] dark:text-[#C89B54] hover:underline cursor-pointer"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Timetable */}
      <section className="space-y-6">
        <div className="border-b border-stone-200 dark:border-slate-800 pb-5">
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-stone-500 dark:text-stone-400">
            Daily Timetable · {data.timetable.length}개 시간대
          </p>
          <h2 className="font-editorial text-3xl font-semibold text-stone-950 dark:text-white mt-1">
            Time-of-Day Busyness &amp; Difficulty
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1.5">
            Perfumes are sold during daytime hours (Dawn to Dusk), while potions are sold during nighttime hours (Twilight to Night).
          </p>
        </div>

        <div className="overflow-x-auto border border-stone-200 dark:border-slate-800 rounded-lg bg-white/80 dark:bg-[#151A24]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-200 dark:border-slate-800 text-stone-500 dark:text-stone-400">
                <th className="py-3 px-4 font-semibold">시간대</th>
                <th className="py-3 px-4 font-semibold">구분</th>
                <th className="py-3 px-4 font-semibold">혼잡도 (busyness)</th>
                <th className="py-3 px-4 font-semibold">난이도 (difficulty)</th>
                {isAuthenticated && <th className="py-3 px-4 font-semibold text-right">관리</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/80 dark:divide-slate-800">
              {data.timetable.map((slot) => {
                const isNight = slot.time === '어스름' || slot.time === '밤';
                return (
                  <tr
                    key={slot.time}
                    className="hover:bg-stone-100/60 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-sm text-stone-950 dark:text-white">
                      {slot.time}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
                        {isNight ? (
                          <>
                            <Moon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                            밤
                          </>
                        ) : (
                          <>
                            <Sun className="w-3.5 h-3.5 text-[#8C4A27] dark:text-[#C89B54]" />
                            낮
                          </>
                        )}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <span
                              key={n}
                              className={`w-4 h-2 rounded-xs ${
                                n <= slot.busyness
                                  ? 'bg-[#8C4A27] dark:bg-[#C89B54]'
                                  : 'bg-stone-200 dark:bg-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="font-mono-tabular font-medium text-stone-700 dark:text-stone-300">
                          {slot.busyness} / 5
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <span
                              key={n}
                              className={`w-4 h-2 rounded-xs ${
                                n <= slot.difficulty
                                  ? 'bg-stone-800 dark:bg-stone-200'
                                  : 'bg-stone-200 dark:bg-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="font-mono-tabular font-medium text-stone-700 dark:text-stone-300">
                          {slot.difficulty} / 5
                        </span>
                      </div>
                    </td>
                    {isAuthenticated && (
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onEditTimetable(slot)}
                          className="text-stone-600 dark:text-stone-300 hover:underline cursor-pointer"
                        >
                          수정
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
    </div>
  );
}
