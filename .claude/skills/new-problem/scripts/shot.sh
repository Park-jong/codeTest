#!/usr/bin/env bash
# 사용법: bash .claude/skills/new-problem/scripts/shot.sh <id> <프레임번호> <저장경로.png>
# 빌드된 site/index.html에서 그 문제의 시뮬레이션을 해당 프레임으로 열어 스크린샷을 찍는다 (먼저 node tools/build-site.mjs)
set -euo pipefail
[ $# -eq 3 ] || { echo "사용법: shot.sh <id> <프레임번호> <저장경로.png>"; exit 1; }
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe" # shortcut: 이 PC의 크롬 경로 고정, 다른 PC면 바꿀 것
TMP="$(cygpath -m "$(mktemp -d)")" # 크롬이 열 수 있는 윈도우 경로로
node -e "
const fs=require('fs');let h=fs.readFileSync('site/index.html','utf8');
h=h.replace('</body>','<script>setTimeout(()=>{showFrame('+process.argv[1]+');window.scrollTo(0,document.querySelector(\".sim-card\").offsetTop-10)},300)</script></body>');
fs.writeFileSync(process.argv[2],h);" "$2" "$TMP/shot.html"
# Git Bash가 #/p/... 를 경로로 바꾸지 않도록 URL을 그대로 넘긴다
MSYS_NO_PATHCONV=1 "$CHROME" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=2500 --window-size=1300,1100 \
  --screenshot="$3" "file:///$TMP/shot.html#/p/$1" 2>/dev/null
echo "저장: $3"
