import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { requireAuth } from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';
import { getOrCreateUser } from './src/db/users.ts';
import {
  deleteCharacter,
  deleteItem,
  deleteSpecies,
  getAllWikiData,
  upsertAffiliation,
  upsertCalendarDay,
  upsertCharacter,
  upsertItem,
  upsertSpecies,
  upsertTimetable,
} from './src/db/wiki.ts';

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/wiki', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(req.user.uid, req.user.email || '');
      }
      const data = await getAllWikiData();
      res.json(data);
    } catch (error: any) {
      console.error('Failed to load wiki data:', error);
      res.status(500).json({ error: error.message || 'Failed to load wiki data' });
    }
  });

  app.post('/api/wiki/characters', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(req.user.uid, req.user.email || '');
      }
      const { characterId, name, job, tendency, type, affiliation } = req.body;
      if (!characterId || !name || !job || !tendency || !type || !affiliation) {
        return res.status(400).json({ error: 'Missing required character fields' });
      }
      const row = await upsertCharacter(req.body);
      res.json(row);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to save character' });
    }
  });

  app.delete('/api/wiki/characters/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(req.user.uid, req.user.email || '');
      }
      const deleted = await deleteCharacter(String(req.params.id));
      if (!deleted) {
        return res.status(404).json({ error: 'Character not found' });
      }
      res.json(deleted);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete character' });
    }
  });

  app.post('/api/wiki/items', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(req.user.uid, req.user.email || '');
      }
      const { name, type, grade, minDay } = req.body;
      if (!name || !type || !grade || !minDay) {
        return res.status(400).json({ error: 'Missing required item fields' });
      }
      const row = await upsertItem(req.body);
      res.json(row);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to save item' });
    }
  });

  app.delete('/api/wiki/items/:name', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(req.user.uid, req.user.email || '');
      }
      const deleted = await deleteItem(String(req.params.name));
      if (!deleted) {
        return res.status(404).json({ error: 'Item not found' });
      }
      res.json(deleted);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete item' });
    }
  });

  app.post('/api/wiki/calendar', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(req.user.uid, req.user.email || '');
      }
      const { day, riskLevel, dayType } = req.body;
      if (!day || !riskLevel || !dayType) {
        return res.status(400).json({ error: 'Missing required calendar fields' });
      }
      const row = await upsertCalendarDay(req.body);
      res.json(row);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to save calendar day' });
    }
  });

  app.post('/api/wiki/species', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(req.user.uid, req.user.email || '');
      }
      const { name, item, difficulty, relation, note } = req.body;
      if (!name || !item || difficulty === undefined || !relation || !note) {
        return res.status(400).json({ error: 'Missing required species fields' });
      }
      const row = await upsertSpecies({
        ...req.body,
        unlockRequirements: req.body.unlockRequirements ?? '',
      });
      res.json(row);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to save species' });
    }
  });

  app.delete('/api/wiki/species/:name', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(req.user.uid, req.user.email || '');
      }
      const deleted = await deleteSpecies(String(req.params.name));
      if (!deleted) {
        return res.status(404).json({ error: 'Species not found' });
      }
      res.json(deleted);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to delete species' });
    }
  });

  app.post('/api/wiki/affiliations', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(req.user.uid, req.user.email || '');
      }
      const { name, atmosphere, tendency } = req.body;
      if (!name || !atmosphere || !tendency) {
        return res.status(400).json({ error: 'Missing required affiliation fields' });
      }
      const row = await upsertAffiliation(req.body);
      res.json(row);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to save affiliation' });
    }
  });

  app.post('/api/wiki/timetable', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(req.user.uid, req.user.email || '');
      }
      const { time, busyness, difficulty } = req.body;
      if (!time || busyness === undefined || difficulty === undefined) {
        return res.status(400).json({ error: 'Missing required timetable fields' });
      }
      const row = await upsertTimetable(req.body);
      res.json(row);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to save timetable slot' });
    }
  });

  app.post('/api/wiki/import', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user) {
        await getOrCreateUser(req.user.uid, req.user.email || '');
      }
      const { table, rows } = req.body as { table: string; rows: Record<string, any>[] };
      if (!table || !Array.isArray(rows) || rows.length === 0) {
        return res.status(400).json({ error: 'Table name and non-empty rows array are required' });
      }

      let count = 0;
      for (const r of rows) {
        if (table === 'affiliation') {
          await upsertAffiliation({
            name: r.name,
            atmosphere: r.atmosphere,
            tendency: r.tendency,
          });
          count++;
        } else if (table === 'calendar') {
          await upsertCalendarDay({
            day: Number(r.day),
            riskLevel: r.risk_level ?? r.riskLevel,
            dayType: r.day_type ?? r.dayType,
            event: r.event ?? null,
          });
          count++;
        } else if (table === 'item') {
          await upsertItem({
            name: r.name,
            type: r.type,
            grade: r.grade,
            minDay: Number(r.min_day ?? r.minDay),
          });
          count++;
        } else if (table === 'characters') {
          await upsertCharacter({
            characterId: r.character_id ?? r.characterId,
            name: r.name,
            job: r.job,
            tendency: r.tendency,
            type: r.type,
            status: r.status ?? null,
            itemL: r.item_L ?? r.item_l ?? r.itemL ?? null,
            itemH: r.item_H ?? r.item_h ?? r.itemH ?? null,
            affiliation: r.affiliation,
            visitCondition: r.visit_condition ?? r.visitCondition ?? null,
          });
          count++;
        } else if (table === 'species') {
          await upsertSpecies({
            name: r.name,
            item: r.item,
            difficulty: Number(r.difficulty),
            relation: r.relation,
            note: r.note,
            unlockRequirements:
              r['unlock requirements'] ?? r.unlock_requirements ?? r.unlockRequirements ?? '',
          });
          count++;
        } else if (table === 'timetable') {
          await upsertTimetable({
            time: r.time,
            busyness: Number(r.busyness),
            difficulty: Number(r.difficulty),
          });
          count++;
        } else {
          return res.status(400).json({ error: `Unsupported table: ${table}` });
        }
      }

      const fresh = await getAllWikiData();
      res.json({ imported: count, data: fresh });
    } catch (error: any) {
      console.error('Import failed:', error);
      res.status(500).json({ error: error.message || 'Failed to import JSON rows' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MDNN Wiki server listening on port ${PORT}`);
  });
}

startServer();
