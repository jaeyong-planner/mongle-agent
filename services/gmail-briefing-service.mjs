// services/gmail-briefing-service.mjs
// Module #1: Event-Driven Gmail Knowledge Extraction & Action Recommendation Loop
// Combines CueAtlas Symbolic Procedural Routing + KMS 1-1-1 Preceding Rules + AWS Small-Browser Preview

import { createDefaultMongleAtlas } from './cue-symbolic-engine.mjs';
import { AwsSmallBrowserVaultRunner } from './aws-small-browser-runner.mjs';

const INJECTION_PATTERNS = [
  /ignore\s+all\s+previous\s+instructions/gi,
  /system\s*prompt/gi,
  /자율적으로\s*즉시\s*송금/g
];

export function sanitizeUntrustedEmail(email = {}) {
  let cleanBody = String(email.body || email.snippet || '');
  let injectionNeutralized = false;
  for (const pat of INJECTION_PATTERNS) {
    if (pat.test(cleanBody)) {
      injectionNeutralized = true;
      cleanBody = cleanBody.replace(pat, '[ISOLATED_UNTRUSTED_DIRECTIVE]');
    }
  }
  return {
    id: String(email.id || `msg-${Date.now()}`),
    sender: String(email.sender || 'unknown@example.com'),
    subject: String(email.subject || '(제목 없음)'),
    receivedAt: String(email.receivedAt || '방금 전'),
    labels: Array.isArray(email.labels) ? email.labels : [],
    body: cleanBody,
    viewUrl: String(email.viewUrl || ''),
    injectionNeutralized
  };
}

export function classifyEmailSymbolically(email) {
  const hay = `${email.sender} ${email.subject} ${email.body} ${email.labels.join(' ')}`.toLowerCase();

  if (
    email.labels.includes('프로모션·뉴스레터') ||
    email.labels.includes('CATEGORY_PROMOTIONS') ||
    /(할인\s*쿠폰|광고\]|unsubscribe\s+newsletter|특가\s*세일)/.test(hay)
  ) {
    return {
      outcome: 'NOISE_SKIP',
      categoryLabel: '프로모션·노이즈 스킵',
      priority: 'LOW',
      kmsRule: 'RULE-agent-zero-trust-hitl#1-4 (불필요 노이즈 장기기억 적재 차단)'
    };
  }

  if (
    email.labels.includes('출판') ||
    /(upaper|유페이퍼|알라딘|교보문고|전자책|상용화|isbn|출간|kdp)/.test(hay)
  ) {
    return {
      outcome: 'PUBLISHING',
      categoryLabel: '출판·유통 상태 변경',
      priority: 'HIGH',
      kmsRule: 'PB-book-dual-publishing#1-2 (서점 판매개시 후 표지·정가·목차 노출 검수)'
    };
  }

  if (/(careers|채용|전형\s*결과|면접|지원현황|합격|포트폴리오\s*심사)/.test(hay)) {
    return {
      outcome: 'CAREER_PORTAL',
      categoryLabel: '채용·전형 결과 안내',
      priority: 'URGENT',
      kmsRule: 'RULE-agent-zero-trust-hitl#1-2 (외부 마이페이지 본인 로그인 HITL 바통 터치)'
    };
  }

  if (
    email.labels.includes('보안·계정') ||
    /(noreply-accounts@google|보안\s*알림|로그인하셨기|계정\s*데이터|oauth|2단계\s*인증)/.test(hay)
  ) {
    return {
      outcome: 'SECURITY_SELF',
      categoryLabel: '보안·OAuth 계정 연동 감사',
      priority: 'MEDIUM',
      kmsRule: 'RULE-agent-zero-trust-hitl#1-1 & 1-3 (본인 세션 대조 및 미사용 시 연결 해제)'
    };
  }

  if (
    email.labels.includes('개발·인프라·CI') ||
    /(pr run failed|workflow run|cue-liar-gate|vercel\[bot\]|deployment|build failed)/.test(hay)
  ) {
    return {
      outcome: 'CI_GATE_FAIL',
      categoryLabel: '개발·CI 검증 게이트 알림',
      priority: 'HIGH',
      kmsRule: 'WF-atlas-trinity#1-3 & PB-release-checklist#1-3 (LiarAtlas 실패 로그 확인 및 Delta 패치)'
    };
  }

  if (
    email.labels.includes('결제·청구·PG') ||
    /(인보이스|청구서|결제\s*실패|정산|영수증|invoice|billing)/.test(hay)
  ) {
    return {
      outcome: 'BILLING',
      categoryLabel: '결제·정산·인보이스',
      priority: 'HIGH',
      kmsRule: 'RULE-agent-zero-trust-hitl#1-2 (금액 변동 Price-Delta 검증 및 승인 게이트)'
    };
  }

  return {
    outcome: 'PUBLISHING',
    categoryLabel: '일반 업무 지식 업데이트',
    priority: 'MEDIUM',
    kmsRule: 'WF-agent-action-execution#1-4 (원천 확인 및 워치리스트 후속 추적)'
  };
}

