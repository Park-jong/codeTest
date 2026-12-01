// ───────── 18427 함께 블록 쌓기 ─────────
{
  const N = 3, M = 3, H = 5, BL = [[2, 3, 5], [3, 5], [1, 2, 3]];

  SIMS['Main_18427_dp_함께블록쌓기'] = {
    summary: `학생 N명이 각자 높이가 서로 다른 블록을 최대 M개씩 가지고 있습니다. 1번 학생부터 차례로 자기 블록을 하나 올리거나 아무것도 올리지 않을 때, 탑의 높이가 정확히 H가 되는 방법의 수를 10007로 나눈 나머지로 구합니다.`,
    idea: `dp[i][j] = 앞의 i명까지 차례가 지났을 때 높이 j인 방법 수입니다. i번째 학생은 블록을 안 올리거나(dp[i-1][j]), 높이 b인 블록을 올려 dp[i-1][j-b]에서 옵니다. 그래서 dp[i][j] = dp[i-1][j] + Σ dp[i-1][j-b]이고, 만들 수 있는지(possible)를 함께 기록해 불가능한 칸은 더하지 않습니다.`,
    input: `${N} ${M} ${H}\n${BL.map(b => b.join(' ')).join('\n')}`,
    output: '6',
    inputNote: `학생 3명, 목표 높이 5입니다. 1번은 2, 3, 5, 2번은 3, 5, 3번은 1, 2, 3 블록을 가졌습니다.`,
    ranges: [[20, 37]],
    legend: [['cur', '방금 채운 학생의 줄'], ['vis', '만들 수 있는 높이 (값 = 방법 수)'], ['path', '답 dp[N][H]']],
    gen() {
      const dp = Array.from({ length: N + 1 }, () => Array(H + 1).fill(0)), pos = dp.map(r => r.map(() => false));
      dp[0][0] = 1; pos[0][0] = true;
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), row: 0, fin: false };
      const vars = () => [['학생', st.row]];
      rec.push(23, `아무도 올리지 않은 높이 0이 한 가지입니다.`, st, vars());
      for (let i = 1; i <= N; i++) {
        for (let j = 0; j <= H; j++) {
          dp[i][j] = dp[i - 1][j]; pos[i][j] = pos[i - 1][j];
          for (const b of BL[i - 1]) if (j - b >= 0 && pos[i - 1][j - b]) { dp[i][j] = (dp[i][j] + dp[i - 1][j - b]) % 10007; pos[i][j] = true; }
        }
        Object.assign(st, { dp: dp.map(r => r.slice()), row: i });
        rec.push(31, `${i}번 학생(블록 ${BL[i - 1].join(', ')}): 안 올리는 경우 + 각 블록을 올리는 경우를 더합니다. 높이 ${H}${J(H, '은/는').slice(-1)} 이제 ${dp[i][H]}가지입니다.`, st, vars());
      }
      st.fin = true;
      rec.push(37, `dp[${N}][${H}] = ${dp[N][H]}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 70, OY = 26;
      const inner = gridSvg(N + 1, H + 1, k => {
        const r = Math.floor(k / (H + 1)), c = k % (H + 1), v = s.dp[r][c];
        if (r > s.row) return { cls: '', t: '' };
        return { cls: s.fin && r === N && c === H ? 'path' : r === s.row && r > 0 ? 'cur' : v ? 'vis' : '', t: v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / (H + 1)));
      let lab = '';
      for (let c = 0; c <= H; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">높이 ${c}</text>`;
      for (let r = 0; r <= N; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${r === 0 ? '시작' : `${r}번까지`}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + (H + 1) * cs + 16} ${OY + (N + 1) * cs + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
