# GOAL.md — MONGLE (몽글): CueAtlas 절차기억 심볼로직 & AWS 스몰 브라우저 볼트 실행형 AI 에이전트

## 1. 제품 비전 및 핵심 정체성
- **한 줄 정의**: 대화가 끝나도 절차를 잊지 않는 **CueAtlas 심볼로직 절차기억(`Cue -> Route -> Task -> Run`)** 위에, **이벤트 기반 Gmail 지식 브리핑**과 **AWS 격리 스몰 브라우저 볼트(Bolt × Vault)**를 결합한 나만의 실행형 AI 에이전트.
- **디자인 & 브랜드**: `tryjuice.ai/favorites` 다크 레일 감성 + 모바일 5탭 네이티브 앱 셸 + 무광 세라믹·바이닐 물성의 덩어리감 있는 3D 캐릭터 **몽글(Mongle)**.

## 2. 북극성 지표 (North Star Metrics)
1. **주간 자율 브리핑·위임 완수 건수 (Weekly Verified Actions)**: 사용자당 주 12건 이상
2. **절차기억 재사용 인계 정확도 (Cue Handoff Precision)**: 반복 업무 다음 단계(`next_step` + `criterion`) 매칭 95%+
3. **민감정보 LLM/로그 유출 건수**: **0건** (단말 키 암호화 볼트 + AWS Nitro 스몰 브라우저 마스킹 직접 주입)
4. **불가역 외부 행동 HITL 사전 승인 준수율**: **100%** (결제·포털 로그인·외부 발신 전 반드시 사용자 승인)

## 3. 5대 핵심 아키텍처 기둥
1. **CueAtlas 심볼로직 절차기억 엔진 (`services/cue-symbolic-engine.mjs`)**: 고정 키(`[[CUE-*]]`), 결과 분기(`--outcome` / `--required-outcome`), 한글 초성 검색(`ㅁㅇㅂㄹㅍ`, `ㅅㅁㅂㄹㅇㅈ`), UTF-8 바이트 예산 조회 및 `cue-checks.json` 증적 기록.
2. **Gmail 이벤트 지식화 & 조치 추천 루프 (`services/gmail-briefing-service.mjs`)**: 신규 메일 수신 시 인젝션 격리 -> 도메인 심볼 분류 -> KMS `1-1-1` 선행 규칙 결합 -> 지식 델타 적재 -> 맞춤 조치 추천.
3. **AWS 콘솔 스몰 브라우저 볼트 러너 (`services/aws-small-browser-runner.mjs`)**: Bolt처럼 작업 옆에 즉시 뜨는 경량 격리 마이크로VM 브라우저 뷰포트 + TEE 볼트 마스킹 자격증명 주입 + 작업 종료 즉시 `Session Kill`.
4. **KMS Atlas 살아있는 지식 전자사전 (`KMS/docs/index.html` & `CAG_CORE.md`)**: 생활어-정규개념 브리지 및 1-1~1-3 선행 맥락 자동 복원.
5. **LiarAtlas 독립 검증 게이트 (`KMS/TASK.md` & `npm run verify:all`)**: 실제 산출물, 스텁/TODO 0건, 시크릿 0건, 단위 테스트 통과를 독립 감사.
