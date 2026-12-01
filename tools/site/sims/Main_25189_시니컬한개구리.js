// ───────── 25189 시니컬한 개구리 ─────────
{
  const A = [[2, 1, 3, 1, 2], [1, 2, 1, 3, 1], [3, 1, 2, 1, 2], [1, 3, 1, 2, 1]], R = A.length, C = A[0].length;
  const S = [0, 0], H = [3, 4];
  const dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];

  SIMS['Main_25189_시니컬한개구리'] = {
    summary: `N×M 격자의 칸마다 수 a가 있어, 개구리는 그 칸에서 상하좌우 중 한 방향으로 정확히 a칸 점프합니다. 하루에 딱 한 번은 a를 무시하고 같은 행이나 열의 원하는 칸으로 점프할 수 있을 때, 집까지 가는 최소 점프 횟수를 구합니다. 갈 수 없으면 -1입니다.`,
    idea: `상태를 (칸, 특별 점프를 썼는지)로 두고 BFS를 돌립니다. 특별 점프를 아직 안 썼다면 같은 행과 열의 모든 칸으로 "썼음" 상태로 갈 수 있고, 일반 점프는 지금 상태를 그대로 유지합니다. 같은 행·열을 특별 점프로 훑는 일은 한 번만 해도 되므로 행·열별로 표시해 반복을 막습니다. 집에 처음 닿는 순간의 점프 횟수가 답입니다.`,
    input: `${R} ${C}\n${S[0] + 1} ${S[1] + 1} ${H[0] + 1} ${H[1] + 1}\n${A.map(r => r.join(' ')).join('\n')}`,
    output: '3',
    inputNote: `4×5 격자에서 (1, 1)의 개구리가 (4, 5)의 집으로 갑니다. 칸의 수만큼만 뛰면 멀리 돌아가야 해서, 특별 점프를 언제 쓰는지가 중요합니다.`,
    ranges: [[39, 40], [45, 130]],
    legend: [['vis', '특별 점프 없이 도달 (아래 = 횟수)'], ['fresh', '특별 점프를 쓰고 도달 (★)'], ['cur', '이번 횟수에 새로 도달'], ['path', '집']],
    gen() {
      const vis = [0, 1].map(() => A.map(r => r.map(() => null)));
      const lineX = Array(R).fill(false), lineY = Array(C).fill(false);
      const q = [];
      let result = -1;
      const visit = (x, y, step, ch) => { const u = ch ? 1 : 0; if (vis[u][x][y] != null) return; vis[u][x][y] = step; q.push({ x, y, step, ch }); };
      visit(S[0], S[1], 0, false);
      const rec = recorder();
      const st = {};
      const snap = (lv) => Object.assign(st, { v0: vis[0].map(r => r.slice()), v1: vis[1].map(r => r.slice()), lv });
      const vars = () => [['점프 횟수', st.lv], ['큐 크기', q.length]];
      snap(0);
      rec.push(49, `출발 칸 (${S[0] + 1}, ${S[1] + 1})을 "특별 점프 안 씀" 상태로 큐에 넣습니다.`, st, vars());
      let curLv = 0;
      while (q.length) {
        const c = q.shift();
        if (c.step !== curLv) curLv = c.step;
        const step = c.step + 1;
        if (!c.ch) {
          if (!lineY[c.y]) { for (let i = 0; i < R; i++) { if (i === H[0] && c.y === H[1]) result = step; visit(i, c.y, step, true); } lineY[c.y] = true; }
          if (!lineX[c.x]) { for (let i = 0; i < C; i++) { if (c.x === H[0] && i === H[1]) result = step; visit(c.x, i, step, true); } lineX[c.x] = true; }
        }
        for (let i = 0; i < 4; i++) {
          const nx = c.x + dx[i] * A[c.x][c.y], ny = c.y + dy[i] * A[c.x][c.y];
          if (nx < 0 || ny < 0 || nx >= R || ny >= C) continue;
          if (nx === H[0] && ny === H[1]) result = step;
          visit(nx, ny, step, c.ch);
        }
        const nextIsNewLevel = !q.length || q[0].step !== c.step;
        if (result !== -1) { snap(step); rec.push(57, `점프 ${step}번째에 집 (${H[0] + 1}, ${H[1] + 1})에 닿았습니다. BFS라 이것이 최소입니다.`, st, vars()); break; }
        if (nextIsNewLevel) {
          snap(step);
          const n0 = vis[0].flat().filter(v => v === step).length, n1 = vis[1].flat().filter(v => v === step).length;
          rec.push(55, `점프 ${step}번으로 새로 갈 수 있는 상태: 특별 점프 없이 ${n0}칸, 특별 점프를 써서 ${n1}칸입니다. 아직 집에는 닿지 못했습니다.`, st, vars());
        }
      }
      snap(result < 0 ? curLv : result);
      rec.push(39, result < 0 ? `집에 갈 수 없어 -1입니다.` : `최소 점프 횟수는 ${result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(R, C, k => {
        const r = Math.floor(k / C), c = k % C, a = s.v0[r][c], b = s.v1[r][c];
        const isH = r === H[0] && c === H[1];
        const best = a != null ? a : b;
        let cls = '';
        if (a === s.lv || (a == null && b === s.lv)) cls = 'cur';
        else if (a != null) cls = 'vis';
        else if (b != null) cls = 'fresh';
        if (isH && best != null) cls = 'path';
        return { cls, t: A[r][c], corner: r === S[0] && c === S[1] ? '출발' : isH ? '집' : null, sub: best != null ? `${best}${a == null ? '★' : ''}` : null };
      });
    },
  };
}
