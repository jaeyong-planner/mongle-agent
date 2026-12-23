---
id: CASE-OK-002
title: "성공 패턴: 단말 키 TEE 금고 + PASS·금액 변동 HITL 바통 터치 위임 아키텍처"
kind: success
project: pickle-next
stage: verification
occurred_at: 2026-12-23 18:05
valid_from: 2026-12-23
valid_to: null
superseded_by: null
status: active
foundation: false
git_commit: ""
tags: [pickle-next, success, tee, nitro-enclave, pass-auth, hitl, checkout]
edges:
  - kind: derived_from
    to: RULE-agent-zero-trust-hitl
    note: "Zero-Trust 금고 및 HITL 승인 규칙의 대표 실전 구현 패턴"
  - kind: cites
    to: WF-agent-action-execution
    note: "결제·민원·예약에서 검증된 인간-AI 협업 바통 터치 플로우"
---

# 1. 성공 케이스: 보안과 편의성을 동시에 잡는 TEE + HITL 바통 터치

## 1-1. 해결하고자 한 상황
- 한국 디지털 생활 서비스(쇼핑 최저가 결제, 정부24 민원 발급, 기차·숙소 예약)는 PASS 본인인증, 카카오페이·카드 앱 최종 비밀번호 등 강력한 본인확인 절차가 필수여서 완전 무인 자동화는 보안상 위험하고 약관에도 충돌합니다.

## 1-2. 적용한 해법
- **90%의 번거로운 탐색·폼 입력은 에이전트가, 10%의 결정적 인증·승인은 사람이 수행**하는 바통 터치 UX를 표준화했습니다.
- 비밀번호와 카드 정보는 단말 키로 암호화된 금고에서 TEE 엔클레이브를 통해서만 입력란에 주입해 LLM 노출을 원천 차단합니다.
- 주소지 변동이나 결제 금액 인상, 예약 만석 등 예외 상황 발생 시 에이전트가 임의로 추정해 밀어붙이지 않고, 즉시 현재 주소를 재확인하거나 현장 대기 가능 시간을 추가 질문해 대안 카드로 보고합니다.

## 1-3. 검증 결과 및 재사용 가치
- `../design/index.html`의 `Live Sandbox`에 식당 전화 협상, 출장 교통·숙소 예약, 정부24 등본 발급 3대 대표 HITL 바통 터치 플로우를 구현하여 직관적인 승인 UX를 검증했습니다.
