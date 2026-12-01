// 시뮬레이션에 적어 둔 예시 입력으로 실제 풀이를 실행해, 적어 둔 출력과 같은지 확인한다.
// 사용법: node tools/check-sims.mjs [이름 일부...]   (JDK의 javac·java가 PATH에 있어야 함)
//   이름을 주면 그 글자가 들어간 시뮬레이션만 확인한다. 예: node tools/check-sims.mjs 20210 억억단
// 백준 풀이는 input을 표준 입력으로 넣고, 프로그래머스 풀이(call이 있는 경우)는 call 식을 실행한 반환값을 비교한다.
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { simsSource } from './site/bundle.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'untitled', 'src');
// 시뮬레이션 파일(tools/site/sims/)은 브라우저용 스크립트라 합친 뒤 SIMS만 꺼내 쓴다 (그리기 함수는 호출하지 않음)
const SIMS = new Function(simsSource() + '\nreturn SIMS;')();

const only = process.argv.slice(2);
const targets = Object.entries(SIMS).filter(([id]) => !only.length || only.some(k => id.includes(k)));
if (!targets.length) { console.log('해당하는 시뮬레이션이 없습니다:', only.join(' ')); process.exit(1); }

const out = mkdtempSync(join(tmpdir(), 'sims-'));
let fail = 0;
try {
  for (const [id, sim] of targets) {
    let got;
    if (sim.call) {
      // 프로그래머스: call 식을 실행하고 반환값을 Arrays.deepToString 형식으로 출력 ([1, 2], [[1, 2]], 문자열·숫자는 그대로)
      writeFileSync(join(out, 'SimRun.java'), `public class SimRun { public static void main(String[] a) { Object r = ${sim.call}; String s = java.util.Arrays.deepToString(new Object[]{ r }); System.out.println(s.substring(1, s.length() - 1)); } }`);
      execFileSync('javac', ['-encoding', 'UTF-8', '-d', out, join(SRC, id + '.java'), join(out, 'SimRun.java')]);
      got = execFileSync('java', ['-Dfile.encoding=UTF-8', '-cp', out, 'SimRun'], { encoding: 'utf8' }).trim();
    } else {
      execFileSync('javac', ['-encoding', 'UTF-8', '-d', out, join(SRC, id + '.java')]);
      got = execFileSync('java', ['-Dfile.encoding=UTF-8', '-cp', out, id], { input: sim.input + '\n', encoding: 'utf8' }).trim();
    }
    const ok = got === sim.output.trim();
    if (!ok) fail++;
    console.log(`${ok ? '일치' : '불일치'}  ${id}${ok ? '' : `\n  기대: ${JSON.stringify(sim.output)}\n  실제: ${JSON.stringify(got)}`}`);
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}
process.exit(fail ? 1 : 0);
