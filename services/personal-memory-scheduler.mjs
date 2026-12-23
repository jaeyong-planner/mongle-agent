// services/personal-memory-scheduler.mjs
// Per-User Contextual Memory Store + Memory-Tailored Response Adapter + Natural-Language Memory Scheduler

export class PersonalMemoryScheduler {
  constructor() {
    this.profiles = new Map();
    this.schedules = [];
    this.seedDefaults();
  }

  seedDefaults() {
    this.upsertProfile('planner-alpha', {
      displayName: '출판·AI 기획자 프로필',
      roleContext: '전자책·종이책 투트랙 출간 및 AI 에이전트 오픈소스(CueAtlas/LiarAtlas) 운영',
      priorityDomains: ['PUBLISHING', 'CAREER_PORTAL', 'CI_GATE_FAIL', 'SECURITY_SELF'],
      responseStyle: '핵심 상태 변화 1줄 + 바로 실행할 추천 조치 3개 불릿',
      customRules: [
        '출판 상용화 메일이 오면 서점 표지·정가·목차 노출 검수를 최우선 추천',
        'CI 검증 게이트 실패 시 전체 재작성 대신 Delta 패치 항목만 안내'
      ],
      episodicFacts: [
        '신규 전자책 서점 유통 채널 순차 오픈 추적 중',
        '로컬 러너 cue-liar-gate 워크플로 안정화 패치 진행 중'
      ]
    });

    this.upsertProfile('ops-founder', {
      displayName: '스타트업 운영·재무 프로필',
      roleContext: '클라우드 인프라 비용·PG 정산·보안 OAuth 권한 감사 중심 운영',
      priorityDomains: ['BILLING', 'SECURITY_SELF', 'CI_GATE_FAIL'],
      responseStyle: '금액 변동(Price-Delta) 및 보안 위험도 우선 표기',
      customRules: [
        '결제·인보이스 메일은 직전 청구액 대비 변동 여부를 1순위로 표시',
        '외부 SaaS OAuth 로그인 알림은 권한 회수 링크 안내 포함'
      ],
      episodicFacts: [
        '월간 SaaS 구독 및 클라우드 컨테이너 원가 최적화 점검 중'
      ]
    });

    this.registerScheduleFromText('planner-alpha', '매일 아침 8시에 메일 브리핑 해줘');
    this.registerScheduleFromText('planner-alpha', '새 중요 지식 메일 오면 바로 브리핑 해줘');
  }

  upsertProfile(userId, data) {
    const prev = this.profiles.get(userId) || {
      userId,
      displayName: userId,
      roleContext: '',
      priorityDomains: ['PUBLISHING', 'SECURITY_SELF'],
      responseStyle: '간결한 요약 및 추천 조치',
      customRules: [],
      episodicFacts: []
    };
    const merged = {
      ...prev,
      ...data,
      userId,
      customRules: Array.isArray(data.customRules) ? data.customRules.slice() : prev.customRules,
      episodicFacts: Array.isArray(data.episodicFacts) ? data.episodicFacts.slice() : prev.episodicFacts
    };
    this.profiles.set(userId, merged);
    return merged;
  }

  rememberFact(userId, factText) {
    const profile = this.profiles.get(userId);
    if (!profile) throw new Error(`Unknown user profile: ${userId}`);
    const clean = String(factText || '').trim();
    if (!clean) return profile;
    // Guard against storing raw secrets/passwords per RULE-core-engineering
    if (/(비밀번호|카드번호|sk-[A-Za-z0-9]{10,}|주민등록번호)/.test(clean)) {
      throw new Error('민감 인증정보·개인식별번호는 장기 기억에 저장할 수 없습니다 (TEE 볼트 전용).');
    }
    profile.episodicFacts.unshift(clean);
    return profile;
  }

  parseNaturalSchedule(utterance) {
    const text = String(utterance || '').trim();
    if (!text) return null;

    // Event-driven condition trigger
    if (/(오면|도착하면|발생하면|쌓이면|이벤트)/.test(text) && !/\d+\s*시/.test(text)) {
      return {
        kind: 'EVENT_CONDITION',
        cron: '0 * * * *',
        hour: null,
        minute: 0,
        cadenceLabel: '매시간 조건 감지 (신규 지식 메일 수신 시 즉시 발동)',
        taskId: 'TASK-MAIL-BRIEF'
      };
    }

    // Parse Korean hour/minute: e.g. "8시에", "오전 8시", "오후 6시 30분", "20시"
    const m = text.match(/(오전|아침|새벽|오후|저녁|밤)?\s*(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분)?/);
    if (!m) return null;

    const meridiem = m[1] || '';
    let hour = Number(m[2]);
    const minute = m[3] ? Number(m[3]) : 0;

    if ((meridiem === '오후' || meridiem === '저녁' || meridiem === '밤') && hour < 12) {
      hour += 12;
    } else if ((meridiem === '오전' || meridiem === '아침' || meridiem === '새벽') && hour === 12) {
      hour = 0;
    }

    hour = Math.max(0, Math.min(23, hour));
    const min = Math.max(0, Math.min(59, minute));
    const isWeekday = /(평일|주중)/.test(text);
    const dow = isWeekday ? '1-5' : '*';
    const hh = String(hour).padStart(2, '0');
    const mm = String(min).padStart(2, '0');

    return {
      kind: isWeekday ? 'WEEKDAY_CRON' : 'DAILY_CRON',
      cron: `${min} ${hour} * * ${dow}`,
      hour,
      minute: min,
      cadenceLabel: `${isWeekday ? '평일' : '매일'} ${hh}:${mm} 무렵 (개인 맥락 기억 연동)`,
      taskId: 'TASK-MAIL-BRIEF'
    };
  }

  registerScheduleFromText(userId, utterance) {
    const parsed = this.parseNaturalSchedule(utterance);
    if (!parsed) return null;
    const profile = this.profiles.get(userId);
    const sched = {
      id: `SCHED-${(this.schedules.length + 1).toString().padStart(2, '0')}`,
      userId,
      userDisplayName: profile ? profile.displayName : userId,
      rawRequest: utterance,
      ...parsed,
      active: true,
      boundMemorySnapshot: profile
        ? `${profile.displayName} · 우선순위 [${profile.priorityDomains.join(', ')}]`
        : userId
    };
    this.schedules.unshift(sched);
    return sched;
  }

  tailorBriefingWithMemory(userId, briefingResult) {
    const profile = this.profiles.get(userId);
    if (!profile || !briefingResult) return briefingResult;

    const outcome = briefingResult.classification?.outcome;
    const isTopPriority = profile.priorityDomains.includes(outcome);
    const matchingFact = profile.episodicFacts[0] || profile.roleContext;
    const matchingRule = profile.customRules[0] || profile.responseStyle;

    return {
      ...briefingResult,
      memoryContextApplied: {
        userId: profile.userId,
        displayName: profile.displayName,
        priorityBoosted: isTopPriority,
        effectivePriority: isTopPriority ? 'TOP_MEMORY_FOCUS' : briefingResult.classification?.priority,
        appliedRule: matchingRule,
        linkedEpisodicFact: matchingFact,
        personalizedHeadline: isTopPriority
          ? `[${profile.displayName} 최우선 맥락 매칭] ${briefingResult.plan?.briefingLine || ''}`
          : `[${profile.displayName} 일반 브리핑] ${briefingResult.plan?.briefingLine || ''}`
      }
    };
  }
}
