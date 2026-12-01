// ───────── 27114 조교의 맹연습 ─────────
{
  const A = 3, B = 2, C = 5, K = 12, INF = Infinity;
  const DIR = ['앞', '오른쪽', '뒤', '왼쪽'];

  SIMS['Main_27114_dp_조교의맹연습'] = {
    summary: `좌로 돌아(에너지 A), 우로 돌아(B), 뒤로 돌아(C)를 섞어서 에너지를 정확히 K만큼 쓰고 처음과 같은 방향을 보며 끝내려고 합니다. 제식 횟수의 최솟값을 구하고, 불가능하면 -1입니다.`,
    idea: `dp[e][d] = 에너지를 e만큼 쓰고 방향 d(0 앞, 1 오른쪽, 2 뒤, 3 왼쪽)를 볼 때의 최소 횟수입니다. 에너지가 적은 쪽부터 보며, 도달한 상태에서 세 제식을 하면 에너지가 A, B, C만큼 늘고 방향이 바뀐 상태를 한 번 더한 값으로 갱신합니다. 답은 dp[K][0]입니다.`,
    input: `${A} ${B} ${C} ${K}`,
    output: '4',
    inputNote: `좌로 3, 우로 2, 뒤로 5의 에너지가 들고 총 12를 써야 합니다. 같은 에너지라도 방향에 따라 필요한 횟수가 다릅니다.`,
    ranges: [[27, 75]],
    legend: [['cur', '지금 펼치는 에너지 열'], ['fresh', '이번에 갱신된 칸'], ['vis', '도달한 상태 (값 = 횟수)'], ['path', '목표 dp[K][앞]']],
    gen() {
      const dp = Array.from({ length: K + 1 }, () => Array(4).fill(INF));
      dp[0][0] = 0;
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), col: -1, ch: [], fin: false };
      const vars = () => [['에너지 e', st.col < 0 ? '-' : st.col]];
      rec.push(32, `에너지 0, 앞을 보는 상태에서 0번으로 시작합니다. 행은 방향, 열은 쓴 에너지입니다.`, st, vars());
      const moves = [[A, 3, '좌로'], [B, 1, '우로'], [C, 2, '뒤로']];
      for (let i = 0; i < K; i++) {
        if (dp[i].every(v => v === INF)) continue;
        const ch = [], notes = [];
        for (let j = 0; j < 4; j++) {
          if (dp[i][j] === INF) continue;
          for (const [cost, turn, nm] of moves) {
            const ne = i + cost, nd = (j + turn) % 4;
            if (ne > K) continue;
            if (dp[i][j] + 1 < dp[ne][nd]) { dp[ne][nd] = dp[i][j] + 1; ch.push([ne, nd]); notes.push(`${DIR[j]}에서 ${nm} → (${ne}, ${DIR[nd]}) ${dp[ne][nd]}번`); }
          }
        }
        Object.assign(st, { dp: dp.map(r => r.slice()), col: i, ch });
        rec.push(48, `에너지 ${i}에서 도달한 상태들로 세 제식을 해 봅니다. ${notes.length ? notes.join(', ') : '새로 줄어드는 칸이 없습니다'}.`, st, vars());
      }
      Object.assign(st, { col: -1, ch: [], fin: true });
      rec.push(41, dp[K][0] === INF ? `에너지 ${K}로 앞을 보는 상태에 도달할 수 없어 -1입니다.` : `dp[${K}][앞] = ${dp[K][0]}이 최소 횟수이고, 실제 실행 결과와 같습니다.`.replace(`= ${dp[K][0]}이`, `= ${J(dp[K][0], '이/가')}`), st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 50, OY = 26;
      const inner = gridSvg(4, K + 1, k => {
        const d = Math.floor(k / (K + 1)), e = k % (K + 1), v = s.dp[e][d];
        const cls = s.fin && e === K && d === 0 ? 'path' : s.ch.some(([a, b]) => a === e && b === d) ? 'fresh' : e === s.col && v !== INF ? 'cur' : v !== INF ? 'vis' : '';
        return { cls, t: v === INF ? '' : v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / (K + 1)));
      let lab = '';
      for (let e = 0; e <= K; e++) lab += `<text class="cn" x="${OX + 4 + e * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${e}</text>`;
      DIR.forEach((t, d) => { lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + d * cs + cs / 2 + 4}" text-anchor="end">${t}</text>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${OX + (K + 1) * cs + 16} ${OY + 4 * cs + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
