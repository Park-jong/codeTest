---
name: new-problem
description: 사용자가 untitled/src/Main.java에 새 문제를 풀고 백준·프로그래머스 문제 링크(또는 번호)를 주면, 풀이를 Main_<번호>_<제목>.java로 옮기고 Main.java를 빈 템플릿으로 되돌린 뒤, 그 풀이의 단계별 시뮬레이션(tools/site/sims/)을 작성하고 실제 실행 결과와 맞는지 검증한다. "새로 푼 문제", "이 문제 정리해줘", "형식에 맞춰줘"와 함께 문제 링크를 줄 때 쓴다.
---

# 새로 푼 문제 정리

사용자는 `untitled/src/Main.java`에서 문제를 풀고 링크만 준다. 아래 순서대로 끝까지 한다. 모든 명령은 저장소 루트에서 실행한다. 답은 한국어로 한다.

## 1. 문제 확인
- 문제 페이지를 web-fetch로 읽는다. 정확한 제목, 규칙, 입력·출력 형식, 제약을 확인한다.
- 그림 없이는 규칙을 이해할 수 없는 문제이거나 `Main.java` 코드가 이 문제와 맞지 않아 보이면, 멈추고 사용자에게 알린다.
- `git diff --stat untitled/src/Main.java`로 `Main.java`에 실제로 풀이가 들어 있는지 본다. 비어 있으면 사용자에게 묻는다.

## 2. 파일 옮기기
```bash
bash .claude/skills/new-problem/scripts/move.sh <번호> <제목>
```
- 제목은 문제 제목에서 띄어쓰기를 뺀 것이다(예: `보스몬스터전리품`). 파일 이름은 `Main_<번호>_<제목>.java`가 된다.
- 사용자가 알고리즘 태그를 원하면 `Main_<번호>_<태그>_<제목>`으로 한다(예: `Main_5972_다익스트라_택배배송`). 말이 없으면 태그 없이 한다.
- 스크립트는 클래스 이름을 바꿔 새 파일을 만들고, 내용이 같은지 확인한 뒤 `Main.java`를 커밋된 템플릿으로 되돌린다.
- 프로그래머스는 `Solution_<제목>.java`를 쓰고 `main`이 없다. 이 스크립트를 쓰지 말고 기존 `Solution_*.js` 시뮬레이션의 `call` 형식을 참고한다.

## 3. 시뮬레이션 작성
`tools/site/sims/<파일이름>.js`를 만든다. 쓰기 전에 비슷한 기존 시뮬레이션 한두 개를 읽고 형식을 따른다(격자는 `Main_20005_보스몬스터전리품.js`, 그래프는 `Main_1765_닭싸움팀정하기.js`, 배열·DP는 `Main_2133_dp_타일채우기.js`). `tools/site/sims/_common.js`의 설명도 읽는다.

```js
SIMS['<파일이름>'] = { summary, idea, input, output, inputNote, ranges, legend, gen(), draw(f) };
```
- **id**는 자바 파일 이름(확장자 제외)과 정확히 같아야 한다.
- **summary, idea**: 문제 원문을 옮기지 말고 직접 쓴 요약으로 쓴다(저작권). idea는 "내 풀이가 무엇을 하는지"를 쓴다.
- **input**: 문제 예제를 그대로 쓰지 말고 작고 흥미로운 입력을 직접 만든다. 풀이의 핵심 분기가 드러나게 한다. 프레임은 5~25개 정도로 둔다.
- **output**: 짐작으로 쓰지 말고 `setout.cjs`로 실제 실행 결과를 넣는다.
- **gen()**: 내 풀이 코드의 흐름을 그대로 따라 한다(조기 종료, 정렬 기준, 버그성 동작까지). `recorder()`로 `rec.push(줄번호, 메시지, 상태, vars())`를 쌓는다. 줄 번호는 실제 자바 파일의 줄이고, 모든 프레임의 줄이 `ranges` 안에 있어야 한다.
- **draw(f)**: `gridSvg`, `arraySvg`, `graphSvg`(`tools/site/anim/helpers.js`)를 먼저 쓴다. 정말 필요할 때만 SVG를 직접 그린다.
- **legend** 키는 스타일이 있는 것만 쓴다: `cur done tree vis win front fresh path try curn root dep pathsoft wall dead gone trysq trybad2 skip bad att`.

자주 틀리는 것:
- `J(w, '을/를')`은 `w + 조사`를 돌려준다. 앞에 `${w}`를 또 붙이지 않는다. 조사만 필요하면 `.slice(-1)`을 쓴다. 쌍은 받침 있는 쪽이 앞이다: `'이/가' '은/는' '을/를' '과/와'`, 그리고 `'으로'`.
- `graphSvg`는 y가 `H - 90`보다 큰 정점의 배지를 아래에 그린다. 아래쪽 정점은 배지가 잘리지 않게 y를 `H - 60` 이하로 둔다.
- 영문 글자 뒤 조사는 J가 받침을 모르므로 문장을 조사 없이 쓰는 편이 안전하다.

## 4. 검증
```bash
node .claude/skills/new-problem/scripts/setout.cjs <파일이름>
node .claude/skills/new-problem/scripts/check.cjs <파일이름>
node tools/check-sims.mjs <번호>
node tools/build-site.mjs
bash .claude/skills/new-problem/scripts/shot.sh <파일이름> <프레임번호> <저장경로.png>
```
- `setout.cjs`는 자바를 컴파일·실행해 sim의 `output`을 실제 결과로 바꾼다.
- `check.cjs`는 프레임마다 메시지를 출력하고, 그림에 `undefined/NaN`이 있거나 줄 번호가 `ranges` 밖이면 "문제"로 알린다. 메시지를 읽고 어색한 조사와 문장을 고친다.
- `check-sims.mjs`가 "일치"여야 한다.
- 스크린샷 두어 장(중간 프레임, 마지막 프레임)을 찍어 직접 보고, 겹치거나 잘린 곳을 고친다. 저장 경로는 세션의 임시 폴더를 쓴다.

## 5. 마무리
- `README.md`의 `- 현재: 백준 N문제(...)` 숫자를 하나 올린다(프로그래머스면 그쪽 숫자).
- 커밋은 사용자가 요청할 때만 한다. 요청하면 메시지는 `백준 <번호> <제목> 풀이와 시뮬레이션 추가` 형식으로 쓴다.
- 사용자에게 옮긴 파일, 만든 입력과 답, 검증 결과를 짧게 보고한다.
