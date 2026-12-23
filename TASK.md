# TASK.md — MONGLE 서비스 모듈 구축 마스터 체크리스트

- [x] 프로젝트 비전 및 5대 기둥 수립: `GOAL.md`
- [x] 절차기억 연동 단계별 로드맵 수립: `ROADMAP.md`
- [x] CueAtlas 심볼로직 절차기억 런타임 엔진(초성 탐색·바이트 예산·체크포인트) 구현: `services/cue-symbolic-engine.mjs`
- [x] AWS 콘솔 스몰 브라우저 볼트(Bolt × Vault) 격리 세션 러너 구현: `services/aws-small-browser-runner.mjs`
- [x] 구글 메일 이벤트 지식 추출 및 조치 추천 5단계 서비스 구현: `services/gmail-briefing-service.mjs`
- [x] 개인별 맥락 기억 및 기억 연동 자연어 스케줄러 구현: `services/personal-memory-scheduler.mjs`, `api/memory-schedule.mjs`
- [x] Vercel 서버리스 API 엔드포인트 및 배포 설정 구축: `api/briefing.mjs`, `api/cue-loop.mjs`, `vercel.json`
- [x] 심볼로직 루프 및 스몰 브라우저 자동 검증 테스트(5/5) 통과: `tests/symbolic-loop.test.mjs`
- [x] 데스크톱 Juice 보드 + 모바일 5탭 + CueAtlas/스몰 브라우저 라이브 콘솔 통합 웹앱: `public/index.html`, `design/index.html`
- [x] KMS Atlas 지식 전자사전 및 LiarAtlas 독립 게이트 PASS 검증: `KMS/docs/index.html`, `KMS/docs/agent/CAG_CORE.md`
