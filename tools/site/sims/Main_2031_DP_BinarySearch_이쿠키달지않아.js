// ───────── 2031 이 쿠키 달지 않아! ─────────
{
  const T = 20, D = 5, K = 2, FOOD = [12, 4, 2, 18, 9, 5, 11], N = FOOD.length;

  SIMS['Main_2031_DP_BinarySearch_이쿠키달지않아'] = {
    summary: `앞으로 T분 동안 음식 N개를 각각 정해진 시각에 먹습니다. 녹차 한 잔은 마신 시각부터 D분 동안 효과가 있고(마신 시각 t라면 t ~ t+D-1분), 최대 K잔까지 원하는 시각에 마실 수 있습니다. 녹차 효과를 받으며 먹는 음식 수의 최댓값을 구합니다.`,
    idea: `녹차는 어떤 음식을 먹는 순간에 마시는 것이 가장 좋으므로, 음식 시각을 정렬하고 i번째 음식 때 마시면 몇 개를 덮는지(count = 시각이 food[i] + D 이상인 첫 위치 - i)를 이분 탐색으로 구합니다. 같은 방법으로 그 녹차와 겹치지 않는 이전 음식 위치 prev(시각이 food[i] - D 이하인 마지막 위치)도 구합니다. dp[i][j] = 녹차 i잔을 마지막 잔이 j번째 음식 시각 이전이 되도록 마실 때 덮는 최대 개수입니다. j 때 마시지 않거나(dp[i][j-1], dp[i-1][j]), j 때 마시고 그 전은 겹치지 않게 i-1잔으로(dp[i-1][prev] + count) 채우는 것 중 큰 값을 고릅니다.`,
    input: `${T} ${N} ${D} ${K}\n${FOOD.join(' ')}`,
    output: '6',
    inputNote: `녹차 효과는 5분, 2잔까지 마실 수 있습니다. 음식 시각을 정렬하면 2 4 5 9 11 12 18입니다.`,
    ranges: [[19, 52]],
    legend: [['cur', '지금 채우는 칸'], ['vis', '채운 칸'], ['path', '답 dp[K][N-1]'], ['fresh', '이 칸의 녹차가 덮는 음식']],
    gen() {
      const f = FOOD.slice().sort((a, b) => a - b);
      const eff = f.map((t, i) => { let nx = N; for (let j = i; j < N; j++) if (f[j] >= t + D) { nx = j; break; } let pv = -1; for (let j = 0; j <= i; j++) if (f[j] <= t - D) pv = j; return { nx, pv, c: nx - i }; });
      const dp = Array.from({ length: K + 1 }, () => Array(N).fill(0));
      const rec = recorder();
      const st = { f, eff, dp: dp.map(r => r.slice()), cur: null, cover: null, fin: false };
      const vars = () => [['dp 칸', st.cur ? `dp[${st.cur[0]}][${st.cur[1]}]` : '-']];
      rec.push(24, `음식 시각을 정렬하고, 각 음식 때 녹차를 마시면 덮는 개수(아래 숫자)와 겹치지 않는 이전 음식 위치를 이분 탐색으로 구했습니다.`, st, vars());
      for (let i = 1; i <= K; i++) for (let j = 0; j < N; j++) {
        const { pv, c, nx } = eff[j], parts = [`dp[${i - 1}][${j}] = ${dp[i - 1][j]}`, `count = ${c}`];
        dp[i][j] = Math.max(dp[i - 1][j], c);
        if (pv >= 0) { dp[i][j] = Math.max(dp[i][j], dp[i - 1][pv] + c); parts.push(`dp[${i - 1}][${pv}] + ${c} = ${dp[i - 1][pv] + c}`); }
        if (j > 0) { dp[i][j] = Math.max(dp[i][j], dp[i][j - 1]); parts.push(`dp[${i}][${j - 1}] = ${dp[i][j - 1]}`); }
        Object.assign(st, { dp: dp.map(r => r.slice()), cur: [i, j], cover: [j, nx - 1] });
        rec.push(48, `녹차 ${i}잔, 마지막 잔을 ${f[j]}분 이전에 마실 때: ${parts.join(', ')} 중 최댓값 ${dp[i][j]}.`, st, vars());
      }
      Object.assign(st, { cur: null, cover: null, fin: true });
      rec.push(52, `dp[${K}][${N - 1}] = ${dp[K][N - 1]}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 50, OX = 64;
      let o = `<text class="cap" x="4" y="16">음식 시각 (아래: 그때 마시면 덮는 개수)</text>`;
      s.f.forEach((t, j) => {
        const cls = s.cover && j >= s.cover[0] && j <= s.cover[1] ? 'fresh' : '';
        o += `<g class="ac ${cls}"><rect x="${OX + j * S + 2}" y="26" width="${S - 4}" height="${S - 8}" rx="7"/><text x="${OX + j * S + S / 2}" y="52" text-anchor="middle">${t}</text></g><text class="cn" x="${OX + j * S + S / 2}" y="${26 + S + 4}" text-anchor="middle">${s.eff[j].c}개</text>`;
      });
      for (let i = 0; i <= K; i++) {
        const y = 110 + i * S;
        o += `<text class="cn" x="${OX - 8}" y="${y + S / 2}" text-anchor="end">녹차 ${i}잔</text>`;
        for (let j = 0; j < N; j++) {
          const cur = s.cur && s.cur[0] === i && s.cur[1] === j, filled = i === 0 || (s.cur ? i < s.cur[0] || (i === s.cur[0] && j <= s.cur[1]) : f.line !== 24);
          const cls = s.fin && i === K && j === N - 1 ? 'path' : cur ? 'cur' : filled && i > 0 ? 'vis' : '';
          o += `<g class="ac ${cls}"><rect x="${OX + j * S + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${OX + j * S + S / 2}" y="${y + S / 2 + 5}" text-anchor="middle">${filled ? s.dp[i][j] : ''}</text></g>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${OX + N * S + 10} ${116 + (K + 1) * S}" role="img" aria-label="음식 시각과 dp 표">${o}</svg>`;
    },
  };
}
