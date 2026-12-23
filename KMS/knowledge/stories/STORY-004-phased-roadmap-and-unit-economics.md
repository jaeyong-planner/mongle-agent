---
id: STORY-004
title: "Phase 0~4 구축 로드맵 및 일일 한도·티켓·구독 하이브리드 유닛 이코노믹스 설계"
kind: story
project: pickle-next
stage: planning
occurred_at: 2026-12-23 18:03
valid_from: 2026-12-23
valid_to: null
superseded_by: null
status: active
foundation: false
git_commit: ""
tags: [pickle-next, roadmap, unit-economics, monetization, quota, ticket]
edges:
  - kind: derived_from
    to: STORY-002
    note: "GOAL에서 정의한 무료 바이럴-원가 소진 딜레마 해결 로드맵"
  - kind: cites
    to: PB-platform-partnership-compliance
    note: "Phase 3 공식 MCP 전환을 통한 작업당 추론·인프라 원가 절감 반영"
---

# 1. 작업 스토리: 단계별 구축 로드맵 및 지속 가능한 수익 구조

## 1-1. 배경 및 비용 구조 문제
- 실행형 AI 에이전트는 일반 텍스트 챗봇과 달리 클라우드 브라우저 컨테이너 유지비, 멀티스텝 비전/DOM 토큰 비용, PSTN 전화 발신 통화료가 작업마다 발생합니다.
- 무료 정책만으로 MAU 100만 명을 넘기면 현금 소진(Burn Rate)이 급격히 빨라지고, 반대로 초기부터 유료 구독만 받으면 대중 바이럴과 데이터 네트워크 효과를 잃게 됩니다.

## 1-2. 단계별 로드맵 및 수익·원가 최적화 의사결정
- **온보딩 쿼터와 일일 실행 쿼터 분리**: 가입 첫날 계정 10~20개를 연결하다가 하루 한도를 모두 소진하는 이탈 문제를 막기 위해 `최초 연결 전용 무료 쿼터`를 별도 부여합니다.
- **새벽 04:00 KST 무료 리셋 + 무과금 아침 브리핑**: 매일 아침 날씨·일정·배송 브리핑은 캐싱·경량 배치로 구성해 한도 차감 없이 리텐션 앵커로 활용합니다.
- **3층 수익화**: (1) 친구 초대 보상 & 유료 구매가 결합된 `당일 한도 초기화 티켓`, (2) 우선 실행 큐와 대용량 한도를 제공하는 `MONGLE Pro 월 구독`, (3) 공식 제휴 커머스·숙박 `CPA 수수료`를 결합해 공헌이익 흑자를 달성합니다.

## 1-3. 검증 결과 및 산출물
- 단계별 상세 로드맵(`../ROADMAP.md`) 및 에픽별 실행 백로그(`../TASK.md`) 작성 완료, 프로토타입 내 원가 절감 곡선 SVG 시뮬레이터 반영 완료.

## 1-4. 다음 프로젝트로 넘길 기반지식
- 에이전트 서비스는 기획 단계부터 **작업 1건당 평균 토큰·브라우저·통신 원가(Cost per Completed Action)**를 핵심 텔레메트리로 계측해야 합니다.
