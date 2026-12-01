// ───────── 15924 욱제는 사과팬이야!! ─────────
{
  const MAP = ['EBS', 'BES', 'EEX'], N = MAP.length, M = MAP[0].length;

  SIMS['Main_15924_욱제는사과팬이야'] = {
    summary: `지도의 칸마다 E(오른쪽), S(아래), B(오른쪽이나 아래)가 적혀 있고, 구사과는 아무 칸에서나 출발해 글자대로 움직여 결국 (N, M)에 도착합니다. 가능한 모든 경로의 수를 구합니다.`,
    idea: `dp[i][j] = (i, j)에 도착하는 경로 수로 두면, 어느 칸에서나 출발할 수 있으니 처음에는 모든 칸이 1입니다. 위에서 아래, 왼쪽에서 오른쪽 순서로 보면서 칸의 글자가 가리키는 칸에 자기 값을 더해 주면, 어떤 칸을 볼 때는 그 칸으로 들어오는 경로가 이미 다 모여 있습니다.`,
    input: `${N} ${M}\n${MAP.join('\n')}`,
    output: '12',
    inputNote: `3×3 지도입니다. B 칸에서는 길이 두 갈래로 나뉘어 경로 수가 늘어납니다.`,
    ranges: [[26, 45]],
    legend: [['cur', '지금 보는 칸'], ['fresh', '값을 받은 칸'], ['path', '도착지 (N, M)']],
    gen() {
      const dp = Array.from({ length: N + 1 }, (_, i) => Array(M + 1).fill(i < N ? 1 : 0));
      const st = { dp: dp.map(r => r.slice()), cur: null, to: [] };
      const rec = recorder();
      const vars = () => [['도착지 값', dp[N - 1][M - 1]]];
      rec.push(30, `어느 칸에서나 출발할 수 있으니 모든 칸을 1로 시작합니다.`, st, vars());
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
        const ch = MAP[i][j], to = [];
        if (ch === 'E' || ch === 'B') { dp[i][j + 1] += dp[i][j]; to.push([i, j + 1]); }
        if (ch === 'S' || ch === 'B') { dp[i + 1][j] += dp[i][j]; to.push([i + 1, j]); }
        if (!to.length) continue;
        Object.assign(st, { dp: dp.map(r => r.slice()), cur: [i, j], to });
        rec.push(ch === 'E' ? 35 : ch === 'S' ? 37 : 40, `(${i + 1}, ${j + 1}) '${ch}': 경로 ${dp[i][j]}개를 ${to.map(([a, b]) => `(${a + 1}, ${b + 1})`).map((t, k, arr) => k < arr.length - 1 ? J(t, '과/와') : t).join(' ')}에 더합니다.`, st, vars());
      }
      st.cur = null; st.to = [];
      rec.push(44, `도착지에 모인 경로는 ${dp[N - 1][M - 1]}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 76, O = 8;
      const arrow = { E: '→', S: '↓', B: '↘', X: '★' };
      let o = '';
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
        const cls = s.cur && s.cur[0] === i && s.cur[1] === j ? 'cur' : s.to.some(([a, b]) => a === i && b === j) ? 'fresh' : MAP[i][j] === 'X' ? 'path' : '';
        o += `<g class="ac ${cls}"><rect x="${O + j * S + 2}" y="${O + i * S + 2}" width="${S - 4}" height="${S - 4}" rx="8"/><text x="${O + j * S + S / 2}" y="${O + i * S + S / 2 + 2}" text-anchor="middle">${s.dp[i][j]}</text><text class="cn" x="${O + j * S + 10}" y="${O + i * S + 20}">${MAP[i][j]} ${arrow[MAP[i][j]]}</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + M * S} ${O * 2 + N * S}" role="img" aria-label="지도와 경로 수">${o}</svg>`;
    },
  };
}
