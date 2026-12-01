// ───────── 17953 디저트 ─────────
{
  const N = 5, M = 3;
  const V = [[6, 8, 7, 9, 4], [5, 9, 3, 8, 6], [7, 2, 8, 5, 9]]; // V[디저트][날]

  SIMS['Main_17953_dp_디저트'] = {
    summary: `N일 동안 매일 디저트 M종류 중 하나를 먹습니다. 디저트마다 날짜별 만족감이 정해져 있는데, 전날과 같은 디저트를 먹으면 그날 만족감이 절반(소수점 버림)이 됩니다. N일 동안의 만족감 합의 최댓값을 구합니다.`,
    idea: `dp[i][j] = i일째에 j번 디저트를 먹을 때까지의 최대 만족감입니다. 전날 먹은 디저트 k가 j와 같으면 오늘 만족감의 절반을, 다르면 그대로를 dp[i-1][k]에 더해 그중 최댓값을 고릅니다. 마지막 날의 최댓값이 답입니다.`,
    input: `${N} ${M}\n${V.map(r => r.join(' ')).join('\n')}`,
    output: '42',
    inputNote: `5일, 디저트 3종류입니다. 같은 디저트를 이틀 연속 먹으면 절반이 되므로, 만족감이 높더라도 연달아 먹는 것이 손해일 수 있습니다.`,
    ranges: [[27, 48]],
    legend: [['cur', '방금 채운 날'], ['vis', '채운 칸'], ['path', '마지막 날의 최댓값']],
    gen() {
      const dp = Array.from({ length: N }, () => Array(M).fill(null));
      for (let j = 0; j < M; j++) dp[0][j] = V[j][0];
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), day: 0, best: -1 };
      const vars = () => [['날', st.day + 1]];
      rec.push(29, `1일째에는 각 디저트의 만족감 그대로입니다. 행 = 날, 열 = 디저트입니다.`, st, vars());
      for (let i = 1; i < N; i++) {
        const notes = [];
        for (let j = 0; j < M; j++) {
          let best = 0, bk = 0;
          for (let k = 0; k < M; k++) { const v = dp[i - 1][k] + (j === k ? Math.floor(V[j][i] / 2) : V[j][i]); if (v > best) { best = v; bk = k; } }
          dp[i][j] = best;
          notes.push(`디저트 ${j + 1}: 전날 ${bk + 1}번(${dp[i - 1][bk]}) + ${bk === j ? `절반 ${Math.floor(V[j][i] / 2)}` : V[j][i]} = ${best}`);
        }
        Object.assign(st, { dp: dp.map(r => r.slice()), day: i });
        rec.push(38, `${i + 1}일째: ${notes.join(', ')}.`, st, vars());
      }
      const last = dp[N - 1], m = Math.max(...last);
      Object.assign(st, { best: last.indexOf(m) });
      rec.push(45, `마지막 날의 최댓값은 ${m}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 50, OY = 26;
      const inner = gridSvg(N, M, k => {
        const r = Math.floor(k / M), c = k % M, v = s.dp[r][c];
        if (v == null) return { cls: '', t: '', corner: `+${V[c][r]}` };
        return { cls: r === N - 1 && c === s.best ? 'path' : r === s.day ? 'cur' : 'vis', t: v, corner: `+${V[c][r]}` };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / M));
      let lab = '';
      for (let c = 0; c < M; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">디저트${c + 1}</text>`;
      for (let r = 0; r < N; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${r + 1}일째</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + M * cs + 16} ${OY + N * cs + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
