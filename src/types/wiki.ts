export interface Affiliation {
  name: string;
  atmosphere: string;
  tendency: string;
}

export interface CalendarDay {
  day: number;
  riskLevel: string;
  dayType: string;
  event: string | null;
}

export interface GameItem {
  name: string;
  type: string;
  grade: string;
  minDay: number;
}

export interface GameCharacter {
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

export interface GameSpecies {
  name: string;
  item: string;
  difficulty: number;
  relation: string;
  note: string;
  unlockRequirements: string;
}

export interface TimetableSlot {
  time: string;
  busyness: number;
  difficulty: number;
}

export interface WikiDataset {
  affiliations: Affiliation[];
  calendar: CalendarDay[];
  items: GameItem[];
  characters: GameCharacter[];
  species: GameSpecies[];
  timetable: TimetableSlot[];
}

export type WikiSection = 'overview' | 'characters' | 'catalog' | 'calendar' | 'world';
