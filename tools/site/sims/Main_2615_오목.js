// ───────── 2615 오목 ─────────
{
  const L = 19, VIEW = 10;
  const STONES = [[0, 0, 1], [1, 0, 1], [2, 0, 1], [3, 0, 1], [0, 4, 2], ...[2, 3, 4, 5, 6, 7].map(c => [1, c, 1]), ...[[2, 8], [3, 7], [4, 6], [5, 5], [6, 4]].map(([r, c]) => [r, c, 2])];
  const board = Array.from({ length: L }, () => Array(L).fill(0));
  for (const [r, c, p] of STONES) board[r][c] = p;
  const DX = [1, 1, 0, 1], DY = [0, 1, 1, -1], DNAME = ['아래', '오른쪽 아래', '오른쪽', '왼쪽 아래'];
  const color = p => p === 1 ? '검은' : '흰';

  SIMS['Main_2615_오목'] = {
    summary: `19×19 바둑판에 검은 돌(1)과 흰 돌(2)이 놓여 있습니다. 같은 색 돌이 가로·세로·대각선으로 정확히 다섯 개 연속이면 그 색이 이깁니다(여섯 개 이상은 무효). 승자와, 연속된 다섯 돌 중 가장 왼쪽(세로면 가장 위) 돌의 위치를 출력합니다.`,
    idea: `판을 위에서 아래, 왼쪽에서 오른쪽으로 훑으면서 돌마다 네 방향(아래, 오른쪽 아래, 오른쪽, 왼쪽 아래)으로 같은 색이 몇 개 이어지는지 셉니다. 한 번 센 줄의 돌은 isVisited[방향]에 표시해 두므로 줄마다 시작 돌에서 딱 한 번만 세고, 그래서 개수가 정확히 5인지만 보면 6개 이상인 줄이 걸러집니다. 왼쪽 아래 방향 줄은 시작 돌이 가장 오른쪽이라, 가장 왼쪽 돌인 (i+4, j−4)를 출력합니다.`,
    input: board.map(r => r.join(' ')).join('\n'),
    output: '2\n7 5',
    inputNote: `왼쪽 위 10×10 칸만 그림에 보이고 나머지는 빈칸입니다. 검은 돌 4개 세로줄, 6개 가로줄(무효)과 흰 돌 5개 대각선이 있습니다.`,
    ranges: [[27, 71]],
    legend: [['trysq', '지금 확인하는 돌'], ['dep', '세고 있는 줄'], ['path', '정확히 5개 (승리)']],
    gen() {
      const vis = Array.from({ length: 4 }, () => Array.from({ length: L }, () => Array(L).fill(false)));
      const st = { cur: null, run: [], win: false, out: null, visCount: 0 };
      const rec = recorder();
      const vars = calc => [['확인한 돌', st.visCount + '개'], ['결과', st.out ?? '-'], ['계산', calc || '-']];
      rec.push(29, '바둑판을 위에서 아래로, 각 줄은 왼쪽에서 오른쪽으로 훑으며 돌을 만날 때마다 확인합니다. (좌표는 1부터 셉니다)', st, vars());
      for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) {
        if (!board[i][j]) continue;
        const p = board[i][j]; st.cur = [i, j]; st.run = []; st.visCount++;
        const skipped = [], tried = [];
        for (let d = 0; d < 4; d++) {
          if (vis[d][i][j]) { skipped.push(DNAME[d]); continue; }
          const nx = i + DX[d], ny = j + DY[d];
          if (!(ny >= 0 && nx < L && ny < L && board[nx][ny] === p)) continue;
          const run = []; let x = i, y = j;
          for (;;) { vis[d][x][y] = true; run.push([x, y]); const ax = x + DX[d], ay = y + DY[d]; if (ay >= 0 && ax < L && ay < L && board[ax][ay] === board[x][y]) { x = ax; y = ay; } else break; }
          st.run = run; tried.push(d);
          if (run.length === 5) {
            st.win = true;
            const [lr, lc] = d === 3 ? [i + 4, j - 4] : [i, j];
            st.out = `${p} / ${lr + 1} ${lc + 1}`;
            rec.push(54, `(${i + 1}, ${j + 1})의 ${color(p)} 돌에서 ${DNAME[d]} 방향으로 정확히 5개가 이어집니다. ${color(p)} 돌 승리!`, st, vars(`checkDirection → ${run.length}`));
            rec.push(d === 3 ? 35 : 37, d === 3 ? `왼쪽 아래 방향이라 시작 돌 ${J(`(${i + 1}, ${j + 1})`, '이/가')} 가장 오른쪽입니다. 가장 왼쪽 돌 ${J(`(${i + 5}, ${j - 3})`, '을/를')} 출력합니다: "${p}" 다음 줄 "${i + 5} ${j - 3}". 실제 실행 결과와 같습니다.` : `시작 돌 ${J(`(${i + 1}, ${j + 1})`, '을/를')} 출력합니다.`, st, vars(`출력 ${p} / ${lr + 1} ${lc + 1}`));
            return rec.frames;
          }
          rec.push(52, `(${i + 1}, ${j + 1})의 ${color(p)} 돌에서 ${DNAME[d]} 방향으로 ${run.length}개가 이어집니다. 5개가 아니라 ${run.length > 5 ? '(여섯 개 이상은 무효) ' : ''}승리가 아닙니다. 이 줄의 돌들은 이 방향으로 다시 세지 않게 표시합니다.`, st, vars(`checkDirection → ${run.length}`));
        }
        if (!tried.length) {
          st.run = [];
          rec.push(48, `(${i + 1}, ${j + 1})의 ${color(p)} 돌: ${skipped.length ? `${skipped.join('·')} 방향은 이미 센 줄이라 건너뛰고, ` : ''}다른 방향으로 이어지는 같은 색 돌이 없습니다.`, st, vars());
        }
      }
      st.cur = null; st.out = '0';
      rec.push(42, '승부가 나지 않았습니다.', st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 40, O = 42;
      let o = '';
      for (let k = 0; k < VIEW; k++) {
        o += `<line class="gridl" x1="${O}" y1="${O + k * C}" x2="${O + (VIEW - 1) * C + 14}" y2="${O + k * C}"/><line class="gridl" x1="${O + k * C}" y1="${O}" x2="${O + k * C}" y2="${O + (VIEW - 1) * C + 14}"/>`;
        o += `<text class="cn" x="${O + k * C}" y="${O - 14}" text-anchor="middle">${k + 1}</text><text class="cn" x="${O - 16}" y="${O + k * C + 4}" text-anchor="middle">${k + 1}</text>`;
      }
      const inRun = (r, c) => s.run.some(([x, y]) => x === r && y === c);
      for (let r = 0; r < VIEW; r++) for (let c = 0; c < VIEW; c++) {
        const p = board[r][c]; if (!p) continue;
        const x = O + c * C, y = O + r * C, isCur = s.cur && s.cur[0] === r && s.cur[1] === c;
        if (inRun(r, c)) o += `<circle class="${s.win ? 'runwin' : 'runon'}" cx="${x}" cy="${y}" r="18"/>`;
        o += `<circle class="stone ${p === 1 ? 'black' : 'white'}" cx="${x}" cy="${y}" r="14"/>`;
        if (isCur) o += `<circle class="stonecur" cx="${x}" cy="${y}" r="19"/>`;
      }
      o += `<text class="cn" x="${O + (VIEW - 1) * C + 20}" y="${O + (VIEW - 1) * C + 18}" text-anchor="end">… 19줄까지 빈칸</text>`;
      const W = O + (VIEW - 1) * C + 24;
      return `<svg class="anim-svg" viewBox="0 0 ${W} ${W + 8}" style="max-width:${W * 1.25}px" role="img" aria-label="오목판">${o}</svg>`;
    },
  };
}
