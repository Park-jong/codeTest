// ───────── 13904 과제 ─────────
{
  const WORKS = [[3, 40], [1, 30], [2, 50], [3, 20], [1, 60], [4, 10]], N = WORKS.length;

  SIMS['Main_13904_과제'] = {
    summary: `과제 N개마다 마감일 d와 점수 w가 있습니다. 하루에 과제 하나만 할 수 있고, 마감일이 지난 과제는 점수를 받을 수 없습니다. 얻을 수 있는 점수의 최댓값을 구합니다.`,
    idea: `과제를 마감일 순으로 정렬하면, 앞에서부터 고른 과제들을 날짜 순서대로 배치해도 됩니다. dp[i][j] = 앞의 i개 과제만 써서 1~j일에 얻는 최대 점수입니다. i번째 과제를 안 하면 dp[i-1][j], j일을 비우면 dp[i][j-1], 마감이 j일 이후라 j일에 하면 dp[i-1][j-1] + 점수이고, 이 중 최댓값을 고릅니다.`,
    input: `${N}\n${WORKS.map(w => w.join(' ')).join('\n')}`,
    output: '160',
    inputNote: `과제 6개, 마감일은 최대 4일입니다. 1일 마감인 과제가 둘(30, 60)이라 하나만 할 수 있고, 나머지 날에 50, 40, 10 중 무엇을 넣을지 dp가 정합니다.`,
    ranges: [[26, 44]],
    legend: [['cur', '방금 채운 행'], ['fresh', '이번 과제를 그날 해서 값이 커진 칸'], ['vis', '채운 칸']],
    gen() {
      const works = WORKS.map(([d, w]) => ({ d, w })).sort((a, b) => a.d === b.d ? b.w - a.w : a.d - b.d);
      const D = Math.max(...WORKS.map(w => w[0]));
      const dp = Array.from({ length: N + 1 }, () => Array(D + 1).fill(0));
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), row: 0, used: [], works };
      const vars = () => [['과제', st.row ? `마감 ${works[st.row - 1].d}, ${works[st.row - 1].w}점` : '-'], ['dp[i][D]', dp[st.row][D]]];
      rec.push(34, `과제를 마감일 순(같으면 점수 큰 순)으로 정렬했습니다: ${works.map(x => `(${x.d}, ${x.w})`).join(' ')}. 행 i는 앞의 i개 과제, 열 j는 j일째까지입니다.`, st, vars());
      for (let i = 1; i <= N; i++) {
        const used = [];
        for (let j = 1; j <= D; j++) {
          const w = works[i - 1];
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
          if (w.d >= j && dp[i - 1][j - 1] + w.w > dp[i][j]) { dp[i][j] = dp[i - 1][j - 1] + w.w; used.push(j); }
        }
        const w = works[i - 1];
        Object.assign(st, { dp: dp.map(r => r.slice()), row: i, used });
        rec.push(40, `${i}번째 과제(마감 ${w.d}일, ${w.w}점): ${used.length ? `${used.map(j => `${j}일`).join(', ')}째 칸은 이 과제를 그날 하는 것이(dp[${i - 1}][j-1] + ${w.w}) 더 좋습니다.` : `어느 날에 넣어도 점수가 늘지 않습니다.`} 마감일보다 뒤인 칸은 이 과제를 넣을 수 없어 왼쪽과 위 중 큰 값입니다.`, st, vars());
      }
      Object.assign(st, { row: N, used: [] });
      rec.push(44, `dp[${N}][${D}] = ${dp[N][D]}이 얻을 수 있는 최대 점수이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, D = s.dp[0].length - 1, OX = 92, OY = 30;
      const inner = gridSvg(N + 1, D + 1, k => {
        const r = Math.floor(k / (D + 1)), c = k % (D + 1);
        const cls = r === s.row && s.used.includes(c) ? 'fresh' : r === s.row && r > 0 ? 'cur' : r < s.row || r === 0 ? 'vis' : '';
        return { cls: r === 0 || c === 0 ? '' : cls, t: r <= s.row ? s.dp[r][c] : '' };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / (D + 1)));
      let lab = '';
      for (let c = 0; c <= D; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${c}일</text>`;
      for (let r = 0; r <= N; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${r === 0 ? '과제 없음' : `(${s.works[r - 1].d}일, ${s.works[r - 1].w})`}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + (D + 1) * cs + 16} ${OY + (N + 1) * cs + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
