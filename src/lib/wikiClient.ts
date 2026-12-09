import { WikiDataset } from '../types/wiki';

const TIMETABLE_ORDER = [
  '동틀녘',
  '아침',
  '오전',
  '한낮',
  '오후',
  '해질녘',
  '어스름',
  '밤',
];

export async function fetchInitialStaticWiki(): Promise<WikiDataset> {
  const [affRes, calRes, charRes, itemRes, spRes, ttRes] = await Promise.all([
    fetch('/assets/aistudio/affiliation_81708150.json'),
    fetch('/assets/aistudio/calendar_c9c0b0e5.json'),
    fetch('/assets/aistudio/characters_39ae43d5.json'),
    fetch('/assets/aistudio/item_218aee81.json'),
    fetch('/assets/aistudio/species_047672d1.json'),
    fetch('/assets/aistudio/timetable_5d4d68d4.json'),
  ]);

  if (!affRes.ok || !calRes.ok || !charRes.ok || !itemRes.ok || !spRes.ok || !ttRes.ok) {
    throw new Error('초기 위키 데이터를 불러오지 못했습니다.');
  }

  const [affRaw, calRaw, charRaw, itemRaw, spRaw, ttRaw] = await Promise.all([
    affRes.json(),
    calRes.json(),
    charRes.json(),
    itemRes.json(),
    spRes.json(),
    ttRes.json(),
  ]);

  const timetable = [...ttRaw].sort((a, b) => {
    const ia = TIMETABLE_ORDER.indexOf(a.time);
    const ib = TIMETABLE_ORDER.indexOf(b.time);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return {
    affiliations: affRaw.map((a: any) => ({
      name: a.name,
      atmosphere: a.atmosphere,
      tendency: a.tendency,
    })),
    calendar: calRaw.map((c: any) => ({
      day: Number(c.day),
      riskLevel: c.risk_level,
      dayType: c.day_type,
      event: c.event ?? null,
    })),
    items: itemRaw.map((i: any) => ({
      name: i.name,
      type: i.type,
      grade: i.grade,
      minDay: Number(i.min_day),
    })),
    characters: charRaw.map((ch: any) => ({
      characterId: ch.character_id,
      name: ch.name,
      job: ch.job,
      tendency: ch.tendency,
      type: ch.type,
      status: ch.status ?? null,
      itemL: ch.item_L ?? null,
      itemH: ch.item_H ?? null,
      affiliation: ch.affiliation,
      visitCondition: ch.visit_condition ?? null,
    })),
    species: spRaw.map((s: any) => ({
      name: s.name,
      item: s.item,
      difficulty: Number(s.difficulty),
      relation: s.relation,
      note: s.note,
      unlockRequirements: s['unlock requirements'] ?? s.unlock_requirements ?? '',
    })),
    timetable,
  };
}
