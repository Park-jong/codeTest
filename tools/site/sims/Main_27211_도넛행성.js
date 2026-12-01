// ───────── 27211 도넛 행성 ─────────
{
  const MAP = [[0, 1, 1, 0, 0, 1], [1, 1, 0, 1, 1, 1], [0, 1, 1, 1, 0, 0], [1, 0, 0, 1, 1, 1], [0, 1, 1, 0, 1, 0]];
  const N = MAP.length, M = MAP[0].length;

  SIMS['Main_27211_도넛행성'] = {
    summary: `N×M 격자 모양의 도넛 행성에 빈 땅(0)과 숲(1)이 있습니다. 왼쪽 끝과 오른쪽 끝, 위쪽 끝과 아래쪽 끝이 서로 이어져 있을 때, 상하좌우로 이어진 빈 땅 구역이 몇 개인지 구합니다.`,
    idea: `빈 칸을 만날 때마다 구역 수를 1 늘리고 BFS로 그 구역을 모두 채웁니다. 다음 칸 좌표를 (x + dx + N) % N, (y + dy + M) % M으로 계산하면 끝에서 반대쪽 끝으로 넘어가는 이동이 자연스럽게 처리됩니다.`,
    input: `${N} ${M}\n${MAP.map(r => r.join(' ')).join('\n')}`,
    output: '5',
    inputNote: `왼쪽 위 (1, 1)은 아래쪽 끝 (5, 1)과, (5, 1)은 다시 오른쪽 끝 (5, 6)과 이어져 한 구역이 됩니다. 끝이 이어지지 않는 보통 격자였다면 따로 셌을 구역들입니다.`,
    ranges: [[32, 60]],
    legend: [['wall', '숲'], ['path', '방금 채운 구역'], ['vis', '이미 센 구역 (숫자 = 구역 번호)']],
    gen() {
      const map = MAP.map(r => r.slice()), id = MAP.map(r => r.map(() => 0));
      const st = { id: id.map(r => r.slice()), cur: 0, wrap: [] };
      const rec = recorder();
      let count = 0;
      const vars = () => [['count', count]];
      rec.push(35, `왼쪽 위부터 빈 칸을 찾습니다. 찾을 때마다 새 구역입니다.`, st, vars());
      const dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
        if (map[i][j] !== 0) continue;
        count++;
        const q = [[i, j]]; map[i][j] = 1; id[i][j] = count; const cells = [[i, j]], wraps = [];
        while (q.length) {
          const [x, y] = q.shift();
          for (let d = 0; d < 4; d++) {
            const rx = x + dx[d], ry = y + dy[d], nx = (rx + N) % N, ny = (ry + M) % M;
            if (map[nx][ny] === 0) { map[nx][ny] = 1; id[nx][ny] = count; q.push([nx, ny]); cells.push([nx, ny]); if (rx !== nx || ry !== ny) wraps.push(`(${x + 1}, ${y + 1})→(${nx + 1}, ${ny + 1})`); }
          }
        }
        Object.assign(st, { id: id.map(r => r.slice()), cur: count, wrap: wraps });
        rec.push(39, `(${i + 1}, ${j + 1})에서 ${count}번째 구역을 찾아 BFS로 ${cells.length}칸을 채웁니다.${wraps.length ? ` 끝을 넘어 ${J(wraps.join(', '), '으로/로')} 이어진 칸도 같은 구역입니다.` : ''}`, st, vars());
      }
      st.cur = 0;
      rec.push(43, `빈 땅 구역은 모두 ${count}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(N, M, i => {
        const r = Math.floor(i / M), c = i % M, v = s.id[r][c];
        return { cls: MAP[r][c] ? 'wall' : v === s.cur && v ? 'path' : v ? 'vis' : '', t: v || '' };
      });
    },
  };
}
