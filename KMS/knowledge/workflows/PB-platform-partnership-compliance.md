---
id: PB-platform-partnership-compliance
title: "외부 플랫폼 약관 마찰 방지 및 공식 MCP·공공 API 하이브리드 연동 플레이북"
kind: workflow
project: pickle-next
stage: architecture
occurred_at: 2026-12-23 18:00
valid_from: 2026-12-23
valid_to: null
superseded_by: null
status: active
foundation: true
git_commit: ""
tags: [pickle-next, compliance, mcp, partnership, anti-bot, public-api]
edges:
  - kind: fixes
    to: CASE-FAIL-002
    note: "무단 연동 및 매크로 약관 충돌로 인한 대형 플랫폼 차단 사태의 구조적 해결책"
  - kind: requires
    to: RULE-agent-zero-trust-hitl
    note: "제휴 및 브라우저 실행 전 과정에서 사용자 명시 위임 증적 유지"
---

# 1. 외부 플랫폼 상생 연동 및 약관 준수 플레이북

2026년 11~12월 피클 선례에서 나타난 주요 플랫폼(철도·통신 3사·포털·커머스·메신저) 접근 차단 마찰을 반복하지 않기 위한 기술·법무·제휴 표준 절차입니다.

## 1-1. 사이트별 자동화 접근 약관 및 로봇 배제 정책 사전 감사
- 신규 도메인 커넥터를 활성화하기 전에 해당 서비스의 이용약관(매크로·자동화 프로그램 금지 조항, 대리 상담 제한 규정)을 감사하여 `registry/domain-policy`에 등급(`OFFICIAL_ONLY`, `BROWSER_ALLOWED_WITH_HITL`, `VOICE_ONLY`)을 등록합니다.
- 사전 API 협의 없는 비공개 프로토콜 리버스 엔지니어링이나 캡차(CAPTCHA) 강제 우회는 절대 수행하지 않습니다.

## 1-2. Tier 1 공식 OAuth 2.1 · MCP 서버 및 공공 AI 게이트웨이 우선 연동
- 공식 제휴 API, Streamable HTTP MCP 엔드포인트, 또는 공공 서비스 개방 인터페이스(예: 공공 민원·교통 공식 연동 표준)가 제공되는 영역은 100% 공식 채널로 라우팅합니다.
- 에이전트 요청 헤더에 검증 가능한 에이전트 신원 서명(Verified Agent Signature)과 사용자 위임 토큰을 명시해 대상 사업자의 보안 관제와 투명하게 협력합니다.

## 1-3. 차단·제한 발생 시 우회 금지 및 투명한 폴백 안내
- 대상 플랫폼이 자동화 브라우저 접근을 제한한 경우 IP 우회나 지문 위조를 시도하지 않고 즉시 사용자에게 사유를 투명하게 알립니다.
- 동시에 공식 딥링크(사용자가 휴대폰 앱에서 마지막 결제만 원터치로 마치는 인앱 핸드오프) 또는 매장 직접 AI 전화 문의 채널로 매끄럽게 전환합니다.

## 1-4. 상생 CPA·트래픽 기여 리포트로 공식 파트너십 전환
- 에이전트가 창출한 실결제 거래액(GMV)과 예약 전환 지표를 가맹점·플랫폼 파트너에게 투명하게 리포팅하여 적대적 차단 관계를 공식 제휴(CPA/수수료 쉐어) 관계로 전환합니다.
