// ───────── 12892 생일 선물 ─────────
{
  const D = 4, GIFTS = [[3, 20], [1, 10], [8, 40], [5, 25], [6, 5], [10, 30]]; // [가격, 만족도]

  SIMS['Main_12892_생일선물'] = {
    summary: `친구마다 가격 P와 만족도 V인 선물을 준비했습니다. 받은 선물끼리 가격 차이가 D 이상이면 안 될 때, 받을 수 있는 선물들의 만족도 합의 최댓값을 구합니다.`,
    idea: `가격순으로 정렬하면, 받는 선물은 "가장 싼 것과의 차이가 D 미만인" 연속 구간이 됩니다. 왼쪽 끝 i를 하나씩 옮기면서 오른쪽 끝 j는 조건이 깨질 때까지만 늘리는 투 포인터로 구간 합의 최댓값을 구합니다.`,
    input: `${GIFTS.length} ${D}\n${GIFTS.map(g => g.join(' ')).join('\n')}`,
    output: '70',
    inputNote: `D = 4. 가격 5, 6, 8인 선물(만족도 25, 5, 40)을 함께 받으면 70으로 가장 큽니다. 가격 10은 5와 차이가 5라 함께 받을 수 없습니다.`,
    ranges: [[26, 41]],
    legend: [['cur', '구간의 왼쪽 끝 i'], ['vis', '받는 선물 (구간)'], ['path', '최대 구간']],
    gen() {
      const g = [...GIFTS].sort((a, b) => a[0] - b[0]), n = g.length;
      const st = { g, i: 0, j: 0, best: null };
      const rec = recorder();
      let i = 0, j = 0, sum = 0, max = 0;
      const vars = () => [['sum', sum], ['max', max]];
      rec.push(27, `가격순으로 정렬합니다: ${g.map(x => `${x[0]}(${x[1]})`).join(', ')}.`, st, vars());
      while (i < n) {
        const add = [];
        while (j < n && g[j][0] - g[i][0] < D) { sum += g[j][1]; add.push(g[j][0]); j++; }
        const up = sum > max; if (up) { max = sum; st.best = [i, j - 1]; }
        Object.assign(st, { i, j });
        rec.push(37, `왼쪽 끝 가격 ${g[i][0]}: ${add.length ? `가격 ${J(add.join(', '), '을/를')} 구간에 넣고 ` : ''}가격 ${g[i][0]} ~ ${g[j - 1][0]} 구간의 합 ${up ? `${J(sum, '이/가')} 지금까지 가장 큽니다` : sum}${up ? '' : `. 최대는 ${max} 그대로`}.`, st, vars());
        sum -= g[i++][1];
      }
      st.i = -1;
      rec.push(40, `만족도 합의 최댓값 ${J(max, '이/가')} 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(s.g.map(x => `${x[1]}`), {
        caption: s.i >= 0 ? `가격 ${s.g[s.i][0]} 이상 ${s.g[s.i][0] + D} 미만` : '위 = 만족도, 아래 = 가격',
        range: s.i >= 0 ? [s.i, s.j - 1, ''] : s.best ? [s.best[0], s.best[1], ''] : null,
        cls: k => s.i >= 0 ? (k === s.i ? 'cur' : k > s.i && k < s.j ? 'vis' : '') : s.best && k >= s.best[0] && k <= s.best[1] ? 'path' : '',
        marks: Object.fromEntries(s.g.map((x, k) => [k, [`${x[0]}원`]])),
      }).replace(/▲ /g, '');
    },
  };
}
