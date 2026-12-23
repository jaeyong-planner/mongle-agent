# ROADMAP.md — 절차기억 자동 실행 기반 단계별 서비스 구축 로드맵

| 단계 | 핵심 모듈 | CueAtlas 심볼릭 Task ID | 완료 기준 (Criterion) | 현재 상태 |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 0** | 브랜드·3D 캐릭터·모바일 5탭 & Juice 데스크톱 UI | `FOUNDATION-UI` | 오프라인 단일 HTML 무결성 통과 & PII 0건 | **완료 (VERIFIED)** |
| **Phase 1** | **구글 메일 이벤트 지식 브리핑 & 조치 추천 엔진** | `TASK-MAIL-BRIEF` (`ㅁㅇㅂㄹㅍ`) | 5단계 Cue 루프 구동 + 실시간 스케줄 트리거 연동 + 단위 테스트 통과 | **구축 완료 (ACTIVE)** |
| **Phase 2** | **AWS 스몰 브라우저 볼트(Bolt × Vault) 격리 러너** | `TASK-SMALL-BROWSER` (`ㅅㅁㅂㄹㅇㅈ`) | 미니 브라우저 실시간 DOM 커서·볼트 마스킹 주입·Takeover/Session Kill 구동 | **구축 완료 (ACTIVE)** |
| **Phase 3** | 공식 OAuth/MCP 하이브리드 라우터 & 결제 Price-Delta 게이트 | `TASK-HITL-CHECKOUT` | 약관 등급별 자동 폴백 및 1원 이상 금액 변동 시 즉시 재승인 동결 | 다음 스프린트 확장 |
| **Phase 4** | 에이전트 간(A2A) 비식별 약속 조율 & 04:00 티켓 이코노믹스 | `TASK-A2A-SYNC` | Free/Busy 슬롯 교환 및 초기화 티켓·Pro 구독 정산 연동 | 프로토타입 반영 |
