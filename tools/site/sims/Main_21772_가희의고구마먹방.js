// ───────── 21772 가희의 고구마 먹방 ─────────
{
  const MAP = ['G.S#.', 'S#SS.', 'S...#', '##S..'], R = MAP.length, C = MAP[0].length, T = 4;
  const DIR = ['→', '←', '↓', '↑'];

  SIMS['Main_21772_가희의고구마먹방'] = {
    summary: `격자에 가희(G), 고구마(S), 장애물(#)이 있습니다. 가희는 1초마다 상하좌우로 한 칸 움직이거나 제자리에 있을 수 있고, 고구마 칸에 가면 그 고구마를 먹습니다(다시 생기지 않음). T초 동안 먹을 수 있는 고구마의 최대 개수를 구합니다.`,
    idea: `T가 작으니 DFS로 T번의 이동을 모두 해 봅니다. 지금 경로에서 이미 지나간 칸은 표시해 두고, 처음 밟는 고구마 칸에서만 먹은 수를 늘립니다. 돌아올 때 표시를 지우면 다른 경로에서는 그 고구마를 다시 먹을 수 있습니다. 왔던 칸으로 되돌아가는 것도 허용하므로 제자리에 머무는 효과도 냅니다.`,
    input: `${R} ${C} ${T}\n${MAP.join('\n')}`,
    output: '3',
    inputNote: `${T}초 동안 움직입니다. 아래로 내려가면 고구마 2개, 오른쪽으로 돌아가면 3개를 먹을 수 있습니다. 6개를 모두 먹기에는 시간이 모자랍니다.`,
    ranges: [[36, 37], [42, 65]],
    legend: [['cur', '가희의 현재 위치'], ['pathsoft', '이번 경로로 지나온 칸'], ['path', '이번 경로에서 먹은 고구마'], ['wall', '장애물']],
    gen() {
      let gx = 0, gy = 0;
      MAP.forEach((r, i) => [...r].forEach((ch, j) => { if (ch === 'G') { gx = i; gy = j; } }));
      const vis = MAP.map(r => [...r].map(() => false));
      const st = { path: [[gx, gy]], ate: [], max: 0, moves: '' };
      const rec = recorder();
      let max = 0;
      const vars = () => [['이동', st.moves || '-'], ['먹은 수', st.ate.length], ['max', max]];
      rec.push(36, `가희는 (${gx + 1}, ${gy + 1})에서 출발합니다. ${T}번 움직이는 모든 경로를 DFS로 살펴보고, 최댓값이 바뀌는 순간을 보여 줍니다.`, st, vars());
      const path = [[gx, gy]], ate = [], moves = [];
      const dx = [0, 0, 1, -1], dy = [1, -1, 0, 0];
      const dfs = (depth, x, y, eat) => {
        if (depth === T) return;
        for (let i = 0; i < 4; i++) {
          const nx = x + dx[i], ny = y + dy[i];
          if (nx < 0 || nx >= R || ny < 0 || ny >= C || MAP[nx][ny] === '#') continue;
          let ne = eat, improved = false;
          if (MAP[nx][ny] === 'S' && !vis[nx][ny]) { ne++; if (ne > max) { max = ne; improved = true; } }
          path.push([nx, ny]); moves.push(DIR[i]);
          const fresh = !vis[nx][ny];
          if (fresh && MAP[nx][ny] === 'S') ate.push([nx, ny]);
          if (improved) {
            Object.assign(st, { path: path.map(p => p.slice()), ate: ate.map(p => p.slice()), moves: moves.join(' ') });
            rec.push(55, `${depth + 1}번째 이동으로 (${nx + 1}, ${ny + 1})의 고구마를 처음 먹어 이번 경로에서 ${ne}개째입니다. 최댓값을 ${J(ne, '으로/로')} 바꿉니다.`, st, vars());
          }
          if (fresh) { vis[nx][ny] = true; dfs(depth + 1, nx, ny, ne); vis[nx][ny] = false; }
          else dfs(depth + 1, nx, ny, ne);
          if (fresh && MAP[nx][ny] === 'S') ate.pop();
          path.pop(); moves.pop();
        }
      };
      dfs(0, gx, gy, 0);
      Object.assign(st, { path: [[gx, gy]], ate: [], moves: '' });
      rec.push(37, `모든 경로를 확인했습니다. 가장 많이 먹은 경로에서 ${max}개를 먹었고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, last = s.path[s.path.length - 1];
      return gridSvg(R, C, k => {
        const r = Math.floor(k / C), c = k % C, ch = MAP[r][c];
        const on = a => a.some(([x, y]) => x === r && y === c);
        const cls = ch === '#' ? 'wall' : last[0] === r && last[1] === c ? 'cur' : on(s.ate) ? 'path' : on(s.path) ? 'pathsoft' : '';
        return { cls, t: ch === 'S' || ch === 'G' ? ch : '', corner: null };
      });
    },
  };
}
