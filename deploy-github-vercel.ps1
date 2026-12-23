# deploy-github-vercel.ps1
# C:\Users\user\Desktop\피클 로컬 폴더에서 https://github.com/jaeyong-planner/mongle-agent 푸시 및 Vercel 프로덕션 배포
param(
  [string]$RepoUrl = "https://github.com/jaeyong-planner/mongle-agent.git"
)

$ErrorActionPreference = "Stop"
Write-Host "== [1/4] MONGLE 심볼로직 & KMS LiarAtlas 전체 무결성 검증 ==" -ForegroundColor Cyan
npm run verify:all

Write-Host "== [2/4] Git 초기화 및 전체 서비스·웹앱·KMS 커밋 ==" -ForegroundColor Cyan
if (-not (Test-Path ".git")) {
  git init
  git branch -M main
}
$remotes = git remote
if ($remotes -notcontains "origin") {
  git remote add origin $RepoUrl
} else {
  git remote set-url origin $RepoUrl
}
git add -A
$hasChanges = git status --porcelain
if ($hasChanges) {
  git commit -m "feat(mongle): full CueAtlas symbolic loop, personal memory scheduler, AWS small-browser vault & mobile UI"
}

Write-Host "== [3/4] GitHub (jaeyong-planner/mongle-agent) 원격 동기화 푸시 ==" -ForegroundColor Cyan
git push -u origin main --force

Write-Host "== [4/4] Vercel 프로덕션 배포 ==" -ForegroundColor Cyan
if (Get-Command vercel -ErrorAction SilentlyContinue) {
  vercel --prod --yes
} else {
  npx vercel --prod
}

Write-Host "완료! GitHub: https://github.com/jaeyong-planner/mongle-agent" -ForegroundColor Green
