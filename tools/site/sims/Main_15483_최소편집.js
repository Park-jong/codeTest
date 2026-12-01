// ───────── 15483 최소 편집 ─────────
{
  const A = 'apple', B = 'paper', N = A.length, M = B.length;

  SIMS['Main_15483_최소편집'] = {
    summary: `두 문자열 A, B가 주어집니다. 한 글자 삽입, 삭제, 교체를 각각 한 번의 연산으로 칠 때, A를 B로 바꾸는 최소 연산 횟수(편집 거리)를 구합니다.`,
    idea: `dp[i][j] = A의 앞 i글자를 B의 앞 j글자로 바꾸는 최소 횟수입니다. 빈 문자열과의 거리는 길이 그대로입니다. 마지막 글자가 같으면 dp[i-1][j-1]을 그대로, 다르면 교체로 dp[i-1][j-1] + 1이 되고, 삽입(dp[i][j-1] + 1)과 삭제(dp[i-1][j] + 1)와 비교해 가장 작은 값을 고릅니다.`,
    input: `${A}\n${B}`,
    output: '4',
    inputNote: `"apple"을 "paper"로 바꿉니다. 글자가 같은 칸에서는 왼쪽 위 대각선 값을 그대로 가져오는 모습을 볼 수 있습니다.`,
    ranges: [[17, 41]],
    legend: [['cur', '방금 채운 행'], ['path', '글자가 같아 대각선 값을 그대로 쓴 칸'], ['vis', '채운 칸']],
    gen() {
      const dp = Array.from({ length: N + 1 }, () => Array(M + 1).fill(null));
      for (let j = 0; j <= M; j++) dp[0][j] = j;
      const same = Array.from({ length: N + 1 }, () => Array(M + 1).fill(false));
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), row: 0, same: same.map(r => r.slice()) };
      const vars = () => [['i', st.row]];
      rec.push(22, `빈 문자열을 B의 앞 j글자로 만들려면 j번 삽입해야 하므로 첫 행은 0, 1, …, ${M}입니다.`, st, vars());
      for (let i = 1; i <= N; i++) {
        dp[i][0] = i;
        const notes = [];
        for (let j = 1; j <= M; j++) {
          const eq = A[i - 1] === B[j - 1];
          dp[i][j] = dp[i - 1][j - 1] + (eq ? 0 : 1);
          dp[i][j] = Math.min(dp[i][j], dp[i][j - 1] + 1, dp[i - 1][j] + 1);
          if (eq) { same[i][j] = true; notes.push(`${j}열('${B[j - 1]}')`); }
        }
        Object.assign(st, { dp: dp.map(r => r.slice()), row: i, same: same.map(r => r.slice()) });
        rec.push(35, `A의 ${i}번째 글자 '${A[i - 1]}' 행을 채웁니다. ${notes.length ? `${notes.join(', ')}에서 글자가 같아 대각선 값을 그대로 쓸 수 있습니다.` : `B에 같은 글자가 없어 모든 칸이 교체·삽입·삭제 중 하나를 더합니다.`} 행의 값: ${dp[i].join(' ')}.`, st, vars());
      }
      rec.push(30, `dp[${N}][${M}] = ${dp[N][M]}이 최소 편집 횟수이고, 실제 실행 결과와 같습니다.`.replace(`= ${dp[N][M]}이`, `= ${J(dp[N][M], '이/가')}`), st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 30, OY = 30;
      const inner = gridSvg(N + 1, M + 1, k => {
        const r = Math.floor(k / (M + 1)), c = k % (M + 1), v = s.dp[r][c];
        if (v == null) return { cls: '', t: '' };
        const cls = s.same[r][c] ? 'path' : r === s.row && r > 0 ? 'cur' : 'vis';
        return { cls, t: v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / (M + 1)));
      let lab = '';
      for (let c = 0; c <= M; c++) lab += `<text x="${OX + 4 + c * cs + cs / 2}" y="${OY - 8}" text-anchor="middle" style="font-weight:700">${c ? B[c - 1] : 'ε'}</text>`;
      for (let r = 0; r <= N; r++) lab += `<text x="${OX - 6}" y="${OY + 4 + r * cs + cs / 2 + 5}" text-anchor="end" style="font-weight:700">${r ? A[r - 1] : 'ε'}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + (M + 1) * cs + 16} ${OY + (N + 1) * cs + 12}" role="img" aria-label="편집 거리 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
