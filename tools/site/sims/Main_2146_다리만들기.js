// ───────── 2146 다리 만들기 ─────────
{
  const MAP = [[1, 1, 0, 0, 0, 0], [1, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1], [0, 1, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
  const N = MAP.length, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  SIMS['Main_2146_다리만들기'] = {
    summary: `N×N 지도에서 1은 육지, 0은 바다이고 상하좌우로 붙은 육지가 한 섬입니다. 서로 다른 두 섬을 잇는 다리(바다 칸으로만 이루어진 경로) 하나를 놓을 때 가장 짧은 다리의 길이를 구합니다.`,
    idea: `먼저 BFS로 섬마다 번호를 붙입니다. 그다음 모든 섬의 육지를 한꺼번에 큐에 넣고 바다로 동시에 넓혀 갑니다. 바다 칸에는 처음 닿은 섬의 번호와 그 섬에서의 거리를 적습니다. 넓혀 가다 다른 섬이 이미 차지한 칸을 만나면 두 거리의 합이 그 두 섬 사이 다리 길이입니다. 같은 거리 단계를 다 본 뒤 멈추면 그것이 최소입니다.`,
    input: `${N}\n${MAP.map(r => r.join(' ')).join('\n')}`,
    output: '2',
    inputNote: `6×6 지도, 섬 3개. 왼쪽 위 섬과 왼쪽 아래 섬 사이가 가장 가깝습니다.`,
    ranges: [[30, 65]],
    legend: [['dep', '섬 (모서리 숫자 = 섬 번호)'], ['vis', '섬에서 넓혀 간 바다 (숫자 = 거리)'], ['path', '두 섬의 영역이 만난 곳'], ['blank', '아직 닿지 않은 바다']],
    gen() {
      const set = Array.from({ length: N }, () => Array(N).fill(0)), move = Array.from({ length: N }, () => Array(N).fill(0));
      const st = { set, move, phase: 'label', meet: [], result: null, step: 0 };
      const rec = recorder();
      const vars = () => [['넓힌 거리', st.step], ['최소 다리', st.result ?? '-']];
      let num = 0;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        if (MAP[i][j] !== 1 || set[i][j]) continue;
        const id = ++num, q = [[i, j]]; set[i][j] = id; let size = 1;
        while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N || !MAP[nx][ny] || set[nx][ny]) continue; set[nx][ny] = id; q.push([nx, ny]); size++; } }
        rec.push(65, `(${i + 1}, ${j + 1})에서 이어진 육지 ${size}칸을 ${id}번 섬으로 표시합니다.`, st, vars());
      }
      st.phase = 'bfs';
      const q = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (MAP[i][j]) q.push([i, j]);
      rec.push(32, `모든 섬의 육지 ${q.length}칸을 거리 0으로 큐에 넣고, 바다 쪽으로 동시에 넓혀 갑니다.`, st, vars());
      let result = Infinity, step = 0;
      const flush = () => { st.step = step + 1; rec.push(53, `각 섬의 영역이 바다로 한 칸 더 커져, 거리 ${step + 1}인 바다 칸까지 차지했습니다.`, st, vars()); };
      while (q.length) {
        const [x, y] = q.shift();
        if (step !== move[x][y] && result !== Infinity) break;
        if (move[x][y] !== step) { flush(); step = move[x][y]; }
        for (const [dx, dy] of D4) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= N || ny >= N || MAP[nx][ny] === 1 || set[x][y] === set[nx][ny]) continue;
          if (set[nx][ny] !== 0) {
            const len = move[x][y] + move[nx][ny];
            if (len < result) { result = len; st.result = len; st.meet = [[x, y], [nx, ny]]; st.step = step;
              rec.push(48, `${set[x][y]}번 섬의 영역(거리 ${move[x][y]})이 ${set[nx][ny]}번 섬의 영역(거리 ${move[nx][ny]})과 만났습니다. 다리 길이 ${move[x][y]} + ${move[nx][ny]} = ${len}.`, st, vars()); }
            continue;
          }
          q.push([nx, ny]); set[nx][ny] = set[x][y]; move[nx][ny] = move[x][y] + 1;
        }
      }
      rec.push(56, `같은 거리 단계까지 확인하고 멈춥니다. 가장 짧은 다리의 길이는 ${result}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 54, O = 6;
      let o = '';
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = O + j * S, y = O + i * S, land = MAP[i][j] === 1, meet = s.meet.some(([a, b]) => a === i && b === j);
        const cls = meet ? 'path' : land ? (s.set[i][j] ? 'dep' : 'raw2') : s.set[i][j] ? 'vis' : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${x + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle">${!land && s.set[i][j] ? s.move[i][j] : land ? '' : ''}</text>${s.set[i][j] ? `<text class="cn" x="${x + 8}" y="${y + 15}">${s.set[i][j]}</text>` : ''}</g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + N * S} ${O * 2 + N * S}" style="max-width:${(O * 2 + N * S) * 1.25}px" role="img" aria-label="섬 지도">${o}</svg>`;
    },
  };
}
