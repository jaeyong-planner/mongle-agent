---
id: CASE-FAIL-001
title: "Build Script Excluded by Ignore File & Windows CP949 Encoding Corruption"
kind: failure
project: my-project
stage: incident
occurred_at: 2026-12-13 09:50
valid_from: 2026-12-13
valid_to: null
superseded_by: null
status: active
foundation: false
git_commit: ""
tags: [failure, postmortem, build, ignore, encoding, utf-8, cp949]
edges:
  - kind: derived_from
    to: RULE-core-engineering
    note: "인코딩·배포 전 검증 규칙의 실전 교훈 근거"
---

# 1. 실패 케이스: 배포 ignore 오설정 및 Windows CP949 한글 깨짐

## 1-1. 상황·증상
- 프로덕션 배포 시 `Cannot find module '.../build.js'` 오류로 빌드가 즉시 실패했습니다.
- 충돌 해결 과정에서 Windows PowerShell 기본 파이프라인으로 Git UTF-8 파일을 다시 저장하면서 한글 주석이 깨진 채(모지바케) 커밋되는 2차 사고가 발생했습니다.

## 1-2. 근본 원인
- 배포 제외 파일(`.vercelignore` 등)에 빌드 스크립트가 들어 있는 소스 디렉터리(`web`)가 통째로 추가되어, 클라우드 빌더가 소스 파일을 삭제한 뒤 빌드 명령을 실행했습니다.
- Windows PowerShell 5.1 환경에서 명시적 UTF-8 인코딩 지정 없이 외부 명령 출력(`git show`)을 읽어 파일로 덮어쓰면서 CP949로 디코딩 오류가 발생했습니다.

## 1-3. 수정 및 롤백 복구 절차
- 배포 제외 파일에서 빌드 필수 디렉터리 항목을 제거하고 로컬 빌드 명령이 에러 0건으로 완료되는지 먼저 확인합니다.
- 인코딩이 깨진 커밋은 원격 정본 기준으로 `git reset` 또는 명시적 UTF-8(`-Encoding UTF8` / Node `fs.writeFileSync(..., 'utf8')`)로 복구합니다.

## 1-4. 재발 방지 규칙
- 모든 프로젝트의 배포 체크리스트(`[[PB-release-checklist]]`) 1-1 단계에 ignore 파일 및 UTF-8 무BOM 검증을 고정 편입합니다.
- 파일 읽기/쓰기 자동화는 셸 기본 인코딩에 의존하지 않고 Node.js/Python의 명시적 `utf8` I/O를 사용합니다.
