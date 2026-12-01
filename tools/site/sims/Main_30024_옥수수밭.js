// ───────── 30024 옥수수밭 ─────────
{
  const G = [[3, 7, 1, 12, 5], [9, 20, 18, 2, 10], [4, 15, 19, 17, 6], [11, 8, 14, 13, 16]], R = G.length, C = G[0].length, K = 6;

  SIMS['Main_30024_옥수수밭'] = {
    summary: `N×M 옥수수밭의 칸마다 서로 다른 가치가 있습니다. 밭 바깥이나 이미 수확한 칸에서 상하좌우로 맞닿은 옥수수만 수확할 수 있고, 매번 지금 수확할 수 있는 것 중 가치가 가장 높은 옥수수를 수확합니다. K번 수확하는 위치를 순서대로 구합니다.`,
    idea: `"지금 수확할 수 있는 옥수수" 중 최댓값을 반복해서 꺼내야 하므로 최대 힙을 씁니다. 처음에는 가장자리 칸을 모두 넣고, 하나를 수확할 때마다 그 칸의 상하좌우 중 아직 힙에 넣지 않은 칸을 넣습니다. 칸마다 한 번만 넣도록 표시해 둡니다.`,
    input: `${R} ${C}\n${G.map(r => r.join(' ')).join('\n')}\n${K}`,
    output: '4 5\n4 3\n3 3\n2 3\n2 2\n3 4',
    inputNote: `4×5 밭에서 6번 수확합니다. 가운데의 20, 19, 18은 처음에는 수확할 수 없고, 바깥쪽을 먼저 수확해 길이 열려야 닿을 수 있습니다.`,
    ranges: [[17, 27], [33, 54]],
    legend: [['cur', '방금 수확한 칸'], ['dead', '수확한 칸 (왼쪽 위 = 순서)'], ['fresh', '지금 수확할 수 있는 칸 (힙에 있음)']],
    gen() {
      const inQ = G.map(r => r.map(() => false)), done = G.map(r => r.map(() => 0));
      let pq = [];
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (i === 0 || i === R - 1 || j === 0 || j === C - 1) { pq.push([G[i][j], i, j]); inQ[i][j] = true; }
      const rec = recorder();
      const out = [];
      const st = {};
      const snap = (cur) => Object.assign(st, { inQ: inQ.map(r => r.slice()), done: done.map(r => r.slice()), cur });
      const vars = () => [['수확 순서', out.join(' / ') || '-']];
      snap(null);
      rec.push(22, `밭 바깥과 맞닿은 가장자리 칸 ${pq.length}개를 최대 힙에 넣습니다.`, st, vars());
      const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      for (let t = 1; t <= K; t++) {
        pq.sort((a, b) => b[0] - a[0]);
        const [v, x, y] = pq.shift();
        done[x][y] = t; out.push(`${x + 1} ${y + 1}`);
        const added = [];
        for (const [dx, dy] of D) { const nx = x + dx, ny = y + dy; if (nx >= 0 && nx < R && ny >= 0 && ny < C && !inQ[nx][ny]) { inQ[nx][ny] = true; pq.push([G[nx][ny], nx, ny]); added.push(G[nx][ny]); } }
        snap([x, y]);
        rec.push(44, `${t}번째: 힙에서 가장 가치가 높은 ${v}(${x + 1}행 ${y + 1}열)를 수확합니다.${added.length ? ` 맞닿은 ${added.join(', ')}이 새로 수확 가능해져 힙에 넣습니다.` : ' 새로 열리는 칸은 없습니다.'}`.replace(`${v}(${x + 1}행 ${y + 1}열)를`, J(`${v}(${x + 1}행 ${y + 1}열)`, '을/를')).replace(/ (\d+(?:, \d+)*)이 새로/, (m, s) => ` ${J(s, '이/가')} 새로`), st, vars());
      }
      snap(null);
      rec.push(48, `${K}번 수확한 위치를 순서대로 출력합니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(R, C, k => {
        const r = Math.floor(k / C), c = k % C;
        const isCur = s.cur && s.cur[0] === r && s.cur[1] === c;
        const cls = isCur ? 'cur' : s.done[r][c] ? 'dead' : s.inQ[r][c] ? 'fresh' : '';
        return { cls, t: G[r][c], corner: s.done[r][c] ? s.done[r][c] : null };
      });
    },
  };
}
