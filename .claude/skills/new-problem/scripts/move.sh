#!/usr/bin/env bash
# 사용법: bash .claude/skills/new-problem/scripts/move.sh <번호> <제목> (저장소 루트에서)
# Main.java의 풀이를 Main_<번호>_<제목>.java로 옮기고, Main.java를 커밋된 템플릿으로 되돌린다.
set -euo pipefail
[ $# -eq 2 ] || { echo "사용법: move.sh <번호> <제목>"; exit 1; }
SRC=untitled/src
NAME="Main_$1_$2"
[ -f "$SRC/Main.java" ] || { echo "$SRC/Main.java가 없습니다. 저장소 루트에서 실행하세요."; exit 1; }
[ ! -e "$SRC/$NAME.java" ] || { echo "$SRC/$NAME.java가 이미 있습니다."; exit 1; }
git diff --quiet -- "$SRC/Main.java" && { echo "Main.java가 커밋된 템플릿과 같습니다. 풀이가 들어 있지 않습니다."; exit 1; }
grep -q '^public class Main {' "$SRC/Main.java" || { echo "Main.java에서 'public class Main {'을 찾지 못했습니다."; exit 1; }

sed "s/^public class Main {/public class $NAME {/" "$SRC/Main.java" > "$SRC/$NAME.java"
# 클래스 이름 한 줄 말고는 똑같은지 확인한 뒤에만 Main.java를 되돌린다
diff --strip-trailing-cr <(sed "s/^public class $NAME {/public class Main {/" "$SRC/$NAME.java") "$SRC/Main.java" > /dev/null \
  || { echo "옮긴 내용이 원본과 달라 Main.java를 되돌리지 않았습니다."; exit 1; }
git checkout -- "$SRC/Main.java"
echo "옮김: $SRC/$NAME.java (Main.java는 템플릿으로 되돌림)"
