---
id: CASE-OK-001
title: "Solving Chunk Fragmentation with 1-1-1 Hierarchy & Colloquial Bridge"
kind: success
project: my-project
stage: verification
occurred_at: 2026-12-13 09:40
valid_from: 2026-12-13
valid_to: null
superseded_by: null
status: active
foundation: false
git_commit: ""
tags: [success, rag, hierarchy, colloquial, preceding-context]
edges:
  - kind: derived_from
    to: STORY-001
    note: "Zero-DB 아키텍처 설계에서 도출해 검증한 핵심 성공 패턴"
  - kind: cites
    to: PB-release-checklist
    note: "1-4 검색 시 1-1~1-3 선행 절차 자동 복원 실증 대상"
---

# 1. 성공 케이스: 선행 맥락 복원 + 생활어 브리지 결합

## 1-1. 해결하고자 한 상황
- 일반 RAG 검색에서 "배포 캐시 갱신"을 찾으면 `1-4` 절만 단독 반환되어, 정작 필수인 `1-1` 백업과 `1-2` 빌드 검증을 놓치는 문제가 잦았습니다.
- 또한 비전문가나 급한 상황에서는 "PWA service worker" 대신 "배포했는데 그대로 옛날 화면" 같은 생활어로 질문해 검색이 누락되었습니다.

## 1-2. 적용한 해법
- 마크다운 헤딩에 `1 -> 1-1 -> 1-1-1` 계층 주소를 자동 부여하고, `A~Z` 26종 정보 유형 정책(`INFO_TYPE_POLICIES`)으로 확장 여부를 선언적으로 제어했습니다.
- `P(순차절차)`, `E(장애교훈)`, `W(워크플로)` 유형은 `1-4` 적중 시 앞선 `1-1~1-3`과 부모 헤더를 자동 복원하고, 반대로 `T(용어사전)`과 `R(참조표)`은 단독 절만 반환해 토큰 낭비를 막았습니다.
- `registry/colloquial-lexicon.json`으로 2음절 이상 생활어를 정규 기술 토큰과 워크플로 심볼로 브리지했습니다.

## 1-3. 검증 결과 및 재사용 가치
- 단위 테스트(`tests/kms-atlas.test.js`)에서 `PB-release-checklist` `1-4` 적중 시 `['1', '1-1', '1-2', '1-3', '1-4']` 전체 체인이 복원되고, `TERM-atlas-glossary` `1-4` 적중 시 `['1-4']`만 정확히 반환됨을 검증했습니다.
- 어떤 도메인 프로젝트에서도 `registry/colloquial-lexicon.json`에 자기 팀의 생활어만 추가하면 즉시 동일한 품질을 얻을 수 있습니다.
