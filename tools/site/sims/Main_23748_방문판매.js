// ───────── 23748 방문 판매 ─────────
{
  const X = 4, Y = 3, P = [[2, 1], [1, 2], [3, 1], [2, 2]], N = P.length, INF = Infinity;

  SIMS['Main_23748_방문판매'] = {
    summary: `고객 N명을 1번부터 차례로 한 번씩 방문하며, i번 고객에게 팔면 제품 X를 xᵢ개, Y를 yᵢ개 팔 수 있습니다(거절당할 수도 있음). X를 X개 이상, Y를 Y개 이상 팔려면 최소 몇 명에게 팔아야 하는지와, 그때 마지막으로 판 고객 번호(여럿이면 가장 작은 번호)를 구합니다. 불가능하면 -1입니다.`,
    idea: `dp[num][i][j] = 앞의 num명 중에서 골라 X를 i개 이상, Y를 j개 이상 팔 때 필요한 최소 고객 수입니다. num번 고객에게 팔면 이전 단계의 (i - x, j - y) 칸(0 미만은 0)에서 한 명 더한 값이 되고, 안 팔면 이전 값 그대로입니다. (X, Y) 칸 값이 처음으로 줄어드는 고객이 그 최솟값을 만드는 가장 작은 마지막 고객 번호입니다.`,
    input: `${N} ${X} ${Y}\n${P.map(p => p.join(' ')).join('\n')}`,
    output: '2\n3',
    inputNote: `X 4개, Y 3개가 필요합니다. 1·4번 고객도 (4, 3)을 채우지만, 2·3번 고객이 더 먼저 채우므로 마지막 고객 번호는 3입니다.`,
    ranges: [[19, 20], [35, 52]],
    legend: [['cur', '목표 칸 (X, Y)'], ['fresh', '이번 고객으로 값이 줄어든 칸'], ['vis', '도달할 수 있는 칸']],
    gen() {
      let prev = Array.from({ length: X + 1 }, () => Array(Y + 1).fill(INF));
      prev[0][0] = 0;
      const rec = recorder();
      let count = 0, number = 0;
      const st = { dp: prev.map(r => r.slice()), changed: [], num: 0, src: null };
      const vars = () => [['고객', st.num || '-'], ['count', count], ['number', number]];
      rec.push(35, `처음에는 아무에게도 팔지 않아 (0, 0)만 0명이고 나머지는 불가능(∞)입니다. 표의 행은 X 판매량 i(0~${X}), 열은 Y 판매량 j(0~${Y})이고, 목표 이상은 목표 칸에 모읍니다.`, st, vars());
      for (let num = 1; num <= N; num++) {
        const [px0, py0] = P[num - 1];
        const cur = prev.map(r => r.slice()), changed = [];
        let note = '';
        for (let i = 0; i <= X; i++) {
          const px = Math.max(0, i - px0);
          for (let j = 0; j <= Y; j++) {
            const py = Math.max(0, j - py0);
            if (i === X && j === Y && prev[i][j] > prev[px][py] + 1) { count = prev[px][py] + 1; number = num; note = ` 목표 칸이 (${px}, ${py})의 ${prev[px][py]}명 + 1 = ${count}명으로 줄어 count = ${count}, number = ${J(num, '으로/로')} 바꿉니다.`; }
            cur[i][j] = Math.min(prev[i][j], prev[px][py] + 1);
            if (cur[i][j] < prev[i][j]) changed.push([i, j]);
          }
        }
        const pX = Math.max(0, X - px0), pY = Math.max(0, Y - py0);
        if (!note) note = prev[pX][pY] === INF ? ` 목표 칸의 이전 칸 (${pX}, ${pY})에 아직 도달할 수 없어 목표 칸은 그대로입니다.` : ` 목표 칸은 (${pX}, ${pY})에서 와도 ${prev[pX][pY] + 1}명이라 지금 값보다 작지 않습니다.`;
        Object.assign(st, { dp: cur.map(r => r.slice()), changed, num, src: [pX, pY] });
        rec.push(48, `${num}번 고객(X ${px0}개, Y ${py0}개)에게 판다면 각 칸은 (i - ${px0}, j - ${py0}) 칸에서 한 명 더한 값과 비교합니다. 줄어든 칸이 ${changed.length}개입니다.${note}`, st, vars());
        prev = cur;
      }
      Object.assign(st, { changed: [], num: 0, src: null });
      rec.push(20, count > 0 ? `최소 ${count}명에게 팔면 되고, 마지막 고객은 ${number}번입니다. 실제 실행 결과와 같습니다.` : `목표 칸에 도달할 수 없어 -1입니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52, OX = 40, OY = 40;
      const inner = gridSvg(X + 1, Y + 1, k => {
        const r = Math.floor(k / (Y + 1)), c = k % (Y + 1), v = s.dp[r][c];
        const on = a => a.some(([x, y]) => x === r && y === c);
        const cls = r === X && c === Y ? 'cur' : on(s.changed) ? 'fresh' : v !== INF ? 'vis' : '';
        return { cls, t: v === INF ? '∞' : v, corner: s.src && s.src[0] === r && s.src[1] === c ? '이전' : null };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      let lab = `<text class="cap" x="${OX + 4}" y="16" style="font-size:13px">Y 판매량 j →</text>`;
      for (let c = 0; c <= Y; c++) lab += `<text class="cn" x="${OX + 4 + c * S + S / 2}" y="${OY - 2}" text-anchor="middle">${c}</text>`;
      for (let r = 0; r <= X; r++) lab += `<text class="cn" x="${OX - 8}" y="${OY + 4 + r * S + S / 2 + 4}" text-anchor="end">i=${r}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + (Y + 1) * S + 16} ${OY + (X + 1) * S + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