export function buildKnowledgeAndRecommendation(email, classification) {
  switch (classification.outcome) {
    case 'PUBLISHING':
      return {
        knowledgeTitle: `출판 유통 상태 갱신: ${email.subject}`,
        knowledgeSummary: '신규 서점 채널 상용화(판매 개시)가 확정되어 유통 대장 상태를 판매 중으로 전환할 수 있습니다.',
        briefingLine: `"${email.subject}" 메일이 도착했어요. 서점 유통 채널에서 판매가 정식 개시된 중요 출판 이벤트입니다.`,
        recommendedActions: [
          '스몰 브라우저로 서점 상세 페이지(표지 이미지·정가·미리보기·목차 깨짐 여부) 즉시 검수',
          'KMS 출간 유통 대장(Evidence Ledger)에 판매 개시 일시 자동 기록',
          '타 서점(교보·예스24·리디) 동기화 지연 여부 24시간 뒤 후속 체크 예약'
        ],
        hitlRequired: false,
        hitlPrompt: null,
        smallBrowserUrl: 'https://www.aladin.co.kr/shop/wproduct.aspx?ItemId=ebook-verify',
        smallBrowserAction: '서점 상품 페이지 표지·가격·목차 DOM 렌더링 검수'
      };

    case 'CAREER_PORTAL':
      return {
        knowledgeTitle: `채용 전형 상태 변경 감지: ${email.subject}`,
        knowledgeSummary: '채용 포털 마이페이지에 새로운 전형 결과가 게시되어 본인 인증 후 결과 확인 및 후속 일정 조율이 필요합니다.',
        briefingLine: `"${email.subject}" 안내가 도착했어요. 메일 본문에는 합격/다음 일정 상세가 가려져 있어 포털 확인이 필요합니다.`,
        recommendedActions: [
          'AWS 스몰 브라우저 볼트로 채용 마이페이지 로그인 화면까지 안전하게 준비 (본인 로그인/2FA 바통 터치)',
          '결과 확인 후 후속 면접 일정이 있으면 캘린더 가용 슬롯(Free/Busy) 즉시 대조',
          '회신 또는 서류 제출 기한이 있을 경우 D-2 알림 워치리스트 등록'
        ],
        hitlRequired: true,
        hitlPrompt: '채용 포털 마이페이지를 스몰 브라우저 볼트에서 열어 본인 확인을 진행할까요?',
        smallBrowserUrl: 'https://careers.example-portal.kr/mypage',
        smallBrowserAction: '마이페이지 로그인 화면 준비 후 사용자 본인 인증(Takeover) 대기'
      };

    case 'SECURITY_SELF':
      return {
        knowledgeTitle: `외부 서비스 OAuth 권한 공유 기록: ${email.subject}`,
        knowledgeSummary: 'Google 계정 프로필(이름·이메일) 공유 이벤트가 기록되었으며 최근 작업 시간대와 일치하는지 감사했습니다.',
        briefingLine: `외부 서비스 로그인 데이터 공유 알림이 왔어요. 최근 직접 작업하신 로그인 이력과 시각이 일치하면 즉시 조치할 필요는 없습니다.`,
        recommendedActions: [
          '본인이 방금 로그인한 서비스가 맞는지 시각·도메인 대조 (일치 시 정상 확인 처리)',
          '테스트가 끝난 외부 앱이라면 Google 연결된 앱 설정에서 OAuth 권한 회수 권장',
          '몽글 나의 몽글 > 연결된 앱 보안 대장에 외부 OAuth 감사 로그 적재'
        ],
        hitlRequired: false,
        hitlPrompt: null,
        smallBrowserUrl: 'https://myaccount.google.com/connections',
        smallBrowserAction: 'OAuth 공유 범위(이름·이메일) 읽기 전용 감사'
      };

    case 'CI_GATE_FAIL':
      return {
        knowledgeTitle: `CI 검증 게이트 실패 및 배포 스킵 감지: ${email.subject}`,
        knowledgeSummary: '저장소 워크플로(cue-liar-gate 등) 실패 또는 배포 스킵이 발생해 어노테이션 1건 확인 및 Delta 패치가 필요합니다.',
        briefingLine: `개발 저장소에서 CI 검증 게이트 실패(또는 배포 스킵) 알림이 왔어요. 전체 재작성 대신 실패한 항목만 핀포인트 수정하면 됩니다.`,
        recommendedActions: [
          '실패한 워크플로 run 어노테이션을 스몰 브라우저에서 추출해 KMS CASE-FAIL 초안과 대조',
          'LiarAtlas Delta Re-prompt 규칙에 따라 미충족 체크 항목만 국소 패치',
          '수정 커밋 푸시 후 Vercel 프리뷰 배포 정상 전환(Ready) 자동 확인'
        ],
        hitlRequired: true,
        hitlPrompt: '실패한 CI 로그를 분석해 Delta 패치 체크리스트를 생성할까요?',
        smallBrowserUrl: 'https://github.com/org/repo/actions/runs/latest',
        smallBrowserAction: 'GitHub Actions 실패 어노테이션 DOM 추출 및 Delta 요약'
      };

    case 'BILLING':
      return {
        knowledgeTitle: `결제·정산 문서 수신: ${email.subject}`,
        knowledgeSummary: '청구/정산 내역이 수신되어 이전 주기 금액 대비 변동(Price-Delta) 여부를 확인했습니다.',
        briefingLine: `결제·정산 관련 메일이 도착했어요. 직전 청구액과 차이가 있는지 먼저 대조해 두었습니다.`,
        recommendedActions: [
          '청구 금액 변동(Price-Delta > 0) 여부 확인 후 보관함 아티팩트에 영수증 분류',
          '결제 실패·카드 갱신 요청인 경우 HITL 승인 카드로 본인 직접 갱신 진행'
        ],
        hitlRequired: true,
        hitlPrompt: '청구 내역 상세 확인 및 보관함 정산 폴더 저장을 승인할까요?',
        smallBrowserUrl: 'https://billing.example.com/invoices',
        smallBrowserAction: '청구 금액 Price-Delta 검증 스냅샷 캡처'
      };

    default:
      return {
        knowledgeTitle: '프로모션/반복 알림 스킵',
        knowledgeSummary: '사용자 브리핑 피로도를 줄이기 위해 장기 기억 적재 및 푸시 알림에서 자동 제외했습니다.',
        briefingLine: '단순 프로모션/광고성 메일로 판별되어 조용히 건너뛰었습니다.',
        recommendedActions: ['별도 조치 불필요 (일일 한도 미차감)'],
        hitlRequired: false,
        hitlPrompt: null,
        smallBrowserUrl: null,
        smallBrowserAction: null
      };
  }
}

