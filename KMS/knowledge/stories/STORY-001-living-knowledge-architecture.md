---
id: STORY-001
title: "Why We Designed a Zero-DB Static HTML Knowledge Atlas"
kind: story
project: my-project
stage: architecture
occurred_at: 2026-12-13 09:30
valid_from: 2026-12-13
valid_to: null
superseded_by: null
status: active
foundation: false
git_commit: ""
tags: [architecture, adr, static-html, rag, cag]
edges:
  - kind: cites
    to: WF-atlas-trinity
    note: "설계 의도가 표준 트리티 워크플로로 구현됨"
---

# 1. 작업 스토리: Zero-DB HTML 전자사전 아키텍처 설계

## 1-1. 배경과 문제 정의
- 프로젝트가 끝나면 작업 과정, 시행착오, 의사결정 근거가 채팅창이나 개인 메모에 흩어져 다음 프로젝트에서 같은 실수를 반복하는 문제가 있었습니다.
- 외부 DB나 SaaS 위키에 종속되면 GitHub에 오픈소스로 공유하거나 다른 개발자가 포크해 즉시 사용하기 어렵습니다.

## 1-2. 의사결정 및 옵션 비교
- **옵션 A (외부 DB 전용 위키)**: 검색은 강력하지만 설치 장벽이 높고 오프라인/GitHub Pages 배포가 불가능합니다.
- **옵션 B (단순 마크다운 폴더)**: Git 관리가 쉽지만 생활어 검색, `1-4 -> 1-1~1-3` 선행 맥락 복원, 관계 그래프 탐색이 불가능합니다.
- **선택 (옵션 C — Git-Native Markdown + Static HTML Atlas + SQL Export)**: 마크다운을 단일 원본(Source of Truth)으로 두고 빌드 한 번으로 오프라인·GitHub Pages 호환 HTML 전자사전과 AI용 `CAG_CORE`·`[K#]` 인덱스를 동시 생성합니다.

## 1-3. 기대 효과 및 계승 방식
- 사람은 브라우저에서 전자사전처럼 검색·그래프·타임라인을 탐색하고, AI 코딩 에이전트는 CLI와 `CAG_CORE.md`로 동일한 지식을 즉시 참조합니다.
- 필요 시 `npm run export-sql`로 Postgres/Supabase pgvector 환경으로도 손실 없이 확장할 수 있습니다.
