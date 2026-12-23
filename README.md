# MONGLE (몽글) — CueAtlas Symbolic Loop × Gmail Knowledge Briefing × AWS Small-Browser Vault

`pickle.com/ko`의 일상 위임 경험과 `tryjuice.ai/favorites` 다크 레일 감성, 모바일 5탭 앱 UX, 그리고 **CueAtlas(`jaeyong-planner/cue-atlas`) 심볼로직 절차기억** 및 **AWS 격리 스몰 브라우저 볼트(Bolt × Vault)**를 하나로 통합한 실행형 AI 에이전트 서비스입니다.

## 빠른 실행 및 배포 (Windows PowerShell — `C:\Users\user\Desktop\피클`)

```powershell
# 1. 심볼릭 루프 단위 테스트 + KMS 전자사전 빌드 + LiarAtlas 독립 검증 게이트
npm run verify:all

# 2. Gmail 이벤트 지식 브리핑 CLI 데모 실행
npm run demo:mail

# 3. GitHub (jaeyong-planner/mongle-agent) + Vercel 원클릭 배포
.\deploy-github-vercel.ps1
```

## 폴더 구조
- `public/index.html` (`design/index.html`): 데스크톱 Juice 보드 + 모바일 5탭 + CueAtlas 심볼릭 루프 & AWS 스몰 브라우저 볼트 라이브 콘솔
- `public/kms/index.html` (`KMS/docs/index.html`): 컴파일된 KMS Atlas 살아있는 HTML 지식 전자사전
- `services/cue-symbolic-engine.mjs`: CueAtlas 심볼로직 절차기억 런타임 (`Cue`, `Route`, `Task`, 초성 탐색, `cue-checks.json`)
- `services/gmail-briefing-service.mjs`: 구글 메일 이벤트 지식 추출 & 맞춤 조치 추천 5단계 루프
- `services/aws-small-browser-runner.mjs`: AWS Nitro 마이크로VM 스몰 브라우저 볼트 격리 실행기
- `api/briefing.mjs`, `api/cue-loop.mjs`: Vercel Serverless API 엔드포인트
