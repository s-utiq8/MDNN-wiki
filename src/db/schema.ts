import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const affiliation = pgTable('affiliation', {
  name: text('name').primaryKey(),
  atmosphere: text('atmosphere').notNull(),
  tendency: text('tendency').notNull(),
});

export const calendar = pgTable('calendar', {
  day: integer('day').primaryKey(),
  riskLevel: text('risk_level').notNull(),
  dayType: text('day_type').notNull(),
  event: text('event'),
});

export const item = pgTable('item', {
  name: text('name').primaryKey(),
  type: text('type').notNull(),
  grade: text('grade').notNull(),
  minDay: integer('min_day')
    .notNull()
    .references(() => calendar.day, { onUpdate: 'cascade' }),
});

export const characters = pgTable('characters', {
  characterId: text('character_id').primaryKey(),
  name: text('name').notNull(),
  job: text('job').notNull(),
  tendency: text('tendency').notNull(),
  type: text('type').notNull(),
  status: text('status'),
  itemL: text('item_l').references(() => item.name, { onUpdate: 'cascade', onDelete: 'set null' }),
  itemH: text('item_h').references(() => item.name, { onUpdate: 'cascade', onDelete: 'set null' }),
  affiliation: text('affiliation')
    .notNull()
    .references(() => affiliation.name, { onUpdate: 'cascade' }),
  visitCondition: text('visit_condition'),
});

export const species = pgTable('species', {
  name: text('name').primaryKey(),
  item: text('item')
    .notNull()
    .references(() => item.name, { onUpdate: 'cascade' }),
  difficulty: integer('difficulty').notNull(),
  relation: text('relation')
    .notNull()
    .references(() => characters.characterId, { onUpdate: 'cascade' }),
  note: text('note').notNull(),
  unlockRequirements: text('unlock_requirements').notNull(),
});

export const timetable = pgTable('timetable', {
  time: text('time').primaryKey(),
  busyness: integer('busyness').notNull(),
  difficulty: integer('difficulty').notNull(),
});

export const affiliationRelations = relations(affiliation, ({ many }) => ({
  characters: many(characters),
}));

export const calendarRelations = relations(calendar, ({ many }) => ({
  unlockedItems: many(item),
}));

export const itemRelations = relations(item, ({ one, many }) => ({
  unlockDay: one(calendar, {
    fields: [item.minDay],
    references: [calendar.day],
  }),
  species: many(species),
}));

export const charactersRelations = relations(characters, ({ one, many }) => ({
  district: one(affiliation, {
    fields: [characters.affiliation],
    references: [affiliation.name],
  }),
  likedItem: one(item, {
    fields: [characters.itemL],
    references: [item.name],
  }),
  hatedItem: one(item, {
    fields: [characters.itemH],
    references: [item.name],
  }),
  relatedSpecies: many(species),
}));

export const speciesRelations = relations(species, ({ one }) => ({
  signatureItem: one(item, {
    fields: [species.item],
    references: [item.name],
  }),
  relatedCharacter: one(characters, {
    fields: [species.relation],
    references: [characters.characterId],
  }),
}));
