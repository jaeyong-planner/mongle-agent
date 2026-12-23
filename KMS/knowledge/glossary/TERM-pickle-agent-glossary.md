---
id: TERM-pickle-agent-glossary
title: "몽글 (Pickle-Next) 실행형 AI 에이전트 핵심 용어 사전"
kind: glossary
project: pickle-next
stage: reference
occurred_at: 2026-12-23 18:06
valid_from: 2026-12-23
valid_to: null
superseded_by: null
status: active
foundation: false
git_commit: ""
tags: [pickle-next, glossary, terms, tee, hitl, a2a, juice-ui]
edges:
  - kind: cites
    to: RULE-agent-zero-trust-hitl
    note: "보안 및 통제 핵심 용어 정의 기준"
---

# 1. 실행형 AI 에이전트 핵심 용어 사전

이 문서는 `T(용어사전)` 정책이 적용되어 개별 용어 검색 시 인접 용어 오염 없이 해당 용어 정의만 정확히 반환합니다.

## 1-1. 용어 사전: 단말 열쇠 TEE 금고 (Device-Key TEE Vault)
사용자의 비밀번호와 카드 번호를 휴대폰 내부 열쇠로 암호화해 보관하고, 로그인·결제 순간에만 신뢰실행환경(AWS Nitro Enclaves 등 TEE) 내부에서 대상 입력란에 직접 주입하여 AI 모델과 운영자조차 평문을 볼 수 없게 격리한 보안 저장소입니다.

## 1-2. 용어 사전: 3-Tier 하이브리드 실행 라우터 (3-Tier Hybrid Router)
외부 작업 수행 시 1순위 공식 OAuth/MCP 제휴 API, 2순위 이용자 동의 기반 격리 클라우드 브라우저, 3순위 신원 고지 실시간 AI 음성 전화 순으로 최적 경로를 자동 선택해 플랫폼 차단 마찰과 비용을 최소화하는 라우팅 엔진입니다.

## 1-3. 용어 사전: Price-Delta Freeze (금액 변동 즉시 동결 가드)
결제 직전 화면의 최종 청구 금액이 사용자에게 사전 브리핑한 금액보다 단 1원이라도 늘어났을 때 자동 결제를 즉시 멈추고 인상 내역을 다시 보여 주어 재승인을 받는 소비자 보호 장치입니다.

## 1-4. 용어 사전: Scoped A2A (최소 권한 에이전트 간 약속 조율)
지인의 AI 에이전트와 내 에이전트가 대화해 약속 시간·장소를 잡을 때, 메일 원문이나 가족 정보 접근을 차단하고 비식별 가용 시간대(`Free/Busy`)와 선호 지역만 교환하는 프라이버시 보호형 소셜 프로토콜입니다.

## 1-5. 용어 사전: 한도 초기화 티켓 (Daily Quota Reset Ticket)
매일 새벽 04:00 KST에 자동 초기화되는 일일 무료 실행 한도를 당일 모두 소진했을 때, 이미 사용한 양을 0%로 되돌려 즉시 작업을 이어갈 수 있게 해 주는 바이럴·마이크로 과금 아이템입니다.
