// ───────── 2194 유닛 이동시키기 ─────────
{
  const N = 5, M = 6, A = 2, B = 2, OBS = [[1, 3], [4, 4], [1, 5]], S = [1, 1], E = [4, 5];

  SIMS['Main_2194_유닛이동시키기'] = {
    summary: `N×M 맵에서 A×B 크기 유닛을 상하좌우로 한 칸씩 움직여, 왼쪽 위 칸 기준 시작점에서 도착점까지 옮기는 최소 이동 횟수를 구합니다. 유닛의 어느 부분도 장애물에 닿거나 맵 밖으로 나가면 안 됩니다.`,
    idea: `유닛을 왼쪽 위 한 칸으로만 생각합니다. 장애물 (x, y)가 있으면 왼쪽 위 칸이 (x-A+1~x, y-B+1~y)에 오는 순간 유닛이 장애물을 덮으므로, 그 범위를 미리 막힌 칸으로 표시합니다. 그러면 남은 문제는 범위(N-A+1, M-B+1) 안에서 한 점을 옮기는 평범한 BFS입니다.`,
    input: `${N} ${M} ${A} ${B} ${OBS.length}\n${OBS.map(o => o.join(' ')).join('\n')}\n${S.join(' ')}\n${E.join(' ')}`,
    output: '7',
    inputNote: `5×6 맵에 2×2 유닛, 장애물 3개. 유닛의 왼쪽 위 칸은 1~4행, 1~5열에만 올 수 있고, 위쪽 장애물 때문에 한 줄 내려가서 돌아가야 합니다.`,
    ranges: [[18, 59]],
    legend: [['wall', '장애물'], ['att', '왼쪽 위 칸이 올 수 없는 칸'], ['vis', 'BFS로 닿은 칸 (숫자 = 이동 횟수)'], ['cur', '유닛']],
    gen() {
      const ban = Array.from({ length: N + 1 }, () => Array(M + 1).fill(false));
      const dist = Array.from({ length: N + 1 }, () => Array(M + 1).fill(-1));
      const st = { ban, dist, unit: S, obs: [] };
      const rec = recorder();
      const vars = () => [['이동 범위', `1~${N - A + 1}행, 1~${M - B + 1}열`]];
      OBS.forEach(([x, y]) => {
        for (let j = 0; j < A; j++) for (let j2 = 0; j2 < B; j2++) if (x - j > 0 && y - j2 > 0) ban[x - j][y - j2] = true;
        st.obs.push([x, y]);
        rec.push(26, `장애물 (${x},${y}): 유닛의 왼쪽 위 칸이 (${Math.max(1, x - A + 1)}~${x}, ${Math.max(1, y - B + 1)}~${y}) 안에 오면 이 장애물을 덮으므로 막습니다.`, st, vars());
      });
      dist[S[0]][S[1]] = 0;
      const q = [[...S, 0]], dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];
      rec.push(44, `시작점 (${S.join(',')})에서 BFS를 시작합니다.`, st, vars());
      let level = 0;
      while (q.length) {
        const [x, y, t] = q.shift();
        for (let i = 0; i < 4; i++) {
          const nx = x + dx[i], ny = y + dy[i];
          if (nx <= 0 || ny <= 0 || nx > N - A + 1 || ny > M - B + 1 || ban[nx][ny] || dist[nx][ny] >= 0) continue;
          dist[nx][ny] = t + 1;
          if (nx === E[0] && ny === E[1]) { st.unit = E; rec.push(54, `${t + 1}번째 이동으로 도착점 (${E.join(',')})에 닿았습니다. 출력 ${t + 1}이 실제 실행 결과와 같습니다.`, st, vars()); return rec.frames; }
          q.push([nx, ny, t + 1]);
        }
        if (!q.length || q[0][2] > level) {
          level++;
          const cells = []; for (let r = 1; r <= N; r++) for (let c = 1; c <= M; c++) if (dist[r][c] === level) cells.push(`(${r},${c})`);
          if (cells.length) rec.push(55, `이동 ${level}번으로 갈 수 있는 칸: ${cells.join(' ')}.`, st, vars());
        }
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s, Sz = 52, O = 6;
      let o = '';
      for (let r = 1; r <= N; r++) for (let c = 1; c <= M; c++) {
        const isObs = s.obs.some(([x, y]) => x === r && y === c), out = r > N - A + 1 || c > M - B + 1, d = s.dist[r][c];
        const cls = isObs ? 'wall' : s.ban[r][c] ? 'att' : d >= 0 ? 'vis' : out ? 'blank' : '';
        o += `<g class="ac ${cls}"><rect x="${O + (c - 1) * Sz + 1.5}" y="${O + (r - 1) * Sz + 1.5}" width="${Sz - 3}" height="${Sz - 3}" rx="6"/><text x="${O + (c - 1) * Sz + Sz / 2}" y="${O + (r - 1) * Sz + Sz / 2 + 5}" text-anchor="middle">${r === E[0] && c === E[1] && d < 0 ? 'E' : d >= 0 ? d : ''}</text></g>`;
      }
      const [ur, uc] = s.unit;
      o += `<rect x="${O + (uc - 1) * Sz + 4}" y="${O + (ur - 1) * Sz + 4}" width="${B * Sz - 8}" height="${A * Sz - 8}" rx="10" style="fill:none;stroke:var(--accent);stroke-width:4"/>`;
      return `<svg class="anim-svg" viewBox="0 0 ${2 * O + M * Sz} ${2 * O + N * Sz}" role="img" aria-label="맵과 유닛">${o}</svg>`;
    },
  };
}
