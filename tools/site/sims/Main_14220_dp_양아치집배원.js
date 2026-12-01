// ───────── 14220 양아치 집배원 ─────────
{
  const D = [[0, 4, 0, 2, 0], [3, 0, 1, 0, 0], [0, 2, 0, 5, 1], [1, 0, 3, 0, 0], [0, 0, 2, 6, 0]], N = D.length, INF = Infinity;

  SIMS['Main_14220_dp_양아치집배원'] = {
    summary: `도시 n개 사이의 일방통행 도로 길이가 행렬로 주어집니다(0이면 길 없음). 아무 도시에서나 출발해 도시를 n번 방문(같은 도시를 다시 방문해도 됨)할 때, 즉 도로를 n-1번 이동할 때 이동 거리 합의 최솟값을 구합니다. 불가능하면 -1입니다.`,
    idea: `dp[i][j] = j번 도시에서 출발해 도로를 i번 이동할 때의 최소 거리입니다. 이동이 0번이면 0이고, i번 이동은 j에서 갈 수 있는 도시 k로 한 번 간 뒤 k에서 i-1번 이동하는 것이므로 dp[i][j] = min(거리[j][k] + dp[i-1][k])입니다. 마지막 행 dp[n-1]의 최솟값이 답입니다.`,
    input: `${N}\n${D.map(r => r.join(' ')).join('\n')}`,
    output: '5',
    inputNote: `도시 5개라 도로를 4번 이동합니다. 짧은 도로(1→4, 2→3, 3→5 등)를 오가며 같은 도시를 다시 들러도 됩니다.`,
    ranges: [[26, 57]],
    legend: [['cur', '방금 채운 행'], ['path', '마지막 행의 최솟값'], ['vis', '채운 칸']],
    gen() {
      const dp = Array.from({ length: N }, (_, i) => Array(N).fill(i === 0 ? 0 : INF));
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), row: 0, best: -1 };
      const vars = () => [['이동 횟수 i', st.row]];
      rec.push(33, `이동 0번이면 어느 도시에서 시작하든 거리 0입니다. 행 = 이동 횟수, 열 = 출발 도시입니다.`, st, vars());
      for (let i = 1; i < N; i++) {
        const notes = [];
        for (let j = 0; j < N; j++) {
          let bk = -1;
          for (let k = 0; k < N; k++) { if (!D[j][k]) continue; if (D[j][k] + dp[i - 1][k] < dp[i][j]) { dp[i][j] = D[j][k] + dp[i - 1][k]; bk = k; } }
          if (bk >= 0) notes.push(`${j + 1}번은 ${bk + 1}번으로 가서(${D[j][bk]}) ${dp[i][j]}`);
        }
        Object.assign(st, { dp: dp.map(r => r.slice()), row: i });
        rec.push(45, `${i}번 이동: ${notes.join(', ')}.`, st, vars());
      }
      const last = dp[N - 1], m = Math.min(...last), bj = last.indexOf(m);
      Object.assign(st, { best: m === INF ? -1 : bj });
      rec.push(54, m === INF ? `${N - 1}번 이동할 수 있는 출발 도시가 없어 -1입니다.` : `마지막 행의 최솟값은 ${bj + 1}번 도시에서 출발하는 ${m}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 54, OY = 26;
      const inner = gridSvg(N, N, k => {
        const r = Math.floor(k / N), c = k % N, v = s.dp[r][c];
        if (r > s.row) return { cls: '', t: '' };
        return { cls: r === N - 1 && c === s.best ? 'path' : r === s.row && r > 0 ? 'cur' : v !== INF ? 'vis' : '', t: v === INF ? '∞' : v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / N));
      let lab = '';
      for (let c = 0; c < N; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${c + 1}번 출발</text>`;
      for (let r = 0; r < N; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${r}번 이동</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + N * cs + 16} ${OY + N * cs + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
