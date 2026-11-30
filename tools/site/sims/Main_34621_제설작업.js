// ───────── 34621 제설 작업 ─────────
{
  const A = [[2, 5, 1, 3], [4, 1, 6, 2], [3, 2, 2, 7]], R = A.length, C = A[0].length;

  SIMS['Main_34621_제설작업'] = {
    summary: `N×M 연병장의 칸마다 눈이 쌓여 있습니다. 로봇은 한 번에 한 행 또는 한 열의 눈을 모두 치울 수 있지만, 치우는 양이 성능 P 이하여야 합니다. 모든 눈을 치우는 데 필요한 최소 성능 P를 구합니다.`,
    idea: `어떤 행이나 열을 치우면 남은 줄들의 합은 줄어들기만 합니다. 그래서 매번 "지금 합이 가장 작은 행 또는 열"을 치우는 것이 손해가 없습니다. 행 합과 열 합을 관리하며 가장 작은 줄을 지우고, 지운 줄의 합 중 최댓값이 필요한 성능입니다.`,
    input: `${R} ${C}\n${A.map(r => r.join(' ')).join('\n')}`,
    output: '8',
    inputNote: `3×4 연병장.`,
    ranges: [[33, 64]],
    legend: [['cur', '이번에 치우는 줄 (가장 작은 합)'], ['vis', '남은 눈'], ['gone', '치운 칸']],
    gen() {
      const map = A.map(r => [...r]), row = map.map(r => r.reduce((a, b) => a + b, 0)), col = Array.from({ length: C }, (_, j) => map.reduce((s, r) => s + r[j], 0));
      const st = { map, row, col, pick: null, result: 0, log: [] };
      const rec = recorder();
      const vars = () => [['치운 순서', st.log.join(' → ') || '-'], ['P (최댓값)', st.result]];
      rec.push(34, `행 합 ${row.join(', ')} / 열 합 ${col.join(', ')}에서 시작합니다.`, st, vars());
      for (;;) {
        let minR = Infinity, iR = 0; row.forEach((v, i) => { if (v > 0 && v < minR) { minR = v; iR = i; } });
        let minC = Infinity, iC = 0; col.forEach((v, i) => { if (v > 0 && v < minC) { minC = v; iC = i; } });
        if (minR === Infinity && minC === Infinity) break;
        if (minR <= minC) {
          st.pick = ['r', iR]; st.result = Math.max(st.result, minR); st.log.push(`${iR + 1}행(${minR})`);
          rec.push(56, `가장 작은 줄은 ${iR + 1}행(합 ${minR})입니다. 치우고, 각 열 합에서 이 행의 눈을 뺍니다. P = ${st.result}`, st, vars());
          row[iR] = 0; for (let j = 0; j < C; j++) { col[j] -= map[iR][j]; map[iR][j] = 0; }
        } else {
          st.pick = ['c', iC]; st.result = Math.max(st.result, minC); st.log.push(`${iC + 1}열(${minC})`);
          rec.push(59, `가장 작은 줄은 ${iC + 1}열(합 ${minC})입니다. 치우고, 각 행 합에서 이 열의 눈을 뺍니다. P = ${st.result}`, st, vars());
          col[iC] = 0; for (let i = 0; i < R; i++) { row[i] -= map[i][iC]; map[i][iC] = 0; }
        }
      }
      st.pick = null;
      rec.push(63, `모든 눈을 치웠습니다. 필요한 최소 성능은 ${st.result}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 58, O = 8;
      let o = '';
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const x = O + j * S, y = O + i * S, picked = s.pick && ((s.pick[0] === 'r' && s.pick[1] === i) || (s.pick[0] === 'c' && s.pick[1] === j));
        const cls = !s.map[i][j] ? 'gone' : picked ? 'cur' : 'vis';
        o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${x + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle">${A[i][j]}</text></g>`;
      }
      for (let i = 0; i < R; i++) { const p = s.pick && s.pick[0] === 'r' && s.pick[1] === i; o += `<g class="ac ${p ? 'path' : s.row[i] ? '' : 'gone'}"><rect x="${O + C * S + 10}" y="${O + i * S + 8}" width="52" height="${S - 16}" rx="7"/><text x="${O + C * S + 36}" y="${O + i * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${s.row[i]}</text></g>`; }
      for (let j = 0; j < C; j++) { const p = s.pick && s.pick[0] === 'c' && s.pick[1] === j; o += `<g class="ac ${p ? 'path' : s.col[j] ? '' : 'gone'}"><rect x="${O + j * S + 6}" y="${O + R * S + 10}" width="${S - 12}" height="36" rx="7"/><text x="${O + j * S + S / 2}" y="${O + R * S + 33}" text-anchor="middle" style="font-size:14px">${s.col[j]}</text></g>`; }
      o += `<text class="cn" x="${O + C * S + 36}" y="${O + R * S + 33}" text-anchor="middle">합</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S + 70} ${O * 2 + R * S + 50}" style="max-width:${(O * 2 + C * S + 70) * 1.3}px" role="img" aria-label="연병장 격자">${o}</svg>`;
    },
  };
}
