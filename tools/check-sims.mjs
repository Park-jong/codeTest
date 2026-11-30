// 시뮬레이션에 적어 둔 예시 입력으로 실제 풀이를 실행해, 적어 둔 출력과 같은지 확인한다.
// 사용법: node tools/check-sims.mjs   (JDK의 javac·java가 PATH에 있어야 함)
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'untitled', 'src');
// site-sims.js는 브라우저용 스크립트라 SIMS만 꺼내 쓴다 (그리기 함수는 호출하지 않음)
const SIMS = new Function(readFileSync(join(ROOT, 'tools', 'site-sims.js'), 'utf8') + '\nreturn SIMS;')();

const out = mkdtempSync(join(tmpdir(), 'sims-'));
let fail = 0;
try {
  for (const [id, sim] of Object.entries(SIMS)) {
    execFileSync('javac', ['-encoding', 'UTF-8', '-d', out, join(SRC, id + '.java')]);
    const got = execFileSync('java', ['-Dfile.encoding=UTF-8', '-cp', out, id], { input: sim.input + '\n', encoding: 'utf8' }).trim();
    const ok = got === sim.output.trim();
    if (!ok) fail++;
    console.log(`${ok ? '일치' : '불일치'}  ${id}${ok ? '' : `\n  기대: ${JSON.stringify(sim.output)}\n  실제: ${JSON.stringify(got)}`}`);
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}
process.exit(fail ? 1 : 0);
