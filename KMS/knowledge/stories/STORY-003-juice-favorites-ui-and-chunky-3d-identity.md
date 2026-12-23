---
id: STORY-003
title: "tryjuice.ai/favorites 디자인 토큰 이식 및 덩어리감 있는 3D 캐릭터·Veo 모션 아이덴티티 설계"
kind: story
project: pickle-next
stage: design
occurred_at: 2026-12-23 18:02
valid_from: 2026-12-23
valid_to: null
superseded_by: null
status: active
foundation: false
git_commit: ""
tags: [pickle-next, design, tryjuice, favorites, chunky-3d, veo, mongle]
edges:
  - kind: requires
    to: RULE-core-engineering
    note: "[hidden] 규칙, 375px/1440px 가로 넘침 0px, 오프라인 무결성 준수"
  - kind: derived_from
    to: STORY-002
    note: "실행형 AI 에이전트 기능을 직관적 큐레이션 카드로 시각화"
---

# 1. 작업 스토리: Juice Favorites UI × 덩어리감 있는 3D 캐릭터 구축

## 1-1. 디자인 및 브랜드 요구사항
- 인터페이스 디자인은 `https://tryjuice.ai/favorites`(Juice-1 디자인 모델 플레이그라운드의 Favorites 뷰)의 감각적인 다크 레일·큐레이션 카드 그리드·플로팅 컴포저 구조를 적용해야 했습니다.
- 캐릭터와 영상은 기존 피클의 평면적 자음 캐릭터나 외부 오픈 에셋(Critter)과 완전히 구별되는 **우리만의 독창적 아이덴티티와 묵직한 덩어리감(Chunky Volumetric Mass)**을 살려 3D 아트워크와 Veo 영상으로 제작해야 했습니다.

## 1-2. 디자인 토큰 추출 및 조형적 3D 캐릭터 설계 근거
- **Juice Favorites 디자인 시스템 반영**:
  - 다크 테마 기준 좌측 접이식 레일(`--df-rail: #090909`), 메인 보드(`--df-board: #141413`), 카드 표면(`--df-card: #1b1b19`), 우측 상단 원형 하트 토글(`.df-fav[aria-pressed]`), 반응형 뷰포트 스위처(`Desktop / Tablet / Mobile`), 하단 플로팅 오렌지(`#FF5A1F`) 위임 프롬프트 바를 단일 오프라인 호환 HTML(`../design/index.html`)로 구현했습니다.
- **'덩어리감 있는' 3D 캐릭터 크루 `몽글(MONGLE)` 창작**:
  - 무광 세라믹 클레이와 소프트터치 바이닐이 결합된 묵직한 조형미, 제이드 올리브(`#566B4D`) 후드와 트래버틴 스톤 크림(`#EAE2D3`) 복부, 주스 탠저린(`#FF5A1F`) 유틸리티 백팩/이어팟, 따뜻한 앰버 발광 바이저 눈빛을 시그니처 조형 언어로 통일했습니다.
  - 역할별 4종 유닛(`몽글 코어`, `몽글 금고지기`, `몽글 보이스`, `몽글 네비`) 고해상도 렌더와 Veo 10초 물리 관성 모션 영상을 생성해 무게감 있는 실재감을 부여했습니다.

## 1-3. 검증 결과 및 산출물
- 로컬 캐릭터 에셋: `../assets/characters/mongle-hero-core.jpg`, `../assets/characters/mongle-vault-key.jpg`, `../assets/characters/mongle-voice-call.jpg`, `../assets/characters/mongle-cloud-browser.jpg`
- 인터랙티브 서비스 프로토타입: `../design/index.html` (`check_web_app.py --self-contained` 오류·경고 0건 통과, 한글 `word-break: keep-all` 조판 검증 완료)

## 1-4. 다음 프로젝트로 넘길 기반지식
- 자주 쓰는 에이전트 위임 워크플로를 복잡한 폴더 트리 대신 `Favorites` 카드 + 원클릭 하트 큐레이션 + 하단 자연어 바 형태로 풀면 비전문가 온보딩 장벽을 획기적으로 낮출 수 있습니다.
