---
id: STORY-005
title: "CueAtlas 심볼로직 루프, Gmail 이벤트 지식 브리핑, AWS 스몰 브라우저 볼트(Bolt×Vault) 통합 구축"
kind: story
project: pickle-next
stage: implementation
occurred_at: 2026-12-23 18:49
valid_from: 2026-12-23
valid_to: null
superseded_by: null
status: active
foundation: false
git_commit: ""
tags: [pickle-next, cue-atlas, gmail, small-browser, bolt, vault, vercel]
edges:
  - kind: cites
    to: WF-cue-symbolic-gmail-briefing
    note: "5단계 심볼로직 이메일 지식 브리핑 루프를 Node.js 서비스 및 웹 콘솔로 실구현"
  - kind: cites
    to: RULE-agent-zero-trust-hitl
    note: "AWS 스몰 브라우저 볼트 마스킹 주입 및 포털 Takeover/Session Kill 반영"
---

# 1. 작업 스토리: 절차기억 심볼로직 엔진 및 첫 번째 실전 서비스(Gmail 브리핑 + 스몰 브라우저 볼트) 구축

## 1-1. 배경 및 핵심 착안점
- 매번 새 세션마다 절차를 다시 프롬프트로 설명하는 기억 상실 문제를 해결하기 위해 `CueAtlas`의 심볼로직 구조(`Cue` 고정 키, `Route` 결과 분기, 한글 초성 탐색, UTF-8 바이트 예산 조회, `Run` 체크포인트)를 서비스 코어 런타임으로 채택했습니다.
- 또한 클라우드 에이전트가 실제로 작동할 때 AWS 콘솔 기반의 경량 **스몰 브라우저(Small Browser)**가 마치 **볼트(Bolt 라이브 작업창 × Vault 암호화 금고)**처럼 옆에 뜨면서 DOM을 탐색·주입하고 승인을 받는 아키텍처를 결합했습니다.

## 1-2. 구현 결정 및 모듈 구성
- `services/cue-symbolic-engine.mjs`: 초성(`ㅁㅇㅂㄹㅍ`, `ㅅㅁㅂㄹㅇㅈ`) 탐색과 `--outcome` 기반 상태 전이, 로드맵 자동 진행, `cue-checks.json` 증적 출력을 지원하는 무의존성 ESM 심볼릭 엔진 구축.
- `services/gmail-briefing-service.mjs` & `services/aws-small-browser-runner.mjs`: 수신 메일 인젝션 격리 -> 도메인 심볼 분류 -> KMS 1-1-1 규칙 복원 -> AWS 스몰 브라우저 볼트 스테이징 -> 맞춤 조치 추천 브리핑 파이프라인 완성.
- `vercel.json` & `api/*.mjs`: GitHub(`jaeyong-planner`) 푸시 즉시 Vercel 서버리스 API와 정적 웹앱·KMS 전자사전이 함께 배포되는 프로덕션 구조 완성.

## 1-3. 검증 결과
- `tests/symbolic-loop.test.mjs` 5개 자동 검증 시나리오(초성 탐색, 바이트 예산, 출판 상용화 루프, 채용 포털 HITL 스몰 브라우저 일시정지, 광고 노이즈 조기 종료) 100% 통과.
- `LiarAtlas` 독립 검증 게이트 `gate_status: PASS` 및 `findings_count: 0` 확인.

## 1-4. 다음 단계 확장 포인트
- 두 번째 서비스 모듈로 캘린더 가용 시간(`Free/Busy`) 연동 A2A 약속 조율과 스몰 브라우저 실시간 예약 폼 바통 터치를 동일한 CueAtlas `Route` 위에 확장합니다.
