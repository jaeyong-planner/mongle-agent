---
id: STORY-002
title: "피클(pickle.com/ko) 벤치마킹 심층 분석 및 차세대 실행형 에이전트 몽글 GOAL 수립"
kind: story
project: pickle-next
stage: planning
occurred_at: 2026-12-23 18:01
valid_from: 2026-12-23
valid_to: null
superseded_by: null
status: active
foundation: false
git_commit: ""
tags: [pickle-next, benchmark, pickle, goal, architecture, adr]
edges:
  - kind: cites
    to: RULE-agent-zero-trust-hitl
    note: "피클 보안 구조(단말 금고 + Nitro Enclave)와 개선 과제를 절대 규칙으로 명문화"
  - kind: cites
    to: WF-agent-action-execution
    note: "피클의 위임 경험(클라우드 브라우저 + 대신 전화 + A2A)을 표준 워크플로로 확장"
---

# 1. 작업 스토리: 피클 벤치마킹 및 차세대 아키텍처 의사결정

## 1-1. 배경 및 벤치마크 분석 (`pickle.com/ko`)
- 2026년 11~12월 한국 앱스토어 생산성 1위 및 DAU 120만~150만 명을 기록한 `피클(Pickle, Inc.)`은 "프롬프트 설계 없이 말로 시키면 일을 끝내는 위임 경험"으로 일반 대중 시장의 폭발적 수요를 증명했습니다.
- 피클의 핵심 작동 원리는 휴대폰 로컬 앱 조작이 아니라 **(1) 격리된 클라우드 브라우저 대리 조작, (2) 휴대폰 암호화 금고 + AWS Nitro Enclaves(TEE) 기반 자격증명 보호, (3) AI 음성 대신 전화 및 실시간 텍스트 중계, (4) 지인 피클끼리 약속 조율(A2A), (5) 한국 무료 + 새벽 04:00 한도 초기화 & 초대 티켓 바이럴**로 요약됩니다.

## 1-2. 의사결정 및 차별화 옵션 비교
- **옵션 A (단순 클라우드 브라우저 복제)**: 초기 구현은 빠르나 대형 플랫폼 차단 마찰과 토큰·컨테이너 비용 폭증을 그대로 겪게 됩니다.
- **옵션 B (공식 API 연동만 지원)**: 차단 마찰은 없으나 제휴 전까지 동네 식당·중소 쇼핑몰 등 일상 롱테일 업무를 전혀 처리하지 못합니다.
- **최종 선택 (옵션 C — 3-Tier 하이브리드 라우터 + Zero-Trust HITL 기본값)**:
  1. 대형 포털·교통·커머스는 공식 MCP/OAuth 및 인앱 딥링크 핸드오프로 마찰을 제거하고,
  2. 중소 웹 서비스는 TEE 금고 기반 격리 클라우드 브라우저로 수행하며,
  3. 오프라인 매장·고객센터는 신원 고지 AI 음성 전화로 완결하는 3-Tier 구조를 채택했습니다.

## 1-3. 검증 결과 및 산출물
- 루트 목표 정의서 `../GOAL.md`에 북극성 지표(주간 위임 완수 건수, E2E 성공률 85%+, 민감정보 노출 0건, 유료 전환율 7.5%+)와 5대 제품 기둥을 확정 기록했습니다.

## 1-4. 다음 단계로 넘길 기반지식
- 플랫폼 차단 예방 절차는 `[[PB-platform-partnership-compliance]]`에, 보안 및 결제 승인 불변 조건은 `[[RULE-agent-zero-trust-hitl]]`에 각각 `foundation: true`로 승격하여 모든 후속 스프린트에 강제 적용합니다.
