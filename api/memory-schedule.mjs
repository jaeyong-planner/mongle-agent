// api/memory-schedule.mjs — Vercel Serverless Endpoint for Personal Memory & Natural-Language Scheduling
import { PersonalMemoryScheduler } from '../services/personal-memory-scheduler.mjs';

const sharedMemory = new PersonalMemoryScheduler();

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      profiles: Array.from(sharedMemory.profiles.values()),
      schedules: sharedMemory.schedules
    });
  }
  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const userId = body.userId || 'planner-alpha';
    if (body.scheduleUtterance) {
      const created = sharedMemory.registerScheduleFromText(userId, body.scheduleUtterance);
      return res.status(200).json({ ok: Boolean(created), schedule: created, schedules: sharedMemory.schedules });
    }
    if (body.factText) {
      const updated = sharedMemory.rememberFact(userId, body.factText);
      return res.status(200).json({ ok: true, profile: updated });
    }
    return res.status(400).json({ ok: false, error: 'Provide scheduleUtterance or factText' });
  }
  return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
}
