// ───────── 2212 센서 ─────────
{
  const K = 3, RAW = [9, 1, 20, 4, 11, 3, 17, 10];

  SIMS['Main_2212_센서'] = {
    summary: `직선 도로 위에 센서 N개가 있습니다. 집중국을 최대 K개 세우고 각 집중국이 맡을 연속 구간을 정해 모든 센서를 덮을 때, 구간 길이의 합의 최솟값을 구합니다.`,
    idea: `센서를 정렬하면 집중국 K개는 센서 줄을 K덩어리로 자르는 것과 같습니다. 한 덩어리로 다 덮으면 길이는 (맨 끝 − 맨 앞)이고, 이웃한 두 센서 사이 간격을 하나 자를 때마다 그 간격만큼 줄어듭니다. 그래서 간격을 큰 순서로 정렬해 K − 1개를 빼면 최소입니다.`,
    input: `${RAW.length}\n${K}\n${RAW.join(' ')}`,
    output: '8',
    inputNote: `센서 8개, 집중국 3개.`,
    ranges: [[25, 35]],
    legend: [['cur', '센서'], ['bad', '잘라 낸 간격 (큰 것부터)'], ['path', '집중국이 맡는 구간']],
    gen() {
      const st = { pts: [...RAW], sorted: false, gaps: null, gapOrder: null, cut: [], result: null, phase: 'raw' };
      const rec = recorder();
      const vars = () => [['간격 (큰 순)', st.gapOrder ? st.gapOrder.map(g => g.v + (st.cut.includes(g.i) ? '✂' : '')).join(' ') : '-'], ['result', st.result ?? '-']];
      st.pts.sort((a, b) => a - b); st.sorted = true; st.phase = 'sorted';
      rec.push(25, `센서 좌표를 정렬합니다: ${st.pts.join(', ')}.`, st, vars());
      st.gaps = st.pts.slice(1).map((p, i) => p - st.pts[i]); st.phase = 'gaps';
      rec.push(28, `이웃한 센서 사이 간격을 구합니다: ${st.gaps.join(', ')}.`, st, vars());
      st.gapOrder = st.gaps.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v || a.i - b.i);
      rec.push(30, `간격을 큰 순서로 정렬합니다: ${st.gapOrder.map(g => g.v).join(', ')}.`, st, vars());
      st.result = st.pts.at(-1) - st.pts[0]; st.phase = 'one';
      rec.push(31, `집중국 하나로 전부 덮으면 ${st.pts.at(-1)} − ${st.pts[0]} = ${st.result}입니다.`, st, vars());
      for (let i = 0; i < K - 1 && i < st.gaps.length; i++) {
        const g = st.gapOrder[i]; st.cut.push(g.i); st.result -= g.v;
        rec.push(33, `${i + 1}번째로 큰 간격 ${g.v}(센서 ${st.pts[g.i]}와 ${st.pts[g.i + 1]} 사이)를 잘라 집중국을 하나 더 둡니다. 합계 ${st.result + g.v} − ${g.v} = ${st.result}.`, st, vars());
      }
      st.phase = 'done';
      rec.push(35, `집중국 ${K}개가 맡는 구간 길이의 합 ${st.result}이 최소입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X0 = 30, X1 = 470, Y = 110, lo = 0, hi = 21, X = v => X0 + (v - lo) / (hi - lo) * (X1 - X0);
      let o = `<line class="gridl" x1="${X0}" y1="${Y}" x2="${X1}" y2="${Y}"/>`;
      for (let v = 0; v <= 20; v += 5) o += `<line class="gridl" x1="${X(v)}" y1="${Y - 4}" x2="${X(v)}" y2="${Y + 4}"/><text class="cn" x="${X(v)}" y="${Y + 40}" text-anchor="middle">${v}</text>`;
      if (s.phase === 'raw') return '';
      if (s.result != null) {
        const bounds = [0, ...[...s.cut].sort((a, b) => a - b).map(i => i + 1), s.pts.length];
        for (let b = 0; b + 1 < bounds.length; b++) {
          const a = s.pts[bounds[b]], z = s.pts[bounds[b + 1] - 1];
          o += `<g class="ac path"><rect x="${X(a) - 6}" y="${Y - 34}" width="${X(z) - X(a) + 12}" height="20" rx="10"/><text x="${(X(a) + X(z)) / 2}" y="${Y - 19}" text-anchor="middle" style="font-size:12px">${z - a}</text></g>`;
        }
      }
      if (s.gaps) s.gaps.forEach((g, i) => {
        const a = X(s.pts[i]), b = X(s.pts[i + 1]), cut = s.cut.includes(i);
        o += `<text class="${cut ? 'mk bad' : 'cn'}" x="${(a + b) / 2}" y="${Y + 22}" text-anchor="middle">${cut ? '✂' : ''}${g}</text>`;
      });
      s.pts.forEach((p, i) => {
        const dup = s.pts.indexOf(p) !== i;
        o += `<circle class="sensor" cx="${X(p)}" cy="${Y}" r="7"/>${dup ? '' : `<text class="cap" x="${X(p)}" y="${Y - 44}" text-anchor="middle" style="font-size:12px">${p}</text>`}`;
      });
      return `<svg class="anim-svg" viewBox="0 0 500 ${Y + 52}" role="img" aria-label="센서와 집중국 구간">${o}</svg>`;
    },
  };
}
