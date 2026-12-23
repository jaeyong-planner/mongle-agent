// tests/symbolic-loop.test.mjs
import assert from 'node:assert/strict';
import { createDefaultMongleAtlas, extractHangulInitials } from '../services/cue-symbolic-engine.mjs';
import { processGmailEventWithCueLoop } from '../services/gmail-briefing-service.mjs';
import { PersonalMemoryScheduler } from '../services/personal-memory-scheduler.mjs';

const atlas = createDefaultMongleAtlas();

// 1. Hangul Chosung & Symbolic Discovery Test
assert.equal(extractHangulInitials('메일 브리핑'), 'ㅁㅇㅂㄹㅍ');
assert.equal(atlas.discoverTask('ㅁㅇㅂㄹㅍ')[0].id, 'TASK-MAIL-BRIEF');
assert.equal(atlas.discoverTask('ㅅㅁㅂㄹㅇㅈ')[0].id, 'TASK-SMALL-BROWSER');

// 2. UTF-8 Byte-Budget Resolution Test
assert.equal(atlas.resolveCue('CUE-MAIL-01', { budgetBytes: 80 }).mode, 'SUMMARY_BUDGET');
assert.equal(atlas.resolveCue('CUE-MAIL-01', { budgetBytes: 4096 }).mode, 'FULL_BODY');

// 3. Event-Driven Gmail Briefing Symbolic 5-Step Loop Test
const pubRes = processGmailEventWithCueLoop({
  id: 't-1',
  sender: 'help@upaper-sample.kr',
  subject: '[출판] 전자책 알라딘 상용화 완료 안내',
  labels: ['출판'],
  body: '전자책 판매가 정식 개시되었습니다.'
}, { atlas });
assert.equal(pubRes.classification.outcome, 'PUBLISHING');
assert.equal(pubRes.workStatus.status, 'COMPLETED');
assert.equal(pubRes.cueChecks.length, 5);

// 4. Career Portal HITL Hold + AWS Small Browser Pause Test
const careerRes = processGmailEventWithCueLoop({
  id: 't-2',
  sender: 'noreply@careers-sample.kr',
  subject: '전형 결과 발표 안내',
  labels: ['IMPORTANT'],
  body: '마이페이지 > 지원현황에서 전형 결과를 확인해 주시기 바랍니다.'
}, { atlas });
assert.equal(careerRes.plan.hitlRequired, true);
assert.equal(careerRes.smallBrowserSession.status, 'PAUSED_HITL_TAKEOVER');

// 5. Promotion Noise Early-Exit Loop Test
const noiseRes = processGmailEventWithCueLoop({
  id: 't-3',
  sender: 'promo@shop-sample.kr',
  subject: '[광고] 연말 특가 세일 할인 쿠폰',
  labels: ['프로모션·뉴스레터'],
  body: '지금 클릭하고 특가 세일 쿠폰을 받으세요.'
}, { atlas });
assert.equal(noiseRes.skipped, true);

// 6. Natural-Language Memory Scheduling ("8시에 메일 브리핑 해줘" -> 0 8 * * *)
const mem = new PersonalMemoryScheduler();
const sched8am = mem.registerScheduleFromText('planner-alpha', '내가 8시에 메일 브리핑 해줘');
assert.equal(sched8am.cron, '0 8 * * *');
assert.equal(sched8am.hour, 8);
assert.equal(sched8am.taskId, 'TASK-MAIL-BRIEF');

const schedPm = mem.registerScheduleFromText('ops-founder', '평일 오후 6시 30분에 미회신 메일 브리핑 해줘');
assert.equal(schedPm.cron, '30 18 * * 1-5');

// 7. Memory-Personalized Response Adaptation Test (Different user memory -> Different priority!)
const tailoredPlanner = mem.tailorBriefingWithMemory('planner-alpha', pubRes);
const tailoredOps = mem.tailorBriefingWithMemory('ops-founder', pubRes);
assert.equal(tailoredPlanner.memoryContextApplied.priorityBoosted, true);
assert.equal(tailoredOps.memoryContextApplied.priorityBoosted, false);

// 8. Secret Guard on Long-Term Memory Test
mem.rememberFact('planner-alpha', '출간 직후 알라딘 미리보기 목차 링크를 항상 먼저 점검');
assert.throws(() => mem.rememberFact('planner-alpha', '내 비밀번호는 123456이야'));

console.log('ALL SYMBOLIC LOOP, PERSONAL MEMORY, SCHEDULER & SMALL-BROWSER TESTS PASSED (8/8)');
