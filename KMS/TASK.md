# TASK.md — MONGLE (Pickle-Next) KMS Atlas & Service Implementation Verification Plan

- **Project ID**: `pickle-next`
- **Verification Engine**: `LiarAtlas + KMS Atlas Independent Verification Gate`

## Deliverables & Knowledge Verification Checklist

- [x] 프로젝트 비전·북극성 지표·5대 아키텍처 정의서 수립: `../GOAL.md`
- [x] Phase 0~4 절차기억 연동 구축 로드맵 수립: `../ROADMAP.md`
- [x] 에픽별 마스터 실행 태스크 체크리스트 수립: `../TASK.md`
- [x] CueAtlas 심볼로직 절차기억 런타임 엔진 구현: `../services/cue-symbolic-engine.mjs`
- [x] AWS 콘솔 스몰 브라우저 볼트(Bolt × Vault) 격리 러너 구현: `../services/aws-small-browser-runner.mjs`
- [x] 구글 메일 이벤트 지식 브리핑 및 조치 추천 서비스 구현: `../services/gmail-briefing-service.mjs`
- [x] 개인별 맥락 기억 저장소 및 자연어 기억 기반 스케줄러(08:00 브리핑 등) 구현: `../services/personal-memory-scheduler.mjs`, `../api/memory-schedule.mjs`
- [x] Vercel 서버리스 API 및 프로덕션 배포 매니페스트 구축: `../api/briefing.mjs`, `../api/cue-loop.mjs`, `../vercel.json`, `../package.json`, `../deploy-github-vercel.ps1`
- [x] 심볼로직 루프 및 스몰 브라우저 자동 테스트 구축: `../tests/symbolic-loop.test.mjs`
- [x] tryjuice.ai/favorites + 모바일 5탭 + CueAtlas 스몰 브라우저 콘솔 웹앱 구축: `../design/index.html`, `../public/index.html`
- [x] 덩어리감 있는 3D 캐릭터 4종 로컬 에셋 구축: `../assets/characters/mongle-hero-core.jpg`, `../assets/characters/mongle-vault-key.jpg`, `../assets/characters/mongle-voice-call.jpg`, `../assets/characters/mongle-cloud-browser.jpg`
- [x] 실행형 AI 에이전트 Zero-Trust & HITL 절대 규칙 지식화: `knowledge/rules/RULE-agent-zero-trust-hitl.md`
- [x] 3-Tier 하이브리드 위임 실행 및 AI 전화·브라우저 표준 워크플로 지식화: `knowledge/workflows/WF-agent-action-execution.md`
- [x] CueAtlas 심볼로직 Gmail 브리핑 & AWS 스몰 브라우저 볼트 워크플로 지식화: `knowledge/workflows/WF-cue-symbolic-gmail-briefing.md`
- [x] 외부 플랫폼 약관 마찰 방지 및 공식 MCP 연동 플레이북 지식화: `knowledge/workflows/PB-platform-partnership-compliance.md`
- [x] 아키텍처·디자인·로드맵·심볼로직 구현 스토리 기록: `knowledge/stories/STORY-002-pickle-service-architecture-and-goal.md`, `knowledge/stories/STORY-003-juice-favorites-ui-and-chunky-3d-identity.md`, `knowledge/stories/STORY-004-phased-roadmap-and-unit-economics.md`, `knowledge/stories/STORY-005-cueatlas-symbolic-loop-and-aws-small-browser.md`
- [x] 시장 선례 실패 포스트모템 및 TEE+HITL 성공 패턴·용어사전 기록: `knowledge/cases/failure/CASE-FAIL-002-unapproved-call-and-platform-block.md`, `knowledge/cases/success/CASE-OK-002-enclave-vault-and-hitl-checkout.md`, `knowledge/glossary/TERM-pickle-agent-glossary.md`
- [x] KMS Atlas 살아있는 HTML 지식 전자사전 및 CAG_CORE 스냅샷 컴파일: `docs/index.html`, `docs/agent/CAG_CORE.md`, `docs/agent/foundation-pack.json`
