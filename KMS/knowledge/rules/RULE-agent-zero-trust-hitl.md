---
id: RULE-agent-zero-trust-hitl
title: "실행형 AI 에이전트 Zero-Trust 금고 격리 및 HITL 사전 승인 절대 규칙"
kind: rule
project: pickle-next
stage: foundation
occurred_at: 2026-12-23 17:58
valid_from: 2026-12-23
valid_to: null
superseded_by: null
status: active
foundation: true
git_commit: ""
tags: [pickle-next, security, tee, vault, hitl, zero-trust, privacy]
edges:
  - kind: requires
    to: RULE-core-engineering
    note: "코어 시크릿 보호 및 프롬프트 인젝션 데이터 격리 원칙 상속"
  - kind: prevents
    to: CASE-FAIL-002
    note: "미승인 외부 발신 및 과잉 개인정보 추론 사고를 시스템 레벨에서 차단"
---

# 1. 실행형 AI 에이전트 Zero-Trust & HITL 절대 규칙

피클(`pickle.com/ko`)과 같이 사용자 계정·결제·전화를 위임받아 실제 외부 행동을 수행하는 에이전트가 절대 위반할 수 없는 보안 및 인간 통제(Human-in-the-Loop) 헌법입니다.

## 1-1. 보안 점검: 단말 로컬 열쇠 암호화 금고 및 TEE 엔클레이브 격리
- 사용자의 외부 사이트 비밀번호와 결제 카드 번호는 반드시 **휴대폰 단말(Secure Enclave / Keystore)에서 생성한 열쇠**로 암호화하여 금고(Vault)에 보관합니다.
- 복호화 열쇠는 일반 애플리케이션 서버나 LLM 추론 파이프라인에 절대 전달하지 않으며, 로그인·결제 실행 시점에만 봉인된 신뢰실행환경(AWS Nitro Enclaves 등 TEE) 내부로 제한 시간 대여합니다.
- TEE가 사이트 입력란에 값을 주입한 뒤 에이전트가 돌려받는 DOM·스크린샷·로그에서는 민감 필드를 100% 마스킹하며, 운영자 디버그 화면에서도 열람이 불가능해야 합니다.

## 1-2. 불가역 외부 행동(결제·전화·메시지) HITL 사전 승인 게이트
- 결제, 예약 확정, 외부 전화 발신, SMS·이메일·메신저 전송 등 되돌리기 어려운 단계는 기본값(`Lv.1 엄격 통제`)으로 반드시 **사용자 사전 승인 카드**를 통과해야만 실행됩니다.
- 결제 직전 최종 청구 금액이 초기 브리핑 금액보다 1원이라도 증가하면(`Price-Delta > 0`), 자동 진행을 즉시 동결하고 인상된 차액을 명시하여 재승인을 받아야 합니다.
- PASS 본인인증, 간편결제 비밀번호, 카드사 ARS 인증은 에이전트가 대리 우회하지 않고 채팅 내 인앱 인증 카드로 사용자가 직접 수행합니다.

## 1-3. 연결 해제 시 원격 세션 완전 파기 및 민감 문서 Zero-Retention
- 사용자가 외부 서비스 연결을 끊으면 금고 내 자격증명 삭제와 동시에 **클라우드 브라우저 컨테이너에 남아 있는 로그인 쿠키와 세션 토큰을 즉시 강제 종료(`Session Kill`)**합니다.
- 정부24 주민등록등본 등 민감 PDF 문서는 보관함 내 **원클릭 즉시 영구 삭제** 버튼을 기본 제공하고, 기본 24시간 경과 시 서버에서 자동 영구 파기합니다.

## 1-4. 최소 권한 스코프 및 과잉 가족·사생활 추론 금지
- 메일·캘린더·연락처 연동 시 사용자가 위임한 작업 목적 외의 가족관계, 자녀 신상, 금융 내역을 교차 추론하여 장기 기억(Memory)에 적재하지 않습니다.
- 에이전트 간(A2A) 약속 조율 시에는 일정 제목·참석자 원문을 숨기고 비식별 가용 시간 슬롯(`Free/Busy`)만 교환합니다.
