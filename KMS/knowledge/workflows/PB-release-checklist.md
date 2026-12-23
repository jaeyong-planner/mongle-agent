---
id: PB-release-checklist
title: "Production Release & Cache Invalidation Playbook"
kind: workflow
project: my-project
stage: release
occurred_at: 2026-12-13 09:20
valid_from: 2026-12-13
valid_to: null
superseded_by: null
status: active
foundation: true
git_commit: ""
tags: [deploy, release, cache, pwa, service-worker]
edges:
  - kind: prevents
    to: CASE-FAIL-001
    note: "배포 전 ignore 파일 및 인코딩 점검으로 빌드 실패·한글 깨짐 재발 방지"
  - kind: uses_pattern
    to: WF-atlas-trinity
    note: "CueAtlas 사전 확인 및 LiarAtlas 출구 검증 패턴 적용"
---

# 1. 운영 배포 및 캐시 갱신 절차

프로덕션 배포 시 1-4(배포 및 캐시 무효화) 단계가 검색되더라도, KMS Atlas의 `P(순차절차)` 정책에 의해 1-1~1-3 선행 준비·백업·빌드 검증 단계가 자동으로 함께 복원됩니다.

## 1-1. 사전 백업 및 ignore·인코딩 점검
- 운영 데이터나 정적 자산을 변경하기 전에 스냅샷 백업 또는 복원 가능한 Git 태그를 확보합니다.
- `.gitignore` / `.vercelignore` 등 배포 제외 목록에 빌드 스크립트나 정적 자산 폴더가 실수로 포함되지 않았는지 확인합니다.
- Windows 환경에서 UTF-8 파일이 CP949로 변질되지 않았는지 확인합니다.

## 1-2. 로컬 빌드 및 단위·회귀 테스트 검증
- 로컬에서 프로덕션 빌드 명령(`npm run build`)과 테스트 스위트(`npm test`)를 실행해 오류 0건을 확인합니다.
- API 통과만으로 끝내지 않고, 정적 HTML이나 UI 화면의 문법 검사와 레이아웃 점검을 함께 수행합니다.

## 1-3. 드라이런 및 독립 검증 게이트 통과
- DB 마이그레이션이나 파괴적 변경은 반드시 트랜잭션 `ROLLBACK` 드라이런을 먼저 확인합니다.
- `npm run verify` (`liar-atlas check`) 실행 결과 `gate_status: PASS`를 확인합니다.

## 1-4. 프로덕션 배포 및 PWA 서비스워커 캐시 갱신
- 프로덕션 배포 후 재방문 사용자에게 옛날 화면이 남지 않도록 `version.json` 또는 Service Worker 캐시 키 버전을 갱신합니다.
- HTML 엔트리 요청은 `network-first` 전략을 적용하고, 실제 브라우저에서 강력 새로고침 후 최신 버전과 콘솔 오류 0건을 확인합니다.
