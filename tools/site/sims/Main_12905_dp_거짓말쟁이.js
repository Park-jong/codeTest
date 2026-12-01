// ───────── 12905 거짓말쟁이 ─────────
{
  const S = 'LH?LLH', N = S.length, INF = Infinity;

  SIMS['Main_12905_dp_거짓말쟁이'] = {
    summary: `N명이 원형으로 앉아 각자 "오른쪽 사람이 거짓말쟁이인가"에 답했습니다(L = 거짓말쟁이, H = 정직, ? = 답 거부). 정직한 사람은 사실을, 거짓말쟁이는 거짓을 말할 때, 대답과 맞는 조합 중 거짓말쟁이 수의 최솟값을 구합니다. 없으면 -1입니다.`,
    idea: `i번 사람이 정직하면 대답 그대로, 거짓말쟁이면 대답의 반대가 i+1번의 정체입니다. 그래서 dp[i][s] = i번째 사람이 상태 s(0 정직, 1 거짓)일 때까지의 최소 거짓말쟁이 수로 두고 한 사람씩 다음 사람의 상태를 정합니다(?는 둘 다 가능). 원형이라 0번 사람의 상태를 정직/거짓 두 경우로 나눠 돌리고, 한 바퀴 돌아온 N번째(= 0번) 상태가 처음과 같은 경우만 답으로 인정합니다.`,
    input: `${N}\n${S}`,
    output: '3',
    inputNote: `6명의 대답 "LH?LLH"입니다. 0번 사람을 정직하다고 둔 경우와 거짓말쟁이로 둔 경우를 각각 끝까지 따라가 비교합니다.`,
    ranges: [[16, 21], [24, 77]],
    legend: [['cur', '방금 채운 열'], ['vis', '가능한 상태 (값 = 거짓말쟁이 수)'], ['path', '한 바퀴 돌아 처음과 맞는 칸']],
    gen() {
      const rec = recorder();
      const st = {};
      const vars = () => [['경우', st.mode === 0 ? '0번 정직' : '0번 거짓'], ['결과', st.res ?? '-']];
      const res = [];
      for (const start of [0, 1]) {
        const dp = Array.from({ length: N + 1 }, () => [INF, INF]);
        dp[0][start] = 0;
        Object.assign(st, { dp: dp.map(r => r.slice()), col: 0, mode: start, fin: false, res: undefined });
        rec.push(start ? 33 : 26, `0번 사람이 ${start ? '거짓말쟁이라' : '정직하다'}고 가정합니다. 거짓말쟁이 수는 0번을 한 바퀴 뒤(N번째 열)에서 셉니다.`, st, vars());
        for (let i = 0; i < N; i++) {
          const c = S[i];
          if (dp[i][0] !== INF) { if (c !== 'L') dp[i + 1][0] = Math.min(dp[i][0], dp[i + 1][0]); if (c !== 'H') dp[i + 1][1] = Math.min(dp[i][0] + 1, dp[i + 1][1]); }
          if (dp[i][1] !== INF) { if (c !== 'L') dp[i + 1][1] = Math.min(dp[i][1] + 1, dp[i + 1][1]); if (c !== 'H') dp[i + 1][0] = Math.min(dp[i][1], dp[i + 1][0]); }
          const next = (i + 1) % N;
          Object.assign(st, { dp: dp.map(r => r.slice()), col: i + 1 });
          rec.push(dp[i][1] !== INF ? 59 : 48, `${i}번의 대답 '${c}': ${c === '?' ? '답을 거부해 다음 사람은 어느 쪽이든 됩니다' : `정직하면 ${next}번은 ${c === 'H' ? '정직' : '거짓'}, 거짓말쟁이면 ${next}번은 ${c === 'H' ? '거짓' : '정직'}입니다`}. ${next}번 칸: 정직 ${dp[i + 1][0] === INF ? '불가' : dp[i + 1][0]}, 거짓 ${dp[i + 1][1] === INF ? '불가' : dp[i + 1][1]}.`, st, vars());
        }
        res.push(dp[N][start]);
        Object.assign(st, { fin: true, res: dp[N][start] === INF ? '불가' : dp[N][start] });
        rec.push(start ? 35 : 28, `한 바퀴 돈 0번이 처음 가정(${start ? '거짓' : '정직'})과 같은 칸의 값은 ${dp[N][start] === INF ? '불가능' : dp[N][start]}입니다.`, st, vars());
      }
      const ans = Math.min(...res);
      rec.push(18, `두 경우 중 작은 값은 ${ans === INF ? '-1(둘 다 불가능)' : ans}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 40, OY = 26;
      const inner = gridSvg(2, N + 1, k => {
        const r = Math.floor(k / (N + 1)), c = k % (N + 1), v = s.dp[c][r];
        if (c > s.col) return { cls: '', t: '' };
        const cls = s.fin && c === N && r === s.mode ? 'path' : c === s.col && c > 0 ? 'cur' : v !== INF ? 'vis' : '';
        return { cls, t: v === INF ? '×' : v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / (N + 1)));
      let lab = '';
      for (let c = 0; c <= N; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${c % N}번${c < N ? ` ${S[c]}` : ''}</text>`;
      ['정직', '거짓'].forEach((t, r) => { lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${t}</text>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${OX + (N + 1) * cs + 16} ${OY + 2 * cs + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
