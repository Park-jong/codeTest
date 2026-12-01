// ───────── 2151 거울 설치 ─────────
{
  const ROOM = ['#..!*', '**..*', '.!...', '.**..', '...!#'], N = ROOM.length;
  const dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];

  SIMS['Main_2151_bfs_거울설치'] = {
    summary: `N×N 집에 문 두 개(#), 벽(*), 거울을 놓을 수 있는 자리(!), 빈칸(.)이 있습니다. 한쪽 문에서 빛을 쏘아 다른 문까지 보내려면 거울 자리에 45도 거울을 놓아 빛을 꺾어야 합니다. 필요한 거울의 최소 개수를 구합니다.`,
    idea: `상태를 (칸, 빛의 방향)으로 두고, 거울 개수가 적은 상태부터 꺼내는 우선순위 큐로 탐색합니다(0-1 BFS와 같은 효과). 빛은 같은 방향으로 계속 나아가고, 거울 자리에서는 왼쪽·오른쪽으로 90도 꺾인 상태를 거울 수 + 1로 넣습니다. 다른 문에 처음 닿는 순간의 거울 수가 답입니다.`,
    input: `${N}\n${ROOM.join('\n')}`,
    output: '2',
    inputNote: `왼쪽 위 문에서 오른쪽 아래 문까지 빛을 보냅니다. 오른쪽으로 나아가다 (1, 4)의 거울 자리에서 아래로, 다시 (5, 4)에서 오른쪽으로 꺾어야 닿습니다.`,
    ranges: [[39, 101]],
    legend: [['cur', '이번 거울 수로 새로 닿은 칸'], ['vis', '이미 닿은 칸 (아래 = 필요한 거울 수)'], ['wall', '벽'], ['fresh', '거울 자리 (!)'], ['path', '도착한 문']],
    gen() {
      let sx = -1, sy = -1, ex = 0, ey = 0;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (ROOM[i][j] === '#') { if (sx < 0) { sx = i; sy = j; } else { ex = i; ey = j; } }
      const vis = ROOM.map(r => [...r].map(() => Array(4).fill(false)));
      const best = ROOM.map(r => [...r].map(() => null)); best[sx][sy] = 0;
      const mt = (mx, my) => mx === 1 ? 0 : mx === -1 ? 1 : my === 1 ? 2 : 3;
      const ok = (x, y) => x >= 0 && x < N && y >= 0 && y < N && ROOM[x][y] !== '*';
      let pq = [];
      for (let i = 0; i < 4; i++) { const x = sx + dx[i], y = sy + dy[i]; if (ok(x, y)) { pq.push({ x, y, mx: dx[i], my: dy[i], m: 0 }); vis[sx][sy][i] = true; } }
      const rec = recorder();
      const st = {};
      let level = -1, newCells = [];
      const flush = (lv) => { Object.assign(st, { best: best.map(r => r.slice()), fresh: newCells.slice(), lv }); rec.push(53, `거울 ${lv}개로 빛이 새로 닿는 칸이 ${newCells.length}곳입니다.`, st, vars()); newCells = []; };
      const vars = () => [['거울 수', st.lv ?? 0]];
      Object.assign(st, { best: best.map(r => r.slice()), fresh: [], lv: 0, end: null });
      rec.push(42, `시작 문 (${sx + 1}, ${sy + 1})에서 네 방향으로 빛을 쏩니다(거울 0개).`, st, vars());
      let ans = -1;
      while (pq.length) {
        pq.sort((a, b) => a.m - b.m);
        const c = pq.shift();
        const t = mt(c.mx, c.my);
        if (vis[c.x][c.y][t]) continue;
        if (c.m !== level) { if (level >= 0 && newCells.length) flush(level); level = c.m; }
        vis[c.x][c.y][t] = true;
        if (best[c.x][c.y] == null) { best[c.x][c.y] = c.m; newCells.push([c.x, c.y]); }
        if (c.x === ex && c.y === ey) { ans = c.m; break; }
        const nx = c.x + c.mx, ny = c.y + c.my;
        if (ok(nx, ny) && !vis[nx][ny][t]) pq.push({ x: nx, y: ny, mx: c.mx, my: c.my, m: c.m });
        if (ROOM[c.x][c.y] === '!') for (const [mx, my] of [[c.my, c.mx], [-c.my, -c.mx]]) { const x = c.x + mx, y = c.y + my; if (ok(x, y) && !vis[x][y][mt(mx, my)]) pq.push({ x, y, mx, my, m: c.m + 1 }); }
      }
      if (newCells.length) flush(level);
      Object.assign(st, { fresh: [], end: [ex, ey] });
      rec.push(57, `거울 ${ans}개를 쓴 빛이 반대쪽 문 (${ex + 1}, ${ey + 1})에 처음 닿았습니다. 필요한 거울은 최소 ${ans}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(N, N, k => {
        const r = Math.floor(k / N), c = k % N, ch = ROOM[r][c];
        if (ch === '*') return { cls: 'wall', t: '' };
        const isEnd = s.end && s.end[0] === r && s.end[1] === c;
        const isNew = s.fresh.some(([a, b]) => a === r && b === c);
        const cls = isEnd ? 'path' : isNew ? 'cur' : s.best[r][c] != null ? 'vis' : ch === '!' ? 'fresh' : '';
        return { cls, t: ch === '.' ? '' : ch, sub: s.best[r][c] != null ? s.best[r][c] : null };
      });
    },
  };
}
