// 사용법: node .claude/skills/new-problem/scripts/check.cjs <id>
// 프레임마다 줄·메시지·변수를 출력하고, 그림의 undefined/NaN과 ranges 밖 줄 번호를 찾는다
const id = process.argv[2];
if (!id) { console.log('사용법: check.cjs <시뮬레이션 id>'); process.exit(1); }
const sim = require('./load.cjs')(id).SIMS[id];
if (!sim) { console.log(`SIMS['${id}']가 없습니다. id가 파일 이름과 같은지 확인하세요.`); process.exit(1); }
const frames = sim.gen();
let bad = 0;
frames.forEach((f, k) => {
  console.log(k, f.line, f.msg, JSON.stringify(f.vars));
  const h = sim.draw(f) + f.msg + JSON.stringify(f.vars);
  const m = h.match(/.{0,50}(undefined|NaN).{0,20}/);
  if (m) { bad++; console.log('  ! undefined/NaN:', m[0]); }
  if (!sim.ranges.some(([a, b]) => f.line >= a && f.line <= b)) { bad++; console.log('  ! ranges 밖 줄:', f.line); }
});
console.log(`${id}: ${frames.length}프레임, ${bad ? '문제 ' + bad + '개' : '정상'}`);
process.exit(bad ? 1 : 0);
