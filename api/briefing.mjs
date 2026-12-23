// api/briefing.mjs — Vercel Serverless Endpoint for Event-Driven Gmail Knowledge Briefing
import { processGmailEventWithCueLoop } from '../services/gmail-briefing-service.mjs';

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method === 'GET') {
    const demoResult = processGmailEventWithCueLoop({
      id: 'vercel-live-check',
      sender: 'help@ebook-distributor.kr',
      subject: '[출판 유통] 신규 전자책 온라인 서점 상용화 완료',
      labels: ['INBOX', '출판'],
      body: '전자책 판매가 개시되었습니다. 표지와 목차 노출 상태를 확인하세요.'
    });
    return res.status(200).json({ ok: true, engine: 'mongle-cue-symbolic-v3', result: demoResult });
  }
  if (req.method === 'POST') {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const result = processGmailEventWithCueLoop(payload);
    return res.status(200).json({ ok: true, engine: 'mongle-cue-symbolic-v3', result });
  }
  return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
}
