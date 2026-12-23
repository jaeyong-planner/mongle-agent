---
id: TERM-atlas-glossary
title: "KMS Atlas Core Terminology Glossary"
kind: glossary
project: my-project
stage: reference
occurred_at: 2026-12-13 10:00
valid_from: 2026-12-13
valid_to: null
superseded_by: null
status: active
foundation: false
git_commit: ""
tags: [glossary, terms, cag, cue-atlas, liar-atlas]
edges: []
---

# 1. 용어 사전

이 문서는 `T(용어사전)` 유형으로 분류되어, 특정 용어(`1-4`)가 검색되더라도 인접 용어(`1-1~1-3`)를 불필요하게 끌어오지 않고 해당 용어 카드만 정확히 반환합니다.

## 1-1. 용어 사전: CAG_CORE
모든 AI 코딩 에이전트 프롬프트 맨 앞에 한 글자도 바꾸지 않고 고정 적재하는 불변 기반지식 스냅샷(Cache-Augmented Generation Core)입니다.

## 1-2. 용어 사전: CueAtlas
AI 코딩 에이전트가 반복 업무의 절차·통과 기준·검증 증거(`cue-checks.json`)를 로컬 폴더에 저장하고 다음 세션에서 이어서 실행할 수 있게 돕는 절차적 기억 엔진입니다.

## 1-3. 용어 사전: LiarAtlas
AI의 "100% 완료" 보고를 그대로 믿지 않고, `TASK.md` 계획 명세와 실제 파일·diff·스텁·테스트 증거를 1:1 대조해 미완료 항목만 짚어 주는 독립 검증 게이트입니다.

## 1-4. 용어 사전: Preceding Context Expansion
`1-4` 실행 단계가 검색에 적중했을 때, 해당 문서의 `A~Z` 정보 유형 정책에 따라 앞선 `1-1~1-3` 준비·백업·전제 단계와 상위 헤더를 자동으로 함께 복원하는 기법입니다.
