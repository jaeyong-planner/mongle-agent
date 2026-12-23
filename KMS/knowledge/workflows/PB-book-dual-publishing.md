---
id: PB-book-dual-publishing
title: "Book Writing KMS & Dual-Track Publishing Playbook (eBook + Print + OLD)"
kind: workflow
project: my-project
stage: release
occurred_at: 2026-12-13 05:57
valid_from: 2026-12-13
valid_to: null
superseded_by: null
status: active
foundation: true
git_commit: ""
tags: [book, publishing, epub, pdf, upaper, pod, kms-atlas, vlam-pattern]
edges:
  - kind: requires
    to: RULE-core-engineering
    note: "원고·코드·메타데이터 내 시크릿·내부 식별자 노출 금지 및 인코딩 무결성 준수"
  - kind: uses_pattern
    to: WF-atlas-trinity
    note: "집필·조판·출간 패키징 전 과정에 CueAtlas 사전 라우팅 및 LiarAtlas 출구 검증 적용"
---

# 1. 도서 집필 KMS 검증 및 전자책·종이책 투트랙 납품 표준 절차

도서 집필과 출간 패키징 시 `1-4`(최종 드라이브 납품 정리)만 요청되더라도 `P(순차절차)` 정책에 의해 `1-1~1-3` 원전·판본 확정, 전자책 EPUB 3.0 무결성 검수, 종이책 인쇄 조판 검수 단계가 자동으로 함께 복원됩니다.

## 1-1. 원본 압축 해제, 정본 판본 확정 및 원전·근거 대장(Evidence Ledger) 감사
- 압축 아카이브나 기존 작업 폴더에서 원고(`.md`), 도판(`.svg`/`.png`), 실습 코드, 판권 정보를 전수 대조하여 단일 최신 정본(Source of Truth)을 확정합니다.
- 모든 수치·벤치마크·제품 기능 서술은 1차 원전과 확인 기준일을 명시하고, 해석 경계(시뮬레이션 vs 실물, 시행 횟수 vs 과제 수, 공개 확인 vs 교육용 시뮬레이션)를 분리합니다.
- 본문과 판권에 원시 내부 식별자(`doc_id`, `[근거 없음]`, 미확정 임시 메모)나 비밀값이 남지 않았는지 전수 스캔합니다.

## 1-2. 전자책 서점 납품 트랙 구축 (`01_유페이퍼_전자책_납품용`)
- **01 본문 EPUB 3.0**: `mimetype` 무압축 첫 엔트리(`ZIP_STORED`), `META-INF/container.xml`, Strict XHTML5 파싱 오류 0건, `nav.xhtml`(EPUB 3) + `toc.ncx`(EPUB 2 하위 호환), 내장 도판 누락 0건, 내부 링크 깨짐 0건을 검증합니다.
- **02 서점 등록용 표지 JPG**: 온라인 서점 썸네일 및 상세 페이지 규격의 고해상도 RGB JPEG 표지를 준비합니다.
- **03 서점 메타데이터 및 신청 안내 문서**: 도서명, 부제, 저자, 발행처, 정가, 분야 분류, 검색 키워드, 책 소개, 목차를 복사·붙여넣기용으로 정리합니다(유페이퍼 ISBN 신청 화면 가격 상한이 `20,000원`일 경우 우선 `20,000원` 입력 후 HELP 쪽지로 판권 정가 승인을 요청하는 절차를 함께 안내).

## 1-3. 종이책 출판사·POD 납품 트랙 구축 (`02_출판사_종이책_납품용`) 및 구버전(`OLD`) 격리
- **01 인쇄용 최종 PDF**: 판형(크라운판 `170x240mm`, A5 `148x210mm` + 도련 `3mm` 등), 글꼴 임베드, 표 머리글 반복, 표 제목/소제목 고립 0건, 차례 쪽번호 100% 일치를 검증합니다(대용량일 경우 무손실 분책 세트와 단일 합본을 함께 구비).
- **02 출판사 편집용 원고 원본 ZIP**: 전체 장·부록 최종 마크다운 원고와 도판·서지 명세를 묶어 제공합니다.
- **03 표지 원본 (및 POD 표지 전개도)**: 고해상도 앞표지 원본과 최종 확정 쪽수 기준 책등 폭을 재계산한 표지 전개도를 포함합니다.
- **구버전 `OLD` 격리**: 납품 마스터 폴더 최상위에 흩어진 이전 판본 PDF/EPUB, 임시 폴더, 중간 압축본은 모두 `OLD` 폴더로 이동해 납품 시 혼선을 원천 차단합니다.

## 1-4. LiarAtlas `TASK.md` 독립 검증 및 KMS Atlas 전자사전 컴파일
- 루트 `TASK.md`에 전자책·종이책·실습 패키지의 모든 필수 산출물 경로와 검수 기준을 기록하고 `node engine/cli.js verify`로 `gate_status: PASS`를 확인합니다.
- 집필·조판 과정에서 발견한 오류 교훈(`CASE-FAIL-*`)과 해결 패턴(`CASE-OK-*`)을 기록하고 `node engine/cli.js build`로 `docs/index.html` 전자사전과 `CAG_CORE.md`를 갱신합니다.
