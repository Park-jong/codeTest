// ───────── 28017 게임을 클리어하자 ─────────
{
  const T = [[3, 5, 2, 6], [4, 1, 7, 3], [6, 2, 5, 1], [2, 8, 3, 4]], N = T.length, M = T[0].length;

  SIMS['Main_28017_게임을클리어하자'] = {
    summary: `게임을 N회차 하고, 회차마다 무기 M개 중 하나를 골라 끝까지 씁니다. i회차에 j번 무기로 클리어하는 시간이 주어지고, 바로 이전 회차의 무기는 다시 쓸 수 없을 때 총 클리어 시간의 최솟값을 구합니다.`,
    idea: `dp[i][j] = i회차를 j번 무기로 끝낼 때까지의 최소 시간입니다. 이전 회차 값 중 최솟값을 더하면 되는데, 그 최솟값이 같은 무기 j에서 나왔다면 쓸 수 없으니 두 번째로 작은 값을 더합니다. 그래서 회차마다 최솟값(first)과 그 무기 번호, 두 번째 최솟값(second)만 기억하면 O(NM)입니다.`,
    input: `${N} ${M}\n${T.map(r => r.join(' ')).join('\n')}`,
    output: '6',
    inputNote: `4회차, 무기 4개입니다. 2회차에는 2번 무기가 가장 빠르지만 3회차에도 2번 무기가 빠르면 둘 중 하나를 양보해야 합니다.`,
    ranges: [[30, 62]],
    legend: [['path', '그 회차의 최솟값 (first)'], ['fresh', '두 번째 최솟값 (second)'], ['cur', '방금 채운 회차']],
    gen() {
      const dp = Array.from({ length: N }, () => Array(M).fill(null));
      const first = Array(N).fill(Infinity), second = Array(N).fill(Infinity), fi = Array(N).fill(-1);
      const set = (i, j) => { if (first[i] > dp[i][j]) { second[i] = first[i]; first[i] = dp[i][j]; fi[i] = j; } else if (second[i] > dp[i][j]) second[i] = dp[i][j]; };
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), row: -1, fi: fi.slice(), si: Array(N).fill(-1) };
      const secIdx = i => dp[i].findIndex((v, j) => j !== fi[i] && v === second[i]);
      const vars = () => [['회차', st.row < 0 ? '-' : st.row + 1], ['first', st.row < 0 ? '-' : first[st.row]], ['second', st.row < 0 ? '-' : second[st.row]]];
      for (let j = 0; j < M; j++) { dp[0][j] = T[0][j]; set(0, j); }
      Object.assign(st, { dp: dp.map(r => r.slice()), row: 0, fi: fi.slice(), si: [secIdx(0), -1, -1, -1] });
      rec.push(39, `1회차는 무기별 시간 그대로입니다. 최솟값 ${J(`${first[0]}(${fi[0] + 1}번 무기)`, '과/와')} 두 번째 최솟값 ${J(second[0], '을/를')} 기억합니다.`, st, vars());
      for (let i = 1; i < N; i++) {
        for (let j = 0; j < M; j++) { dp[i][j] = (fi[i - 1] !== j ? first[i - 1] : second[i - 1]) + T[i][j]; set(i, j); }
        const si = st.si.slice(); si[i] = secIdx(i);
        Object.assign(st, { dp: dp.map(r => r.slice()), row: i, fi: fi.slice(), si });
        rec.push(46, `${i + 1}회차: 이전 회차 최솟값은 ${fi[i - 1] + 1}번 무기의 ${first[i - 1]}입니다. ${fi[i - 1] + 1}번 무기 칸만 두 번째 최솟값 ${J(second[i - 1], '을/를')} 더하고, 나머지 칸은 ${J(first[i - 1], '을/를')} 더합니다. 이번 회차 최솟값은 ${first[i]}(${fi[i] + 1}번), 두 번째는 ${second[i]}입니다.`, st, vars());
      }
      rec.push(51, `마지막 회차의 최솟값 ${first[N - 1]}이 총 클리어 시간의 최솟값이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 54, OY = 30;
      const inner = gridSvg(N, M, k => {
        const r = Math.floor(k / M), c = k % M, v = s.dp[r][c];
        const cls = v == null ? '' : c === s.fi[r] ? 'path' : c === s.si[r] ? 'fresh' : r === s.row ? 'cur' : 'vis';
        return { cls, t: v ?? '', corner: `+${T[r][c]}` };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / M));
      let lab = '';
      for (let c = 0; c < M; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">무기 ${c + 1}</text>`;
      for (let r = 0; r < N; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${r + 1}회차</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + M * cs + 16} ${OY + N * cs + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
