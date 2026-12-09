import { asc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  affiliation,
  calendar,
  characters,
  item,
  species,
  timetable,
} from './schema.ts';

export interface AffiliationRow {
  name: string;
  atmosphere: string;
  tendency: string;
}

export interface CalendarRow {
  day: number;
  riskLevel: string;
  dayType: string;
  event: string | null;
}

export interface ItemRow {
  name: string;
  type: string;
  grade: string;
  minDay: number;
}

export interface CharacterRow {
  characterId: string;
  name: string;
  job: string;
  tendency: string;
  type: string;
  status: string | null;
  itemL: string | null;
  itemH: string | null;
  affiliation: string;
  visitCondition: string | null;
}

export interface SpeciesRow {
  name: string;
  item: string;
  difficulty: number;
  relation: string;
  note: string;
  unlockRequirements: string;
}

export interface TimetableRow {
  time: string;
  busyness: number;
  difficulty: number;
}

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

export async function getAllWikiData() {
  try {
    const [affiliations, calendarDays, items, characterList, speciesList, timetableList] =
      await Promise.all([
        db.select().from(affiliation).orderBy(asc(affiliation.name)),
        db.select().from(calendar).orderBy(asc(calendar.day)),
        db.select().from(item).orderBy(asc(item.minDay), asc(item.name)),
        db.select().from(characters).orderBy(asc(characters.characterId)),
        db.select().from(species).orderBy(asc(species.difficulty), asc(species.name)),
        db.select().from(timetable),
      ]);

    const sortedTimetable = [...timetableList].sort((a, b) => {
      const idxA = TIMETABLE_ORDER.indexOf(a.time);
      const idxB = TIMETABLE_ORDER.indexOf(b.time);
      if (idxA === -1 && idxB === -1) return a.time.localeCompare(b.time);
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });

    return {
      affiliations,
      calendar: calendarDays,
      items,
      characters: characterList,
      species: speciesList,
      timetable: sortedTimetable,
    };
  } catch (error) {
    console.error('Failed to load wiki data:', error);
    throw new Error('Failed to load wiki data from database.', { cause: error });
  }
}

export async function upsertCharacter(input: CharacterRow) {
  try {
    const [row] = await db
      .insert(characters)
      .values({
        characterId: input.characterId.trim().toUpperCase(),
        name: input.name.trim(),
        job: input.job.trim(),
        tendency: input.tendency,
        type: input.type,
        status: input.status || null,
        itemL: input.itemL || null,
        itemH: input.itemH || null,
        affiliation: input.affiliation,
        visitCondition: input.visitCondition || null,
      })
      .onConflictDoUpdate({
        target: characters.characterId,
        set: {
          name: input.name.trim(),
          job: input.job.trim(),
          tendency: input.tendency,
          type: input.type,
          status: input.status || null,
          itemL: input.itemL || null,
          itemH: input.itemH || null,
          affiliation: input.affiliation,
          visitCondition: input.visitCondition || null,
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Failed to save character:', error);
    throw new Error('Failed to save character entry.', { cause: error });
  }
}

export async function deleteCharacter(characterId: string) {
  try {
    const [deleted] = await db
      .delete(characters)
      .where(eq(characters.characterId, characterId))
      .returning();
    return deleted;
  } catch (error) {
    console.error('Failed to delete character:', error);
    throw new Error('Cannot delete character referenced by species or other entries.', {
      cause: error,
    });
  }
}

export async function upsertItem(input: ItemRow) {
  try {
    const [row] = await db
      .insert(item)
      .values({
        name: input.name.trim(),
        type: input.type,
        grade: input.grade,
        minDay: Number(input.minDay),
      })
      .onConflictDoUpdate({
        target: item.name,
        set: {
          type: input.type,
          grade: input.grade,
          minDay: Number(input.minDay),
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Failed to save item:', error);
    throw new Error('Failed to save item entry.', { cause: error });
  }
}

export async function deleteItem(name: string) {
  try {
    const [deleted] = await db.delete(item).where(eq(item.name, name)).returning();
    return deleted;
  } catch (error) {
    console.error('Failed to delete item:', error);
    throw new Error('Cannot delete item currently referenced by species or characters.', {
      cause: error,
    });
  }
}

export async function upsertCalendarDay(input: CalendarRow) {
  try {
    const [row] = await db
      .insert(calendar)
      .values({
        day: Number(input.day),
        riskLevel: input.riskLevel,
        dayType: input.dayType,
        event: input.event ?? null,
      })
      .onConflictDoUpdate({
        target: calendar.day,
        set: {
          riskLevel: input.riskLevel,
          dayType: input.dayType,
          event: input.event ?? null,
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Failed to save calendar day:', error);
    throw new Error('Failed to save calendar day.', { cause: error });
  }
}

export async function upsertSpecies(input: SpeciesRow) {
  try {
    const [row] = await db
      .insert(species)
      .values({
        name: input.name.trim(),
        item: input.item,
        difficulty: Number(input.difficulty),
        relation: input.relation,
        note: input.note.trim(),
        unlockRequirements: input.unlockRequirements.trim(),
      })
      .onConflictDoUpdate({
        target: species.name,
        set: {
          item: input.item,
          difficulty: Number(input.difficulty),
          relation: input.relation,
          note: input.note.trim(),
          unlockRequirements: input.unlockRequirements.trim(),
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Failed to save species:', error);
    throw new Error('Failed to save species entry.', { cause: error });
  }
}

export async function deleteSpecies(name: string) {
  try {
    const [deleted] = await db.delete(species).where(eq(species.name, name)).returning();
    return deleted;
  } catch (error) {
    console.error('Failed to delete species:', error);
    throw new Error('Failed to delete species entry.', { cause: error });
  }
}

export async function upsertAffiliation(input: AffiliationRow) {
  try {
    const [row] = await db
      .insert(affiliation)
      .values({
        name: input.name.trim(),
        atmosphere: input.atmosphere.trim(),
        tendency: input.tendency.trim(),
      })
      .onConflictDoUpdate({
        target: affiliation.name,
        set: {
          atmosphere: input.atmosphere.trim(),
          tendency: input.tendency.trim(),
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Failed to save affiliation:', error);
    throw new Error('Failed to save affiliation entry.', { cause: error });
  }
}

export async function upsertTimetable(input: TimetableRow) {
  try {
    const [row] = await db
      .insert(timetable)
      .values({
        time: input.time.trim(),
        busyness: Number(input.busyness),
        difficulty: Number(input.difficulty),
      })
      .onConflictDoUpdate({
        target: timetable.time,
        set: {
          busyness: Number(input.busyness),
          difficulty: Number(input.difficulty),
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Failed to save timetable slot:', error);
    throw new Error('Failed to save timetable slot.', { cause: error });
  }
}
