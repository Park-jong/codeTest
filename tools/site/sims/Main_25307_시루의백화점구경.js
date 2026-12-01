// ───────── 25307 시루의 백화점 구경 ─────────
{
  const MAP = [[4, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 0, 2], [2, 0, 0, 0, 0, 0], [0, 3, 0, 0, 0, 0]], R = MAP.length, C = MAP[0].length, K = 2;
  const D = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  SIMS['Main_25307_시루의백화점구경'] = {
    summary: `격자 백화점에 빈칸(0), 기둥(1), 의자(2), 마네킹(3), 시루의 출발점(4)이 있습니다. 시루는 기둥을 지날 수 없고, 마네킹과의 맨해튼 거리가 K 이하인 칸도 쓰지 않습니다(출발점은 예외). 가장 가까운 의자까지 움직이는 칸 수를 구하고, 없으면 -1입니다.`,
    idea: `먼저 모든 마네킹을 큐에 넣고 K칸까지 BFS를 퍼뜨려, 닿는 칸을 기둥처럼 막습니다(장애물이 있어도 맨해튼 거리는 그대로이므로 기둥을 넘어서도 퍼집니다). 그다음 출발점에서 BFS를 돌려 막히지 않은 칸으로만 넓혀 가다가 처음 의자를 만나는 순간의 거리가 답입니다.`,
    input: `${R} ${C} ${K}\n${MAP.map(r => r.join(' ')).join('\n')}`,
    output: '7',
    inputNote: `K = 2입니다. 왼쪽 아래 의자는 출발점에서 3칸이면 가지만 마네킹과 거리 2라 쓸 수 없고, 오른쪽 의자까지 7칸을 가야 합니다.`,
    ranges: [[41, 43], [48, 89]],
    legend: [['cur', '이번 거리에서 새로 닿은 칸'], ['dead', '마네킹 때문에 막힌 칸 (아래 숫자 = 마네킹과의 거리)'], ['wall', '기둥'], ['vis', '시루가 도달한 칸 (아래 = 거리)'], ['path', '찾은 의자']],
    gen() {
      const store = MAP.map(r => r.slice()), vis = MAP.map(r => r.map(() => false));
      const mdist = MAP.map(r => r.map(() => null)), sdist = MAP.map(r => r.map(() => null));
      let q = [], sx = 0, sy = 0;
      MAP.forEach((r, i) => r.forEach((v, j) => { if (v === 3) { q.push([i, j, 0]); vis[i][j] = true; store[i][j] = 1; mdist[i][j] = 0; } else if (v === 4) { sx = i; sy = j; } }));
      const rec = recorder();
      const st = {};
      const snap = (o) => Object.assign(st, { mdist: mdist.map(r => r.slice()), sdist: sdist.map(r => r.slice()), found: null, front: [] }, o);
      const vars = () => [['단계', st.phase], ['거리', st.lv ?? '-']];
      snap({ phase: '마네킹', lv: 0 });
      rec.push(41, `마네킹 칸을 큐에 넣고 막습니다. 여기서 거리 ${K}까지 퍼지는 칸은 모두 시루가 쓸 수 없습니다.`, st, vars());
      for (let lv = 1; lv <= K; lv++) {
        const next = [], marked = [];
        for (const [x, y, c] of q) for (const [dx, dy] of D) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= R || ny >= C || c + 1 > K || vis[nx][ny]) continue;
          if (store[nx][ny] !== 4) { store[nx][ny] = 1; vis[nx][ny] = true; mdist[nx][ny] = c + 1; marked.push(MAP[nx][ny]); }
          next.push([nx, ny, c + 1]);
        }
        q = next;
        snap({ phase: '마네킹', lv, front: next.map(([a, b]) => [a, b]) });
        const chairs = marked.filter(v => v === 2).length;
        rec.push(57, `마네킹과 거리 ${lv}인 칸 ${next.length}개를 막습니다.${chairs ? ` 그중 의자 ${chairs}개도 마네킹과 너무 가까워 쓸 수 없게 됩니다.` : ''}${marked.some(v => v === 1) ? ' 기둥 칸도 거쳐서 퍼집니다.' : ''}`, st, vars());
      }
      // 시루 BFS
      q = [[sx, sy, 0]]; vis[sx][sy] = true; sdist[sx][sy] = 0;
      snap({ phase: '시루', lv: 0, front: [[sx, sy]] });
      rec.push(73, `이제 출발점 (${sx + 1}, ${sy + 1})에서 BFS를 시작합니다. 막힌 칸과 기둥은 지나갈 수 없습니다.`, st, vars());
      let ans = -1, found = null;
      for (let lv = 1; q.length && ans < 0; lv++) {
        const next = [];
        outer: for (const [x, y, c] of q) for (const [dx, dy] of D) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= R || ny >= C || vis[nx][ny] || store[nx][ny] === 1) continue;
          if (store[nx][ny] === 2) { ans = c + 1; found = [nx, ny]; sdist[nx][ny] = c + 1; break outer; }
          next.push([nx, ny, c + 1]); vis[nx][ny] = true; sdist[nx][ny] = c + 1;
        }
        q = next;
        snap({ phase: '시루', lv, front: next.map(([a, b]) => [a, b]), found });
        rec.push(found ? 82 : 84, found ? `거리 ${lv}에서 의자 (${found[0] + 1}, ${found[1] + 1})에 닿았습니다. BFS라 처음 만난 의자가 가장 가깝습니다.` : `거리 ${lv}인 칸 ${next.length}개까지 넓혔습니다. 아직 쓸 수 있는 의자가 없습니다.`, st, vars());
      }
      snap({ phase: '끝', lv: ans, found });
      rec.push(43, ans < 0 ? `갈 수 있는 의자가 없어 -1입니다.` : `시루가 소모하는 체력의 최솟값은 ${ans}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(R, C, k => {
        const r = Math.floor(k / C), c = k % C, v = MAP[r][c];
        const isF = s.found && s.found[0] === r && s.found[1] === c;
        const fr = s.front.some(([a, b]) => a === r && b === c);
        let cls = '', sub = null;
        if (isF) cls = 'path';
        else if (v === 1) cls = 'wall';
        else if (s.mdist[r][c] != null) { cls = fr && s.phase === '마네킹' ? 'cur' : 'dead'; sub = s.mdist[r][c]; }
        else if (s.sdist[r][c] != null) { cls = fr && s.phase === '시루' ? 'cur' : 'vis'; sub = s.sdist[r][c]; }
        const t = v === 2 ? '의자' : v === 3 ? '마네킹' : v === 4 ? '시루' : '';
        return { cls, t, sub };
      });
    },
  };
}
