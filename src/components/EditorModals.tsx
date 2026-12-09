import React, { useState } from 'react';
import { X, Upload } from 'lucide-react';
import {
  Affiliation,
  CalendarDay,
  GameCharacter,
  GameItem,
  GameSpecies,
  TimetableSlot,
  WikiDataset,
} from '../types/wiki';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}

function ModalShell({ title, onClose, children, maxWidth = 'max-w-lg' }: ModalShellProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-lg border border-stone-200 dark:border-slate-700 bg-[#FAF7F0] dark:bg-[#151A24] text-stone-900 dark:text-stone-100 shadow-xl`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-slate-800">
          <h2 className="font-editorial text-2xl font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function CharacterDetailModal({
  character,
  data,
  onClose,
  onSelectItem,
}: {
  character: GameCharacter;
  data: WikiDataset;
  onClose: () => void;
  onSelectItem: (item: GameItem) => void;
}) {
  const aff = data.affiliations.find((a) => a.name === character.affiliation);
  const linkedSpecies = data.species.filter((s) => s.relation === character.characterId);

  return (
    <ModalShell title={`${character.name} (${character.characterId})`} onClose={onClose}>
      <div className="space-y-4 text-sm">
        <div className="text-xs text-stone-500 dark:text-stone-400">
          {character.type} · {character.tendency} · {character.job}
        </div>
        <dl className="divide-y divide-stone-200 dark:divide-slate-800 border-y border-stone-200 dark:border-slate-800 text-xs">
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-stone-500 dark:text-stone-400">소속 구역</dt>
            <dd className="font-medium">
              {character.affiliation}
              {aff ? ` (${aff.atmosphere} · ${aff.tendency})` : ''}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-stone-500 dark:text-stone-400">영향 스탯</dt>
            <dd className="font-medium">{character.status || '없음'}</dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-stone-500 dark:text-stone-400">선호 아이템 (item_L)</dt>
            <dd className="font-mono-tabular">
              {character.itemL ? (
                <button
                  type="button"
                  onClick={() => {
                    const it = data.items.find((i) => i.name === character.itemL);
                    if (it) onSelectItem(it);
                  }}
                  className="text-[#8C4A27] dark:text-[#C89B54] hover:underline cursor-pointer"
                >
                  {character.itemL}
                </button>
              ) : (
                '-'
              )}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-stone-500 dark:text-stone-400">비선호 아이템 (item_H)</dt>
            <dd className="font-mono-tabular">
              {character.itemH ? (
                <button
                  type="button"
                  onClick={() => {
                    const it = data.items.find((i) => i.name === character.itemH);
                    if (it) onSelectItem(it);
                  }}
                  className="text-[#8C4A27] dark:text-[#C89B54] hover:underline cursor-pointer"
                >
                  {character.itemH}
                </button>
              ) : (
                '-'
              )}
            </dd>
          </div>
        </dl>

        <div>
          <div className="text-xs font-semibold text-stone-600 dark:text-stone-400 mb-1">
            방문 조건
          </div>
          <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
            {character.visitCondition || '기본 상주 NPC (별도 조건 없음)'}
          </p>
        </div>

        {linkedSpecies.length > 0 && (
          <div>
            <div className="text-xs font-semibold text-stone-600 dark:text-stone-400 mb-1">
              연관 종족
            </div>
            <div className="space-y-1 text-xs">
              {linkedSpecies.map((s) => (
                <div key={s.name} className="p-2 border border-stone-200 dark:border-slate-800 rounded">
                  <span className="font-semibold">{s.name}</span> — {s.note}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
}

export function ItemDetailModal({
  item,
  data,
  onClose,
  onSelectDay,
  onSelectCharacter,
}: {
  item: GameItem;
  data: WikiDataset;
  onClose: () => void;
  onSelectDay: (day: number) => void;
  onSelectCharacter: (char: GameCharacter) => void;
}) {
  const likers = data.characters.filter((c) => c.itemL === item.name);
  const haters = data.characters.filter((c) => c.itemH === item.name);
  const speciesUsing = data.species.filter((s) => s.item === item.name);

  return (
    <ModalShell title={item.name} onClose={onClose}>
      <div className="space-y-4 text-xs">
        <dl className="divide-y divide-stone-200 dark:divide-slate-800 border-y border-stone-200 dark:border-slate-800">
          <div className="py-2.5 flex justify-between">
            <dt className="text-stone-500 dark:text-stone-400">분류</dt>
            <dd className="font-medium">{item.type}</dd>
          </div>
          <div className="py-2.5 flex justify-between">
            <dt className="text-stone-500 dark:text-stone-400">등급</dt>
            <dd className="font-medium">{item.grade}</dd>
          </div>
          <div className="py-2.5 flex justify-between">
            <dt className="text-stone-500 dark:text-stone-400">최소 등장 일차</dt>
            <dd className="font-mono-tabular">
              <button
                type="button"
                onClick={() => onSelectDay(item.minDay)}
                className="text-[#8C4A27] dark:text-[#C89B54] hover:underline cursor-pointer"
              >
                Day {item.minDay}
              </button>
            </dd>
          </div>
        </dl>

        <div className="space-y-2">
          <div className="font-semibold text-stone-600 dark:text-stone-400">
            선호하는 캐릭터 ({likers.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {likers.length === 0 ? (
              <span className="text-stone-400">없음</span>
            ) : (
              likers.map((c) => (
                <button
                  key={c.characterId}
                  type="button"
                  onClick={() => onSelectCharacter(c)}
                  className="px-2.5 py-1 border border-stone-200 dark:border-slate-700 rounded hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {c.name} ({c.characterId})
                </button>
              ))
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-semibold text-stone-600 dark:text-stone-400">
            비선호하는 캐릭터 ({haters.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {haters.length === 0 ? (
              <span className="text-stone-400">없음</span>
            ) : (
              haters.map((c) => (
                <button
                  key={c.characterId}
                  type="button"
                  onClick={() => onSelectCharacter(c)}
                  className="px-2.5 py-1 border border-stone-200 dark:border-slate-700 rounded hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {c.name} ({c.characterId})
                </button>
              ))
            )}
          </div>
        </div>

        {speciesUsing.length > 0 && (
          <div className="space-y-1">
            <div className="font-semibold text-stone-600 dark:text-stone-400">연결된 종족</div>
            {speciesUsing.map((s) => (
              <div key={s.name} className="p-2 border border-stone-200 dark:border-slate-800 rounded">
                <span className="font-semibold">{s.name}</span> — {s.note}
              </div>
            ))}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

export function CharacterEditorModal({
  initial,
  data,
  saving,
  onSave,
  onClose,
}: {
  initial: GameCharacter | null;
  data: WikiDataset;
  saving: boolean;
  onSave: (val: GameCharacter) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState<GameCharacter>(
    initial ?? {
      characterId: '',
      name: '',
      job: 'customer',
      tendency: '중립',
      type: '조건',
      status: null,
      itemL: null,
      itemH: null,
      affiliation: data.affiliations[0]?.name ?? 'center',
      visitCondition: '',
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(form);
  };

  return (
    <ModalShell title={initial ? `캐릭터 수정 (${initial.characterId})` : '새 캐릭터 추가'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="font-medium">ID (3자)</span>
            <input
              required
              maxLength={3}
              disabled={Boolean(initial)}
              value={form.characterId}
              onChange={(e) => setForm({ ...form, characterId: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular uppercase disabled:opacity-60"
            />
          </label>
          <label className="space-y-1 block">
            <span className="font-medium">이름</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <label className="space-y-1 block">
            <span className="font-medium">직업 (job)</span>
            <input
              required
              value={form.job}
              onChange={(e) => setForm({ ...form, job: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </label>
          <label className="space-y-1 block">
            <span className="font-medium">유형</span>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="기본">기본</option>
              <option value="조건">조건</option>
              <option value="히든">히든</option>
            </select>
          </label>
          <label className="space-y-1 block">
            <span className="font-medium">성향</span>
            <select
              value={form.tendency}
              onChange={(e) => setForm({ ...form, tendency: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="친화">친화</option>
              <option value="중립">중립</option>
              <option value="적대">적대</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="font-medium">소속 구역</span>
            <select
              value={form.affiliation}
              onChange={(e) => setForm({ ...form, affiliation: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {data.affiliations.map((a) => (
                <option key={a.name} value={a.name}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 block">
            <span className="font-medium">영향 스탯</span>
            <select
              value={form.status ?? ''}
              onChange={(e) => setForm({ ...form, status: e.target.value || null })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="">없음</option>
              <option value="체력">체력</option>
              <option value="행운">행운</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="font-medium">선호 아이템 (item_L)</span>
            <select
              value={form.itemL ?? ''}
              onChange={(e) => setForm({ ...form, itemL: e.target.value || null })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="">없음</option>
              {data.items.map((i) => (
                <option key={i.name} value={i.name}>
                  {i.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 block">
            <span className="font-medium">비선호 아이템 (item_H)</span>
            <select
              value={form.itemH ?? ''}
              onChange={(e) => setForm({ ...form, itemH: e.target.value || null })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="">없음</option>
              {data.items.map((i) => (
                <option key={i.name} value={i.name}>
                  {i.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="space-y-1 block">
          <span className="font-medium">방문 조건</span>
          <textarea
            rows={2}
            value={form.visitCondition ?? ''}
            onChange={(e) => setForm({ ...form, visitCondition: e.target.value })}
            className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-stone-300 dark:border-slate-700 rounded cursor-pointer"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 font-semibold bg-[#8C4A27] dark:bg-[#C89B54] text-white dark:text-stone-950 rounded cursor-pointer disabled:opacity-60"
          >
            {saving ? '저장 중...' : '저장'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function ItemEditorModal({
  initial,
  saving,
  onSave,
  onClose,
}: {
  initial: GameItem | null;
  saving: boolean;
  onSave: (val: GameItem) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState<GameItem>(
    initial ?? {
      name: '',
      type: '소비아이템',
      grade: '일반',
      minDay: 1,
    }
  );

  return (
    <ModalShell title={initial ? `아이템 수정 (${initial.name})` : '새 아이템 추가'} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await onSave(form);
        }}
        className="space-y-4 text-xs"
      >
        <label className="space-y-1 block">
          <span className="font-medium">아이템 이름</span>
          <input
            required
            disabled={Boolean(initial)}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular disabled:opacity-60"
          />
        </label>

        <div className="grid grid-cols-3 gap-3">
          <label className="space-y-1 block">
            <span className="font-medium">분류</span>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="소비아이템">소비아이템</option>
              <option value="지속아이템">지속아이템</option>
              <option value="재화">재화</option>
              <option value="스탯">스탯</option>
            </select>
          </label>
          <label className="space-y-1 block">
            <span className="font-medium">등급</span>
            <select
              value={form.grade}
              onChange={(e) => setForm({ ...form, grade: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="일반">일반</option>
              <option value="고급">고급</option>
              <option value="희귀">희귀</option>
              <option value="히든">히든</option>
            </select>
          </label>
          <label className="space-y-1 block">
            <span className="font-medium">최소 등장 일차</span>
            <input
              type="number"
              min={1}
              max={40}
              required
              value={form.minDay}
              onChange={(e) => setForm({ ...form, minDay: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular"
            />
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-stone-300 dark:border-slate-700 rounded cursor-pointer"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 font-semibold bg-[#8C4A27] dark:bg-[#C89B54] text-white dark:text-stone-950 rounded cursor-pointer disabled:opacity-60"
          >
            {saving ? '저장 중...' : '저장'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function SpeciesEditorModal({
  initial,
  data,
  saving,
  onSave,
  onClose,
}: {
  initial: GameSpecies | null;
  data: WikiDataset;
  saving: boolean;
  onSave: (val: GameSpecies) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState<GameSpecies>(
    initial ?? {
      name: '',
      item: data.items[0]?.name ?? 'herb',
      difficulty: 1,
      relation: data.characters[0]?.characterId ?? 'SHA',
      note: '',
      unlockRequirements: '',
    }
  );

  return (
    <ModalShell title={initial ? `종족 수정 (${initial.name})` : '새 종족 추가'} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await onSave(form);
        }}
        className="space-y-4 text-xs"
      >
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="font-medium">종족명</span>
            <input
              required
              disabled={Boolean(initial)}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-60"
            />
          </label>
          <label className="space-y-1 block">
            <span className="font-medium">난이도 (1~5)</span>
            <input
              type="number"
              min={1}
              max={5}
              required
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="font-medium">핵심 아이템</span>
            <select
              value={form.item}
              onChange={(e) => setForm({ ...form, item: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {data.items.map((i) => (
                <option key={i.name} value={i.name}>
                  {i.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 block">
            <span className="font-medium">연관 캐릭터</span>
            <select
              value={form.relation}
              onChange={(e) => setForm({ ...form, relation: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {data.characters.map((c) => (
                <option key={c.characterId} value={c.characterId}>
                  {c.name} ({c.characterId})
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="space-y-1 block">
          <span className="font-medium">특수 효과 (note)</span>
          <textarea
            rows={2}
            required
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </label>

        <label className="space-y-1 block">
          <span className="font-medium">해금 조건</span>
          <input
            value={form.unlockRequirements}
            onChange={(e) => setForm({ ...form, unlockRequirements: e.target.value })}
            className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-stone-300 dark:border-slate-700 rounded cursor-pointer"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 font-semibold bg-[#8C4A27] dark:bg-[#C89B54] text-white dark:text-stone-950 rounded cursor-pointer disabled:opacity-60"
          >
            {saving ? '저장 중...' : '저장'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function CalendarEditorModal({
  day,
  saving,
  onSave,
  onClose,
}: {
  day: CalendarDay;
  saving: boolean;
  onSave: (val: CalendarDay) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState<CalendarDay>(day);

  return (
    <ModalShell title={`Day ${day.day} 일정 수정`} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await onSave(form);
        }}
        className="space-y-4 text-xs"
      >
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="font-medium">일차 구분</span>
            <select
              value={form.dayType}
              onChange={(e) => setForm({ ...form, dayType: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="일반">일반</option>
              <option value="특수">특수</option>
            </select>
          </label>
          <label className="space-y-1 block">
            <span className="font-medium">위험도</span>
            <select
              value={form.riskLevel}
              onChange={(e) => setForm({ ...form, riskLevel: e.target.value })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {['안심', '낮음', '조심', '경계', '심각', '급박'].map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="space-y-1 block">
          <span className="font-medium">이벤트 내용</span>
          <textarea
            rows={3}
            value={form.event ?? ''}
            onChange={(e) => setForm({ ...form, event: e.target.value || null })}
            className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-stone-300 dark:border-slate-700 rounded cursor-pointer"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 font-semibold bg-[#8C4A27] dark:bg-[#C89B54] text-white dark:text-stone-950 rounded cursor-pointer disabled:opacity-60"
          >
            {saving ? '저장 중...' : '저장'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function AffiliationEditorModal({
  affiliation,
  saving,
  onSave,
  onClose,
}: {
  affiliation: Affiliation;
  saving: boolean;
  onSave: (val: Affiliation) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState<Affiliation>(affiliation);

  return (
    <ModalShell title={`구역 수정 (${affiliation.name})`} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await onSave(form);
        }}
        className="space-y-4 text-xs"
      >
        <label className="space-y-1 block">
          <span className="font-medium">분위기 (atmosphere)</span>
          <input
            required
            value={form.atmosphere}
            onChange={(e) => setForm({ ...form, atmosphere: e.target.value })}
            className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </label>
        <label className="space-y-1 block">
          <span className="font-medium">성향 (tendency)</span>
          <input
            required
            value={form.tendency}
            onChange={(e) => setForm({ ...form, tendency: e.target.value })}
            className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-stone-300 dark:border-slate-700 rounded cursor-pointer"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 font-semibold bg-[#8C4A27] dark:bg-[#C89B54] text-white dark:text-stone-950 rounded cursor-pointer disabled:opacity-60"
          >
            {saving ? '저장 중...' : '저장'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function TimetableEditorModal({
  slot,
  saving,
  onSave,
  onClose,
}: {
  slot: TimetableSlot;
  saving: boolean;
  onSave: (val: TimetableSlot) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState<TimetableSlot>(slot);

  return (
    <ModalShell title={`시간대 수정 (${slot.time})`} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await onSave(form);
        }}
        className="space-y-4 text-xs"
      >
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="font-medium">혼잡도 (1~5)</span>
            <input
              type="number"
              min={1}
              max={5}
              required
              value={form.busyness}
              onChange={(e) => setForm({ ...form, busyness: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular"
            />
          </label>
          <label className="space-y-1 block">
            <span className="font-medium">난이도 (1~5)</span>
            <input
              type="number"
              min={1}
              max={5}
              required
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular"
            />
          </label>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-stone-300 dark:border-slate-700 rounded cursor-pointer"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 font-semibold bg-[#8C4A27] dark:bg-[#C89B54] text-white dark:text-stone-950 rounded cursor-pointer disabled:opacity-60"
          >
            {saving ? '저장 중...' : '저장'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function BulkImportModal({
  saving,
  onImport,
  onClose,
}: {
  saving: boolean;
  onImport: (table: string, rows: Record<string, any>[]) => Promise<void>;
  onClose: () => void;
}) {
  const [table, setTable] = useState('characters');
  const [jsonText, setJsonText] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setJsonText(text);
    setParseError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setParseError(null);
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setParseError('최소 1개 이상의 행이 담긴 JSON 배열([]) 형식이어야 합니다.');
        return;
      }
      await onImport(table, parsed);
    } catch {
      setParseError('유효한 JSON 형식이 아닙니다. 파일 내용을 확인해 주세요.');
    }
  };

  return (
    <ModalShell title="Bulk JSON Data Import" onClose={onClose} maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
          Select or paste a JSON array exported from MySQL to update existing entries and insert new records.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="font-medium">대상 테이블</span>
            <select
              value={table}
              onChange={(e) => setTable(e.target.value)}
              className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="characters">characters (캐릭터)</option>
              <option value="item">item (아이템)</option>
              <option value="species">species (종족)</option>
              <option value="calendar">calendar (40일 캘린더)</option>
              <option value="affiliation">affiliation (도시 구역)</option>
              <option value="timetable">timetable (시간표)</option>
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">JSON 파일 선택</span>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer hover:bg-stone-100 dark:hover:bg-slate-800">
                <Upload className="w-3.5 h-3.5" />
                <span>.json 파일 불러오기</span>
                <input type="file" accept=".json,application/json" onChange={handleFile} className="sr-only" />
              </label>
            </div>
          </label>
        </div>

        <label className="space-y-1 block">
          <span className="font-medium">JSON 배열 내용</span>
          <textarea
            rows={8}
            required
            placeholder='[{"character_id": "ACT", "name": "Actor", ...}]'
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full px-3 py-2 rounded border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-tabular text-[11px]"
          />
        </label>

        {parseError && (
          <div className="p-2.5 rounded border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300">
            {parseError}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-stone-300 dark:border-slate-700 rounded cursor-pointer"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 font-semibold bg-[#8C4A27] dark:bg-[#C89B54] text-white dark:text-stone-950 rounded cursor-pointer disabled:opacity-60"
          >
            {saving ? '가져오는 중...' : '데이터 반영하기'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
