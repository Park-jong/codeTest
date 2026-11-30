// ───────── 29704 벼락치기 ─────────
{
  const T = 5, PR = [[2, 6], [3, 7], [1, 3], [2, 5]];

  SIMS['Main_29704_벼락치기'] = {
    summary: `문제 N개마다 푸는 데 걸리는 일수와, 기한 T일 안에 못 내면 내야 하는 벌금이 있습니다. 한 번에 한 문제씩만 풀 수 있을 때 벌금의 최솟값을 구합니다.`,
    idea: `벌금을 최소로 하는 것은 "푼 문제들의 벌금 합(피한 벌금)"을 최대로 하는 것과 같습니다. 일수를 무게, 벌금을 가치로 보면 0/1 배낭 문제입니다. dp[i][j] = 앞 i개 문제 중 j일 안에 풀어 피할 수 있는 벌금의 최댓값을 채우고, 전체 벌금에서 dp[N][T]를 뺍니다.`,
    input: `${PR.length} ${T}\n${PR.map(p => p.join(' ')).join('\n')}`,
    output: '7',
    inputNote: `문제 4개(일수·벌금: 2·6, 3·7, 1·3, 2·5), 기한 5일. 벌금 합은 21입니다.`,
    ranges: [[23, 36]],
    legend: [['cur', '지금 채우는 dp[i][j]'], ['dep', '참고하는 칸'], ['vis', '채운 칸'], ['path', '이번 문제를 푸는 쪽이 더 나음']],
    gen() {
      const n = PR.length, dp = Array.from({ length: n + 1 }, () => Array(T + 1).fill(0));
      const st = { dp, i: 0, j: 0, deps: [], took: false, sum: 0 };
      const rec = recorder();
      const vars = calc => [['벌금 합 sum', st.sum], ['계산', calc || '-']];
      rec.push(24, '문제를 하나도 고르지 않았거나 0일이면 피한 벌금은 0입니다.', st, vars());
      for (let i = 1; i <= n; i++) {
        const [d, m] = PR[i - 1]; st.sum += m;
        for (let j = 1; j <= T; j++) {
          dp[i][j] = Math.max(dp[i][j - 1], dp[i - 1][j]);
          const skip = dp[i][j]; let take = null;
          st.deps = [[i, j - 1], [i - 1, j]];
          if (j >= d) { take = dp[i - 1][j - d] + m; st.deps.push([i - 1, j - d]); dp[i][j] = Math.max(dp[i][j], take); }
          st.i = i; st.j = j; st.took = take != null && take > skip;
          rec.push(take != null ? 32 : 30, `문제 ${i}(${d}일, 벌금 ${m}) · ${j}일: 안 풀면 max(dp[${i}][${j - 1}], dp[${i - 1}][${j}]) = ${skip}${take != null ? `, 풀면 dp[${i - 1}][${j - d}] + ${m} = ${take}` : `, ${d}일이 필요해 아직 못 풂`} → ${dp[i][j]}`, st, vars(`dp[${i}][${j}] = ${dp[i][j]}`));
        }
      }
      st.i = st.j = 0; st.deps = []; st.took = false;
      rec.push(36, `피할 수 있는 벌금은 최대 dp[${n}][${T}] = ${dp[n][T]}이므로 내야 할 벌금은 ${st.sum} − ${dp[n][T]} = ${st.sum - dp[n][T]}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, n = PR.length, C = 52, LX = 140, TY = 34;
      let o = `<text class="cn" x="${LX + (T + 1) * C / 2}" y="16" text-anchor="middle">j = 쓸 수 있는 일수</text>`;
      for (let j = 0; j <= T; j++) o += `<text class="cap" x="${LX + j * C + C / 2}" y="${TY - 6}" text-anchor="middle">${j}</text>`;
      const done = (i, j) => i < s.i || (i === s.i && j <= s.j) || (s.i === 0 && s.dp[n][T] > 0) || i === 0 || j === 0;
      for (let i = 0; i <= n; i++) {
        const y = TY + i * C;
        o += `<text class="cap" x="6" y="${y + C / 2}">${i === 0 ? '없음' : `문제 ${i}`}</text>${i ? `<text class="cn" x="6" y="${y + C / 2 + 16}">${PR[i - 1][0]}일 · 벌금 ${PR[i - 1][1]}</text>` : ''}`;
        for (let j = 0; j <= T; j++) {
          const x = LX + j * C, isDep = s.deps.some(([a, b]) => a === i && b === j);
          const cls = i === s.i && j === s.j ? (s.took ? 'path' : 'cur') : isDep ? 'dep' : done(i, j) ? 'vis' : 'blank';
          o += `<g class="ac ${cls}"><rect x="${x + 3}" y="${y + 3}" width="${C - 6}" height="${C - 6}" rx="7"/><text x="${x + C / 2}" y="${y + C / 2 + 5}" text-anchor="middle">${done(i, j) ? s.dp[i][j] : ''}</text></g>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${LX + (T + 1) * C + 6} ${TY + (n + 1) * C + 6}" role="img" aria-label="dp 표">${o}</svg>`;
    },
  };
}