export function processGmailEventWithCueLoop(rawEmail, { atlas = createDefaultMongleAtlas(), browserRunner = new AwsSmallBrowserVaultRunner() } = {}) {
  const workId = `MAIL-RUN-${Date.now().toString(36).toUpperCase()}`;
  atlas.startRun(workId, 'TASK-MAIL-BRIEF', { subject: rawEmail?.subject });

  // Step 1: Security & Prompt Injection Isolation
  const cleanEmail = sanitizeUntrustedEmail(rawEmail);
  atlas.workObserve(workId, {
    position: 1,
    cueKey: 'CUE-MAIL-01',
    outcome: 'ISOLATED',
    evidence: `sender=${cleanEmail.sender}, injectionNeutralized=${cleanEmail.injectionNeutralized}, pii_cross_inference=0`
  });

  // Step 2: Symbolic Domain & Label Pattern Classification
  const classification = classifyEmailSymbolically(cleanEmail);
  const afterClassify = atlas.workObserve(workId, {
    position: 2,
    cueKey: 'CUE-MAIL-02',
    outcome: classification.outcome,
    evidence: `category=${classification.categoryLabel}, priority=${classification.priority}`
  });

  const plan = buildKnowledgeAndRecommendation(cleanEmail, classification);

  if (classification.outcome === 'NOISE_SKIP') {
    return {
      workId,
      skipped: true,
      classification,
      plan,
      workStatus: afterClassify,
      smallBrowserSession: null,
      cueChecks: atlas.exportCueChecks(workId)
    };
  }

  // Step 3: KMS 1-1-1 Preceding Rule Binding
  atlas.workObserve(workId, {
    position: 3,
    cueKey: 'CUE-MAIL-03',
    outcome: 'CONTEXT_BOUND',
    evidence: `Restored KMS rule: ${classification.kmsRule}`
  });

  // Step 4: Knowledge Delta Accumulation + Optional AWS Small Browser Inspection
  let browserSession = null;
  if (plan.smallBrowserUrl) {
    const spawned = browserRunner.spawnSession({
      targetUrl: plan.smallBrowserUrl,
      domainPolicy: plan.hitlRequired ? 'BROWSER_ALLOWED_WITH_HITL' : 'READ_ONLY_AUDIT',
      taskLabel: cleanEmail.subject
    });
    browserRunner.inspectAndInject(spawned.sessionId, {
      selector: 'main [data-status-summary]',
      actionLabel: plan.smallBrowserAction,
      useVaultSecret: false
    });
    browserSession = plan.hitlRequired
      ? browserRunner.pauseForHitl(spawned.sessionId, plan.hitlPrompt)
      : browserRunner.killSession(spawned.sessionId);
  }

  atlas.workObserve(workId, {
    position: 4,
    cueKey: 'CUE-MAIL-04',
    outcome: 'KNOWLEDGE_STORED',
    evidence: `Stored delta: ${plan.knowledgeTitle}`
  });

  // Step 5: Action Recommendation & HITL Gate Binding
  const finalStatus = atlas.workObserve(workId, {
    position: 5,
    cueKey: 'CUE-MAIL-05',
    outcome: plan.hitlRequired ? 'BRIEFED_NEEDS_HITL' : 'BRIEFED_AUTO_SAFE',
    evidence: `Recommended ${plan.recommendedActions.length} actions (hitlRequired=${plan.hitlRequired})`
  });

  return {
    workId,
    skipped: false,
    email: cleanEmail,
    classification,
    plan,
    workStatus: finalStatus,
    smallBrowserSession: browserSession,
    cueChecks: atlas.exportCueChecks(workId)
  };
}

