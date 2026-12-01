// ───────── 20542 받아쓰기 ─────────
{
  const A = 'vilia', B = 'wjloa', N = A.length, M = B.length;
  const sim = (a, c) => a === c || (a === 'i' && (c === 'j' || c === 'l')) || (a === 'v' && c === 'w');

  SIMS['Main_20542_받아쓰기'] = {
    summary: `답안을 정답으로 바꾸는 데 필요한 추가·삭제·변환 횟수의 최솟값(편집 거리)이 점수입니다. 단, 답안의 i는 정답의 i, j, l과, 답안의 v는 정답의 v, w와 같은 글자로 인정됩니다(반대 방향은 안 됨). 점수를 구합니다.`,
    idea: `일반 편집 거리 DP와 같고, "두 글자가 같다"는 판정만 바꿉니다. dp[i][j] = 답안 앞 i글자를 정답 앞 j글자로 바꾸는 최소 횟수이고, 답안 글자가 정답 글자와 같거나 휘갈긴 i·v로 인정되면 dp[i-1][j-1]을 그대로 쓸 수 있습니다. 그 밖에는 변환·삭제·추가에 1을 더한 값 중 최솟값입니다.`,
    input: `${N} ${M}\n${A}\n${B}`,
    output: '1',
    inputNote: `답안 "vilia", 정답 "wjloa"입니다. 답안의 v는 w로, 앞의 i는 j로 인정되지만, 4번째 i는 정답의 o와 맞지 않아 한 번 바꿔야 합니다.`,
    ranges: [[24, 58]],
    legend: [['cur', '방금 채운 행'], ['path', '같은 글자로 인정되어 대각선 값을 쓴 칸'], ['vis', '채운 칸']],
    gen() {
      const dp = Array.from({ length: N + 1 }, () => Array(M + 1).fill(null));
      for (let j = 0; j <= M; j++) dp[0][j] = j;
      const same = Array.from({ length: N + 1 }, () => Array(M + 1).fill(false));
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), row: 0, same: same.map(r => r.slice()) };
      const vars = () => [['i', st.row]];
      rec.push(28, `빈 답안에서 정답의 앞 j글자를 만들려면 j번 추가해야 하므로 첫 행은 0, 1, …, ${M}입니다.`, st, vars());
      for (let i = 1; i <= N; i++) {
        dp[i][0] = i;
        const notes = [];
        for (let j = 1; j <= M; j++) {
          let v = Infinity;
          const a = A[i - 1], c = B[j - 1];
          if (sim(a, c)) { v = dp[i - 1][j - 1]; same[i][j] = true; notes.push(a === c ? `${j}번째 '${c}'(같은 글자)` : `${j}번째 '${c}'(휘갈긴 ${a}로 인정)`); }
          v = Math.min(dp[i - 1][j - 1] + 1, v, dp[i - 1][j] + 1, dp[i][j - 1] + 1);
          dp[i][j] = v;
        }
        Object.assign(st, { dp: dp.map(r => r.slice()), row: i, same: same.map(r => r.slice()) });
        rec.push(37, `답안의 ${i}번째 글자 '${A[i - 1]}' 행: ${notes.length ? `정답의 ${J(notes.join(', '), '과/와')} 맞아 대각선 값을 그대로 쓸 수 있습니다.` : '맞는 글자가 없습니다.'} 행의 값: ${dp[i].join(' ')}.`, st, vars());
      }
      rec.push(45, `dp[${N}][${M}] = ${J(dp[N][M], '이/가')} 받아쓰기 점수이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 30, OY = 30;
      const inner = gridSvg(N + 1, M + 1, k => {
        const r = Math.floor(k / (M + 1)), c = k % (M + 1), v = s.dp[r][c];
        if (v == null) return { cls: '', t: '' };
        return { cls: s.same[r][c] ? 'path' : r === s.row && r > 0 ? 'cur' : 'vis', t: v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / (M + 1)));
      let lab = '';
      for (let c = 0; c <= M; c++) lab += `<text x="${OX + 4 + c * cs + cs / 2}" y="${OY - 8}" text-anchor="middle" style="font-weight:700">${c ? B[c - 1] : 'ε'}</text>`;
      for (let r = 0; r <= N; r++) lab += `<text x="${OX - 6}" y="${OY + 4 + r * cs + cs / 2 + 5}" text-anchor="end" style="font-weight:700">${r ? A[r - 1] : 'ε'}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + (M + 1) * cs + 16} ${OY + (N + 1) * cs + 12}" role="img" aria-label="편집 거리 표 (행 = 답안, 열 = 정답)">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
