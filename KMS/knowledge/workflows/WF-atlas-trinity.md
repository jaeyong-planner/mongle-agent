---
id: WF-atlas-trinity
title: "Atlas Trinity Standard Workflow (CueAtlas + KMS Atlas + LiarAtlas)"
kind: workflow
project: my-project
stage: foundation
occurred_at: 2026-12-13 09:10
valid_from: 2026-12-13
valid_to: null
superseded_by: null
status: active
foundation: true
git_commit: ""
tags: [workflow, cue-atlas, liar-atlas, kms-atlas, trinity]
edges:
  - kind: requires
    to: RULE-core-engineering
    note: "모든 트리티 워크플로 단계는 핵심 보안·검증 가드레일을 전제로 함"
---

# 1. Atlas Trinity 표준 작업 워크플로

코딩(실행), 지식 탐색(조회), 지식 축적(HTML 전자사전), 독립 검증을 하나의 루프로 결합한 표준 프로세스입니다.

## 1-1. 착수 전 — CueAtlas 절차 라우팅 & KMS 지식 조회
- 반복 작업인지 먼저 확인하고 CueAtlas(`cueatlas work show`)로 현재 작업 단계와 통과 기준을 로드합니다.
- 작업 주제나 증상(생활어 포함)을 `npm run brief -- "<질문>"`으로 조회해 관련 플레이북의 `1-1~1-3` 선행 전제와 과거 실패 케이스를 먼저 확인합니다.
- 새 프로젝트를 시작했다면 `npm run init-project -- --id <project-id> --name "<프로젝트명>"`으로 기존 기반지식(`CAG_CORE`)을 상속받습니다.

## 1-2. 작업 중 — 코딩과 동시 지식 기록 (Project + Timestamp)
- 프로젝트명(`project`), 작업 시점(`occurred_at`), 작업 단계(`stage`), Git 커밋 해시와 함께 다음 엔티티를 기록합니다.
  - 작업 스토리·의사결정: `npm run record -- --kind story --project <id> --title "..."`
  - 성공 케이스: `npm run record -- --kind success --project <id> --title "..."`
  - 실패 케이스·교훈: `npm run record -- --kind failure --project <id> --title "..."`
- 검증 가능한 단계가 JSON 결과를 생성하면 `cue-checks.json`에 증거를 남깁니다.

## 1-3. 완료 전 — LiarAtlas 독립 검증 게이트
- 작업 목표와 완료 기준은 루트 `TASK.md`에 체크리스트와 산출물 경로로 명확히 선언합니다.
- `npm run verify` (또는 설치된 `liar-atlas check --plan TASK.md`)를 실행해 미완료 항목, 누락 파일, 스텁/TODO, 시크릿 유출, 1음절 생활어 오탐을 독립 감사합니다.
- `gate_status: FAIL`이면 생성된 Delta Re-prompt에 따라 결함만 수정하고 PASS가 나올 때까지 재검증합니다.

## 1-4. 작업 후 — HTML 전자사전 컴파일 & 기반지식 승격
- `npm run build`를 실행해 `docs/index.html` 전자사전, 개별 항목 HTML(`docs/entries/*.html`), `CAG_CORE.md`, `foundation-pack.json`을 자동 갱신합니다.
- 검증된 절차나 실패 예방책은 `foundation: true`로 승격하고 `edges`(`prevents`, `fixes`, `derived_from`)로 연결해 다음 프로젝트의 출발 지식으로 남깁니다.
