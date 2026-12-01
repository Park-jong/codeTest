// ───────── 21923 곡예 비행 ─────────
{
  const AREA = [[2, -1, 3], [1, 4, -2], [3, -5, 1]], N = AREA.length, M = AREA[0].length;

  SIMS['Main_21923_곡예비행'] = {
    summary: `격자의 칸마다 점수가 있습니다. 비행기는 왼쪽 아래 칸에서 출발해 앞(오른쪽)이나 위로 상승하다가, 어느 칸에서 하강으로 바꿔 앞이나 아래로 내려가 오른쪽 아래 칸에서 끝납니다. 지나간 칸 점수의 합(바꾼 칸은 두 번 셈)의 최댓값을 구합니다.`,
    idea: `up[i][j] = 왼쪽 아래에서 (i, j)까지 상승하며 얻는 최대 점수, down[i][j] = (i, j)에서 오른쪽 아래까지 하강하며 얻는 최대 점수를 각각 DP로 구합니다. 하강으로 바꾸는 칸을 모두 해 보면 답은 up + down의 최댓값입니다(그 칸 점수가 양쪽에 한 번씩 들어갑니다).`,
    input: `${N} ${M}\n${AREA.map(r => r.join(' ')).join('\n')}`,
    output: '12',
    inputNote: `3×3 격자입니다. 왼쪽 열을 따라 맨 위까지 올라간 뒤, 내려올 때 가운데 4점 칸을 지나는 경로가 가장 좋습니다. 방향을 바꾸는 칸(2점)은 두 번 더해집니다.`,
    ranges: [[28, 72]],
    legend: [['cur', '지금 채우는 줄'], ['vis', '채운 칸'], ['path', '방향을 바꾸기 가장 좋은 칸']],
    gen() {
      const NEG = -Infinity;
      const up = Array.from({ length: N + 1 }, () => Array(M + 1).fill(NEG)); up[N][1] = 0; up[N - 1][0] = 0;
      const dn = Array.from({ length: N + 1 }, () => Array(M + 1).fill(NEG)); dn[N][M - 1] = 0; dn[N - 1][M] = 0;
      const show = (tb, sh) => AREA.map((r, i) => r.map((_, j) => tb[i][j + sh] === NEG ? null : tb[i][j + sh]));
      const st = { up: show(up, 1).map(r => r.map(() => null)), dn: show(dn, 0).map(r => r.map(() => null)), row: -1, which: '', best: null, sum: null };
      const rec = recorder();
      const vars = () => [['단계', st.which || '-']];
      for (let i = N - 1; i >= 0; i--) { for (let j = 1; j <= M; j++) up[i][j] = Math.max(up[i + 1][j], up[i][j - 1]) + AREA[i][j - 1]; st.up = show(up, 1); st.row = i; st.which = '상승'; rec.push(43, `상승 표 ${i + 1}번째 줄: 아래 칸과 왼쪽 칸 중 큰 값에 이 칸 점수를 더합니다 → ${st.up[i].join(', ')}.`, st, vars()); }
      for (let i = N - 1; i >= 0; i--) { for (let j = M - 1; j >= 0; j--) dn[i][j] = Math.max(dn[i + 1][j], dn[i][j + 1]) + AREA[i][j]; st.dn = show(dn, 0); st.row = i; st.which = '하강'; rec.push(58, `하강 표 ${i + 1}번째 줄: 아래 칸과 오른쪽 칸 중 큰 값에 이 칸 점수를 더합니다 → ${st.dn[i].join(', ')}.`, st, vars()); }
      let max = NEG, best = null; const sum = AREA.map(r => r.map(() => 0));
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { sum[i][j] = up[i][j + 1] + dn[i][j]; if (sum[i][j] > max) { max = sum[i][j]; best = [i, j]; } }
      Object.assign(st, { row: -1, which: '합치기', best, sum });
      rec.push(68, `칸마다 상승 + 하강을 더하면 (${best[0] + 1}, ${best[1] + 1}) 칸에서 방향을 바꿀 때 ${max}로 가장 큽니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 46, GAP = 30, O = 8;
      let o = '';
      [['점수', AREA, ''], ['상승 up', s.up, '상승'], ['하강 down', s.dn, '하강'], ['up + down', s.sum, '합치기']].forEach(([title, tb, key], t) => {
        const X0 = O + t * (M * S + GAP);
        o += `<text class="cap" x="${X0}" y="16" style="font-size:13px">${title}</text>`;
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
          const v = tb ? tb[i][j] : null, hl = s.best && s.best[0] === i && s.best[1] === j;
          const cls = hl && (t === 0 || t === 3) ? 'path' : key && key === s.which && i === s.row ? 'cur' : v != null && t ? 'vis' : v == null ? 'blank' : '';
          o += `<g class="ac ${cls}"><rect x="${X0 + j * S + 2}" y="${24 + i * S + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X0 + j * S + S / 2}" y="${24 + i * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${v ?? ''}</text></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + 4 * M * S + 3 * GAP} ${30 + N * S}" role="img" aria-label="상승·하강 표">${o}</svg>`;
    },
  };
}
