// api/cue-loop.mjs — Vercel Serverless Endpoint for CueAtlas Symbolic Discovery & Roadmap Status
import { createDefaultMongleAtlas } from '../services/cue-symbolic-engine.mjs';

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const atlas = createDefaultMongleAtlas();
  const q = (req.query && req.query.q) ? String(req.query.q) : '';
  const matches = atlas.discoverTask(q);
  return res.status(200).json({
    ok: true,
    atlas: atlas.atlasName,
    query: q,
    matched_tasks: matches,
    roadmap: atlas.roadmapPhases
  });
}
