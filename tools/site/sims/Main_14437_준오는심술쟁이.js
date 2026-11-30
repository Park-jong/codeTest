// ───────── 14437 준오는 심술쟁이!! ─────────
{
  const S = 6, NAME = 'cat';

  SIMS['Main_14437_준오는심술쟁이'] = {
    summary: `소문자로 된 문제 이름에서 글자 몇 개를 골라 각각 1~25만큼 알파벳을 밀어 바꿉니다(한 글자는 한 번만). 민 양의 합이 정확히 s일 때 만들어질 수 있는 이름의 경우의 수를 구합니다.`,
    idea: `글자마다 민 양을 0(안 바꿈)~25 중 하나로 고르고, 합이 s가 되는 방법의 수를 세면 됩니다. count[j] = 지금까지 본 글자들로 합 j를 만드는 방법의 수라 하면, 글자를 하나 더 볼 때 새 count[j] = count[j−25] + … + count[j]입니다. 이 구간 합을 누적합 sum으로 한 번에 구해 글자당 O(s)에 처리합니다.`,
    input: `${S}\n${NAME}`,
    output: '28',
    inputNote: `s = 6, 이름 "cat"(3글자). s가 25보다 작아 구간 합의 왼쪽 끝은 항상 0입니다.`,
    ranges: [[17, 30]],
    legend: [['win', '더하는 구간 count[j−25 … j]'], ['dep', 'sum[j+1] − sum[max(j−25, 0)]'], ['cur', '지금 구하는 count[j]'], ['vis', '구한 값']],
    gen() {
      const st = { count: Array(S + 1).fill(0), sum: Array(S + 2).fill(0), letter: -1, j: -1, phase: '', lo: 0 };
      const rec = recorder();
      const vars = calc => [['count', st.count.join(' ')], ['sum', st.sum.join(' ')], ['계산', calc || '-']];
      st.count[0] = 1;
      rec.push(21, `아무 글자도 보기 전에는 합 0을 만드는 방법 1가지뿐입니다: count[0] = 1.`, st, vars());
      for (let i = 0; i < NAME.length; i++) {
        st.letter = i; st.j = -1; st.phase = 'sum';
        for (let j = 0; j <= S; j++) st.sum[j + 1] = st.sum[j] + st.count[j];
        rec.push(24, `${i + 1}번째 글자 '${NAME[i]}': 먼저 지금 count의 누적합 sum을 만듭니다 (sum[j+1] = count[0] + … + count[j]).`, st, vars());
        st.phase = 'count';
        for (let j = 1; j <= S; j++) {
          const lo = Math.max(j - 25, 0), old = st.count[j];
          st.count[j] = st.sum[j + 1] - st.sum[lo]; st.j = j; st.lo = lo;
          rec.push(27, `count[${j}] = sum[${j + 1}] − sum[${lo}] = ${st.sum[j + 1]} − ${st.sum[lo]} = ${st.count[j]}. '${NAME[i]}'를 0~${Math.min(j, 25)}만큼 밀고 나머지를 앞 글자들로 채우는 방법의 수입니다.`, st, vars(`이전 count[${lo}…${j}] 합 = ${st.count[j]} (전: ${old})`));
        }
      }
      st.j = -1; st.letter = NAME.length;
      rec.push(30, `세 글자를 모두 보고 합이 ${S}인 방법의 수 count[${S}] = ${J(st.count[S], '이/가')} 답입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 54, X0 = 70;
      let o = `<text class="cap" x="6" y="24">이름</text>`;
      NAME.split('').forEach((ch, k) => { o += `<g class="ac ${k === s.letter ? 'cur' : k < s.letter ? 'vis' : ''}"><rect x="${X0 + k * 46}" y="6" width="40" height="30" rx="7"/><text x="${X0 + k * 46 + 20}" y="27" text-anchor="middle">${ch}</text></g>`; });
      const rowC = 70, rowS = 150;
      o += `<text class="cap" x="6" y="${rowC + 26}">count</text><text class="cap" x="6" y="${rowS + 26}">sum</text>`;
      for (let j = 0; j <= S + 1; j++) {
        const x = X0 + j * C;
        if (j <= S) {
          const cls = s.phase === 'count' && j === s.j ? 'cur' : s.phase === 'count' && s.j >= 0 && j >= s.lo && j <= s.j ? 'win' : s.count[j] ? 'vis' : '';
          o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${rowC}" width="${C - 4}" height="40" rx="7"/><text x="${x + C / 2}" y="${rowC + 26}" text-anchor="middle">${s.count[j]}</text></g><text class="cn" x="${x + C / 2}" y="${rowC + 54}" text-anchor="middle">${j}</text>`;
        }
        const sc = s.phase === 'count' && s.j >= 0 && (j === s.j + 1 || j === s.lo) ? 'dep' : s.phase === 'sum' && j > 0 ? 'cur' : s.sum[j] ? 'vis' : '';
        o += `<g class="ac ${sc}"><rect x="${x + 2}" y="${rowS}" width="${C - 4}" height="40" rx="7"/><text x="${x + C / 2}" y="${rowS + 26}" text-anchor="middle" style="font-size:14px">${s.sum[j]}</text></g><text class="cn" x="${x + C / 2}" y="${rowS + 54}" text-anchor="middle">${j}</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + (S + 2) * C + 6} ${rowS + 60}" role="img" aria-label="count와 sum 배열">${o}</svg>`;
    },
  };
}
