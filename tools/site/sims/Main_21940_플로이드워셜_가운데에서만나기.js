// ───────── 21940 가운데에서 만나기 ─────────
{
  const N = 5, ROADS = [[1, 2, 3], [2, 3, 2], [3, 1, 4], [3, 4, 1], [4, 5, 2], [5, 3, 3], [2, 5, 6], [4, 2, 5]], FRIENDS = [1, 4];
  const INF = Infinity;

  SIMS['Main_21940_플로이드워셜_가운데에서만나기'] = {
    summary: `도시 N개와 일방통행 도로가 있습니다. 친구들이 각자 사는 도시에서 한 도시 X로 갔다가 돌아올 때, 친구들의 왕복 시간 중 최댓값이 가장 작아지는 도시 X를 모두(오름차순) 구합니다.`,
    idea: `도로가 일방통행이라 갈 때와 올 때 거리가 다릅니다. 플로이드-워셜로 모든 도시 쌍의 최단 거리를 구한 뒤, 도시 X마다 친구들의 (친구 → X) + (X → 친구) 중 최댓값을 계산합니다. 그 값이 가장 작은 도시들이 답입니다.`,
    input: `${N} ${ROADS.length}\n${ROADS.map(r => r.join(' ')).join('\n')}\n${FRIENDS.length}\n${FRIENDS.join(' ')}`,
    output: '2 3',
    inputNote: `도시 5개, 일방통행 도로 8개이고 친구는 1번과 4번 도시에 삽니다. 도로가 한 방향이라 표의 (i, j)와 (j, i)가 다릅니다.`,
    ranges: [[62, 95]],
    legend: [['pathsoft', '이번에 거쳐 가는 도시의 행·열'], ['fresh', '이번에 더 짧아진 칸'], ['vis', '거리'], ['path', '답이 되는 도시']],
    gen() {
      const d = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => i === j ? 0 : INF));
      ROADS.forEach(([a, b, t]) => { d[a - 1][b - 1] = Math.min(d[a - 1][b - 1], t); });
      const rec = recorder();
      const st = { d: d.map(r => r.slice()), via: -1, ch: [], times: null, best: [] };
      const vars = () => [['거쳐 가는 도시', st.via < 0 ? '-' : st.via + 1]];
      rec.push(62, `도로 정보로 거리 표를 만듭니다(행 = 출발, 열 = 도착, 길이 없으면 ∞). 이제 거쳐 가는 도시를 1번부터 하나씩 늘립니다.`, st, vars());
      for (let i = 0; i < N; i++) {
        const ch = [];
        for (let j = 0; j < N; j++) { if (i === j) continue; for (let k = 0; k < N; k++) { if (i === k || j === k) continue; if (d[j][i] + d[i][k] < d[j][k]) { d[j][k] = d[j][i] + d[i][k]; ch.push([j, k]); } } }
        Object.assign(st, { d: d.map(r => r.slice()), via: i, ch });
        rec.push(68, `${i + 1}번 도시를 거쳐 가면 더 짧아지는 칸: ${ch.length ? ch.map(([a, b]) => `${a + 1}→${b + 1}(${d[a][b]})`).join(', ') : '없음'}.`, st, vars());
      }
      const times = Array(N).fill(0);
      let min = INF;
      for (let x = 0; x < N; x++) { times[x] = Math.max(...FRIENDS.map(f => d[f - 1][x] + d[x][f - 1])); min = Math.min(min, times[x]); }
      const best = times.map((t, i) => t === min ? i : -1).filter(i => i >= 0);
      Object.assign(st, { via: -1, ch: [], times, best });
      rec.push(80, `도시마다 친구 왕복 시간의 최댓값: ${times.map((t, i) => `${i + 1}번 ${t}`).join(', ')}. 가장 작은 값 ${min}인 도시는 ${best.map(i => i + 1).join(', ')}번입니다.`, st, vars());
      rec.push(92, `답은 ${best.map(i => i + 1).join(' ')}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 40, OY = 26;
      const inner = gridSvg(N, N, k => {
        const r = Math.floor(k / N), c = k % N, v = s.d[r][c];
        const cls = s.ch.some(([a, b]) => a === r && b === c) ? 'fresh' : (s.via === r || s.via === c) ? 'pathsoft' : s.best.includes(c) && FRIENDS.includes(r + 1) ? 'path' : v !== INF ? 'vis' : '';
        return { cls, t: v === INF ? '∞' : v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / N));
      let lab = '';
      for (let c = 0; c < N; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">→${c + 1}</text>`;
      for (let r = 0; r < N; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${r + 1}${FRIENDS.includes(r + 1) ? '★' : ''}</text>`;
      if (s.times) s.times.forEach((t, c) => { lab += `<text x="${OX + 4 + c * cs + cs / 2}" y="${OY + N * cs + 26}" text-anchor="middle" style="font-weight:700;font-size:13px">${t}</text>`; });
      if (s.times) lab += `<text class="cn" x="${OX - 4}" y="${OY + N * cs + 26}" text-anchor="end">최대 왕복</text>`;
      return `<svg class="anim-svg" viewBox="-30 0 ${OX + N * cs + 46} ${OY + N * cs + 36}" role="img" aria-label="최단 거리 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
