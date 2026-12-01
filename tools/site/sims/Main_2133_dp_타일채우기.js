// ───────── 2133 타일 채우기 ─────────
{
  const N = 8;

  SIMS['Main_2133_dp_타일채우기'] = {
    summary: `3×N 크기의 벽을 2×1, 1×2 타일로 빈틈없이 채우는 경우의 수를 구합니다.`,
    idea: `폭이 홀수면 칸 수가 홀수라 채울 수 없으므로 짝수 폭만 봅니다. 맨 오른쪽 덩어리가 폭 2인 경우는 모양이 3가지라 dp[i-2] × 3이고, 폭 4, 6, …인 덩어리는 중간에 끊기지 않는 특수한 모양이 폭마다 2가지씩 있어 dp[i-j] × 2를 더합니다. 그래서 dp[i] = 3·dp[i-2] + 2·(dp[i-4] + dp[i-6] + … + dp[0])입니다.`,
    input: `${N}`,
    output: '153',
    inputNote: `폭 8인 벽입니다. dp[0] = 1(아무것도 안 놓는 한 가지)에서 시작합니다.`,
    ranges: [[8, 16]],
    legend: [['cur', '지금 구하는 dp[i]'], ['fresh', '더해지는 이전 값'], ['vis', '구한 값']],
    gen() {
      const dp = Array(N + 1).fill(0); dp[0] = 1;
      const rec = recorder();
      const st = { dp: dp.slice(), cur: 0, use: [] };
      const vars = () => [['i', st.cur]];
      rec.push(9, `dp[0] = 1입니다. 홀수 폭은 0으로 남습니다.`, st, vars());
      for (let i = 2; i <= N; i += 2) {
        const terms = [`3 × dp[${i - 2}]`], vals = [`3 × ${dp[i - 2]}`], use = [i - 2];
        dp[i] += dp[i - 2] * 3;
        for (let j = 4; i >= j; j += 2) { dp[i] += dp[i - j] * 2; terms.push(`2 × dp[${i - j}]`); vals.push(`2 × ${dp[i - j]}`); use.push(i - j); }
        Object.assign(st, { dp: dp.slice(), cur: i, use });
        rec.push(13, `dp[${i}] = ${terms.join(' + ')} = ${vals.join(' + ')} = ${dp[i]}.`, st, vars());
      }
      Object.assign(st, { use: [] });
      rec.push(16, `dp[${N}] = ${dp[N]}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(s.dp, { caption: 'dp[폭] = 채우는 경우의 수', cls: i => i === s.cur ? 'cur' : s.use.includes(i) ? 'fresh' : (i % 2 === 0 && i < s.cur) ? 'vis' : '' });
    },
  };
}