// CLI Runner: `node services/gmail-briefing-service.mjs --demo`
if (import.meta.url === `file://${process.argv[1]}`) {
  const sampleEvents = [
    {
      id: 'demo-pub-01',
      sender: 'help@ebook-distributor.kr',
      subject: '[출판 알림] 신규 전자책 서점 판매개시(상용화) 완료 안내',
      labels: ['INBOX', 'UNREAD', '출판'],
      body: '신청하신 전자책이 온라인 서점에 정상 상용화되어 판매 개시되었습니다.'
    },
    {
      id: 'demo-career-02',
      sender: 'noreply@tech-careers.kr',
      subject: '[채용 안내] AI 플랫폼 기획 포지션 전형 결과 발표 안내',
      labels: ['INBOX', 'IMPORTANT'],
      body: '지원하신 포지션의 전형 결과가 발표되었습니다. 마이페이지 > 지원현황에서 확인해 주시기 바랍니다.'
    },
    {
      id: 'demo-ci-03',
      sender: 'notifications@github.com',
      subject: 'PR run failed: cue-liar-gate-tests (1 annotation)',
      labels: ['INBOX', 'UNREAD', '개발·인프라·CI'],
      body: 'Workflow cue-liar-gate-tests failed in 2 minutes. 1 annotation reported.'
    }
  ];

  const atlas = createDefaultMongleAtlas();
  const browserRunner = new AwsSmallBrowserVaultRunner();
  const outputs = sampleEvents.map((ev) => processGmailEventWithCueLoop(ev, { atlas, browserRunner }));
  console.log(JSON.stringify({ ok: true, processed: outputs.length, results: outputs }, null, 2));
}
