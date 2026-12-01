// ───────── 2266 금고 테스트 ─────────
{
  const N = 10, K = 3;

  SIMS['Main_2266_금고테스트'] = {
    summary: `N층 빌딩에서 금고가 부서지기 시작하는 층 F를 찾습니다. 금고 K개가 있고 부서진 금고는 다시 쓸 수 없을 때, F가 어디든 확실히 알아내는 데 필요한 최소 낙하 횟수 E(N, K)를 구합니다.`,
    idea: `dp[i][j] = 금고 i+1개로 j층 범위를 확인하는 최소 횟수입니다. 금고가 1개면 아래부터 하나씩 떨어뜨려야 하니 j번입니다. 금고가 더 있으면 k층에서 한 번 떨어뜨려 봅니다. 부서지면 금고 하나를 잃고 아래 k-1층을, 안 부서지면 같은 금고 수로 위 j-k층을 확인해야 하므로 max(dp[i-1][k-1], dp[i][j-k]) + 1이고, k를 모두 해 봐서 최솟값을 고릅니다.`,
    input: `${N} ${K}`,
    output: '4',
    inputNote: `10층, 금고 3개입니다. 금고가 많아질수록 같은 층 수를 더 적은 횟수로 확인할 수 있습니다.`,
    ranges: [[19, 45]],
    legend: [['cur', '방금 채운 행'], ['path', '목표 칸 dp[K-1][N]'], ['vis', '채운 칸']],
    gen() {
      const dp = Array.from({ length: K }, () => Array(N + 1).fill(null));
      for (let j = 0; j <= N; j++) dp[0][j] = j;
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), row: 0, fin: false };
      const vars = () => [['금고 수', st.row + 1]];
      rec.push(27, `금고가 1개면 부서지면 끝이라 1층부터 차례로 떨어뜨려야 하므로 j층에 j번입니다.`, st, vars());
      for (let i = 1; i < K; i++) {
        dp[i][0] = 0;
        let ex = '';
        for (let j = 1; j <= N; j++) {
          let best = Infinity, bk = 0;
          for (let k = 1; k <= j; k++) { const v = Math.max(dp[i - 1][k - 1], dp[i][j - k]) + 1; if (v < best) { best = v; bk = k; } }
          dp[i][j] = best;
          if (j === N) ex = `예를 들어 ${N}층은 ${bk}층에서 먼저 떨어뜨리면 부서질 때 아래 ${bk - 1}층(금고 ${i}개로 ${dp[i - 1][bk - 1]}번), 안 부서질 때 위 ${N - bk}층(금고 ${i + 1}개로 ${dp[i][N - bk]}번) 중 큰 쪽 + 1 = ${best}번이 가장 적습니다.`;
        }
        Object.assign(st, { dp: dp.map(r => r.slice()), row: i });
        rec.push(35, `금고 ${i + 1}개 행을 채웁니다. 각 j마다 첫 낙하 층 k를 모두 해 봅니다. ${ex}`, st, vars());
      }
      Object.assign(st, { fin: true });
      rec.push(22, `E(${N}, ${K}) = dp[${K - 1}][${N}] = ${dp[K - 1][N]}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 54, OY = 26;
      const inner = gridSvg(K, N + 1, k => {
        const r = Math.floor(k / (N + 1)), c = k % (N + 1), v = s.dp[r][c];
        if (v == null) return { cls: '', t: '' };
        return { cls: s.fin && r === K - 1 && c === N ? 'path' : r === s.row ? 'cur' : 'vis', t: v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / (N + 1)));
      let lab = '';
      for (let c = 0; c <= N; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${c}층</text>`;
      for (let r = 0; r < K; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">금고 ${r + 1}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + (N + 1) * cs + 16} ${OY + K * cs + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
