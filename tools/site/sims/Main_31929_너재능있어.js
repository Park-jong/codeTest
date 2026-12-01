// ───────── 31929 너 재능 있어 ─────────
{
  const W = [60, 50, 40], L = [70, 30], K = 100, N = W.length, M = L.length;
  // 풀이의 lose(): 점수가 K의 배수가 아니면 지금 구간 안에서만 잃는다 (보호권)
  const lose = (s, j) => { let d = s >= 0 ? Math.min(s % K, L[j - 1]) : Math.min(K + (s % K), L[j - 1]); if (d === 0) d = L[j - 1]; return s - d; };

  SIMS['Main_31929_너재능있어'] = {
    summary: `앞으로 N번 이기고 M번 집니다. i번째 승리는 W_i점을 얻고, j번째 패배는 L_j점을 잃지만, K점마다 보호권이 있어 점수가 K의 배수가 아니면 지금 구간 아래로는 떨어지지 않습니다. 승패 순서를 정해 마지막 점수를 최대로 만듭니다.`,
    idea: `승리와 패배는 각자 정해진 순서대로 일어나므로, 상태는 (이긴 횟수, 진 횟수)뿐입니다. dp[i][j] = i번 이기고 j번 졌을 때의 최대 점수로 두고, 마지막 게임이 승리였던 경우와 패배였던 경우 중 큰 값을 고릅니다. 보호권 때문에 점수가 높을수록 손해가 작으니, 최대 점수만 들고 가도 됩니다.`,
    input: `${N}\n${W.join(' ')}\n${M}\n${L.join(' ')}\n${K}`,
    output: '110',
    inputNote: `K = 100이라 점수가 160일 때 지면 100까지만 떨어집니다. 첫 패배(70점)를 언제 하느냐에 따라 보호권 덕을 보는 정도가 달라집니다.`,
    ranges: [[34, 65]],
    legend: [['cur', '지금 채우는 칸'], ['dep', '더 좋았던 이전 칸'], ['vis', '채운 칸']],
    gen() {
      const dp = Array.from({ length: N + 1 }, () => Array(M + 1).fill(null)); dp[0][0] = 0;
      const st = { dp, cur: null, from: null };
      const rec = recorder();
      const vars = () => [['dp[N][M]', dp[N][M] ?? '-']];
      for (let i = 1; i <= N; i++) dp[i][0] = dp[i - 1][0] + W[i - 1];
      for (let j = 1; j <= M; j++) dp[0][j] = lose(dp[0][j - 1], j);
      st.dp = dp.map(r => r.slice());
      rec.push(41, `이기기만 한 경우(첫 열)와 지기만 한 경우(첫 행)를 먼저 채웁니다.`, st, vars());
      for (let i = 1; i <= N; i++) for (let j = 1; j <= M; j++) {
        const a = dp[i - 1][j] + W[i - 1], b = lose(dp[i][j - 1], j);
        dp[i][j] = Math.max(a, b);
        Object.assign(st, { dp: dp.map(r => r.slice()), cur: [i, j], from: a >= b ? [i - 1, j] : [i, j - 1] });
        rec.push(45, `(${i}승, ${j}패): 마지막이 승리면 ${dp[i - 1][j]} + ${W[i - 1]} = ${a}, 패배면 ${dp[i][j - 1]}에서 ${dp[i][j - 1] - b}점 잃어 ${b}. 큰 값 ${dp[i][j]}.`, st, vars());
      }
      st.cur = null; st.from = null;
      rec.push(48, `${J(`dp[${N}][${M}] = ${dp[N][M]}`, '이/가')} 답이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 70, X0 = 90, Y0 = 40;
      let o = `<text class="cap" x="4" y="22">승↓ 패→</text>`;
      for (let j = 0; j <= M; j++) o += `<text class="cn" x="${X0 + j * S + S / 2}" y="${Y0 - 8}" text-anchor="middle">${j}패${j ? ` (-${L[j - 1]})` : ''}</text>`;
      for (let i = 0; i <= N; i++) {
        o += `<text class="cn" x="${X0 - 8}" y="${Y0 + i * 44 + 26}" text-anchor="end">${i}승${i ? ` (+${W[i - 1]})` : ''}</text>`;
        for (let j = 0; j <= M; j++) {
          const v = s.dp[i][j], cls = s.cur && s.cur[0] === i && s.cur[1] === j ? 'cur' : s.from && s.from[0] === i && s.from[1] === j ? 'dep' : v != null ? 'vis' : 'blank';
          o += `<g class="ac ${cls}"><rect x="${X0 + j * S + 3}" y="${Y0 + i * 44 + 2}" width="${S - 6}" height="40" rx="6"/><text x="${X0 + j * S + S / 2}" y="${Y0 + i * 44 + 27}" text-anchor="middle">${v ?? ''}</text></g>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + (M + 1) * S + 8} ${Y0 + (N + 1) * 44 + 4}" role="img" aria-label="승패 dp 표">${o}</svg>`;
    },
  };
}
