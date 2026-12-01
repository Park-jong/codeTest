// ───────── 20002 사과나무 ─────────
{
  const MAP = [[2, -1, 3], [-4, 5, 1], [1, 2, -6]], N = MAP.length;

  SIMS['Main_20002_사과나무'] = {
    summary: `N×N 과수원의 칸마다 수확했을 때의 총이익(음수일 수도 있음)이 적혀 있습니다. K×K 정사각형 하나만 수확할 수 있을 때 얻을 수 있는 최대 총이익을 구합니다.`,
    idea: `2차원 누적합 sum[i][j](왼쪽 위부터 (i, j)까지의 합)을 만들면, 오른쪽 아래가 (i, j)이고 한 변이 k인 정사각형의 합은 sum[i][j] - sum[i-k][j] - sum[i][j-k] + sum[i-k][j-k]로 바로 나옵니다. 모든 오른쪽 아래 칸과 크기를 다 봐도 O(N³)입니다.`,
    input: `${N}\n${MAP.map(r => r.join(' ')).join('\n')}`,
    output: '8',
    inputNote: `3×3 과수원입니다. 가운데 5가 가장 크지만, 오른쪽 위 2×2(-1, 3, 5, 1)를 통째로 가져가면 8로 더 많습니다. 음수 칸이 섞여 있어 크다고 좋은 것은 아닙니다.`,
    ranges: [[23, 44]],
    legend: [['path', '이 칸을 오른쪽 아래로 하는 가장 좋은 정사각형'], ['dep', '지금까지의 최대 정사각형'], ['cur', '합을 구할 때 쓰는 누적합 네 칸']],
    gen() {
      const sum = Array.from({ length: N + 1 }, () => Array(N + 1).fill(0));
      for (let i = 1; i <= N; i++) for (let j = 1; j <= N; j++) sum[i][j] = sum[i - 1][j] + sum[i][j - 1] + MAP[i - 1][j - 1] - sum[i - 1][j - 1];
      const rs = (i, j, k) => sum[i][j] - sum[i - k][j] - sum[i][j - k] + sum[i - k][j - k];
      const st = { sum, sq: null, best: null, max: null };
      const rec = recorder();
      let max = -Infinity;
      const vars = () => [['max', max === -Infinity ? '-∞' : max]];
      rec.push(27, `누적합 표를 만듭니다. 오른쪽 아래 칸 ${J(`sum[${N}][${N}] = ${sum[N][N]}`, '은/는')} 전체 합입니다.`, st, vars());
      for (let i = 1; i <= N; i++) for (let j = 1; j <= N; j++) {
        const opts = [];
        let bk = 1;
        for (let k = 1; k <= Math.min(i, j); k++) { const v = rs(i, j, k); opts.push(`${k}×${k} = ${v}`); if (v > rs(i, j, bk)) bk = k; if (v > max) { max = v; st.best = [i, j, k]; } }
        st.sq = [i, j, bk]; st.max = max;
        rec.push(35, `오른쪽 아래가 (${i}, ${j})인 정사각형: ${opts.join(', ')}. 지금까지 최대 ${max}.`, st, vars());
      }
      st.sq = null;
      rec.push(39, `최대 총이익 ${J(max, '이/가')} 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 56, O = 8, inSq = (sq, r, c) => sq && r > sq[0] - sq[2] && r <= sq[0] && c > sq[1] - sq[2] && c <= sq[1];
      let o = `<text class="cap" x="${O}" y="16">과수원</text>`;
      for (let r = 1; r <= N; r++) for (let c = 1; c <= N; c++) {
        const cls = inSq(s.sq, r, c) ? 'path' : inSq(s.best, r, c) ? 'dep' : '';
        o += `<g class="ac ${cls}"><rect x="${O + (c - 1) * S + 2}" y="${26 + (r - 1) * S + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${O + (c - 1) * S + S / 2}" y="${26 + (r - 1) * S + S / 2 + 5}" text-anchor="middle">${MAP[r - 1][c - 1]}</text></g>`;
      }
      const X2 = O + N * S + 40;
      o += `<text class="cap" x="${X2}" y="16">누적합 sum</text>`;
      for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) {
        const corner = s.sq && ((r === s.sq[0] || r === s.sq[0] - s.sq[2]) && (c === s.sq[1] || c === s.sq[1] - s.sq[2]));
        o += `<g class="ac ${corner ? 'cur' : r === 0 || c === 0 ? 'blank' : ''}"><rect x="${X2 + c * 46 + 2}" y="${26 + r * 42 + 2}" width="42" height="38" rx="6"/><text x="${X2 + c * 46 + 23}" y="${26 + r * 42 + 26}" text-anchor="middle" style="font-size:14px">${s.sum[r][c]}</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X2 + (N + 1) * 46 + 8} ${30 + Math.max(N * S, (N + 1) * 42)}" role="img" aria-label="과수원과 누적합">${o}</svg>`;
    },
  };
}
