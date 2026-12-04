// 사용법: node .claude/skills/new-problem/scripts/setout.cjs <id>
// 자바 풀이를 sim의 input으로 실제 실행하고, 그 결과로 sim 파일의 output 값을 바꾼다 (백준 Main_* 전용)
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const id = process.argv[2];
if (!id) { console.log('사용법: setout.cjs <시뮬레이션 id>'); process.exit(1); }
const { file, SIMS } = require('./load.cjs')(id);
if (!SIMS[id]) { console.log(`SIMS['${id}']가 없습니다.`); process.exit(1); }
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'setout-'));
execFileSync('javac', ['-encoding', 'UTF-8', '-d', out, path.join(process.cwd(), 'untitled/src', id + '.java')]);
const got = execFileSync('java', ['-Dfile.encoding=UTF-8', '-cp', out, id], { input: SIMS[id].input + '\n', encoding: 'utf8' }).trim();
const s = fs.readFileSync(file, 'utf8');
if (!/output: '[^']*',/.test(s)) { console.log("sim 파일에서 output: '...', 줄을 찾지 못했습니다. 작은따옴표 문자열로 적어 두세요."); process.exit(1); }
fs.writeFileSync(file, s.replace(/output: '[^']*',/, 'output: ' + JSON.stringify(got).replace(/^"|"$/g, "'") + ','));
console.log('output =', JSON.stringify(got));
