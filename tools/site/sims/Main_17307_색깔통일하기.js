// ───────── 17307 색깔 통일하기 ─────────
{
  const C = 4, X = [2, 0, 3, 3, 1], N = X.length;

  SIMS['Main_17307_색깔통일하기'] = {
    summary: `버튼 N개가 일렬로 있고 색은 0 ~ C-1입니다. 버튼을 누르면 그 버튼과 양옆으로 같은 색으로 이어진 버튼들이 모두 다음 색((x+1) % C)으로 바뀝니다. 버튼 하나만 계속 눌러 모든 색을 통일할 때, 누를 횟수가 가장 적은 버튼(같으면 가장 왼쪽)과 그 횟수를 구합니다.`,
    idea: `한 버튼만 누르면 그 버튼이 이웃을 하나씩 흡수해 갑니다. 왼쪽 이웃 색이 내 색보다 k만큼 "앞"(순환)이면 k번 더 눌러야 합쳐지므로, 이웃 사이의 순환 차이를 왼쪽→오른쪽, 오른쪽→왼쪽으로 각각 누적합해 둡니다. 버튼 i를 누를 때는 오른쪽을 다 흡수하는 횟수와 왼쪽을 다 흡수하는 횟수 중 큰 값이 답이고, 이를 모든 i에 대해 비교합니다.`,
    input: `${N} ${C}\n${X.join(' ')}`,
    output: '3\n3',
    inputNote: `색이 2, 0, 3, 3, 1인 버튼 5개, 색은 4가지입니다. 가운데 3번 버튼을 누르면 오른쪽과 왼쪽을 각각 2번, 3번 만에 흡수해서 3번이면 됩니다.`,
    ranges: [[24, 51]],
    legend: [['cur', '누를 버튼'], ['vis', '왼쪽 부분'], ['dep', '오른쪽 부분'], ['path', '가장 좋은 버튼']],
    gen() {
      const ltr = Array(N).fill(0), rtl = Array(N).fill(0);
      const L = (a, b) => b >= a ? b - a : b + C - a, R = (a, b) => a >= b ? a - b : a + C - b;
      for (let i = 1; i < N; i++) { ltr[i] = ltr[i - 1] + L(X[i - 1], X[i]); rtl[N - i - 1] = rtl[N - i] + R(X[N - i - 1], X[N - i]); }
      const st = { ltr, rtl, i: -1, best: -1 };
      const rec = recorder();
      let index = 0, result = Infinity;
      const vars = () => [['index', index || '-'], ['result', result === Infinity ? '∞' : result]];
      rec.push(29, `이웃끼리의 순환 차이를 누적합니다. 왼쪽→오른쪽: ${ltr.join(', ')}, 오른쪽→왼쪽: ${rtl.join(', ')}.`, st, vars());
      for (let i = 0; i < N; i++) {
        const right = ltr[N - 1] - ltr[i], left = rtl[0] - rtl[i], cnt = Math.max(right, left);
        st.i = i;
        const better = result > cnt; if (better) { index = i + 1; result = cnt; st.best = i; }
        rec.push(better ? 38 : 36, `${i + 1}번 버튼: 오른쪽을 흡수하는 데 ${ltr[N - 1]} - ${ltr[i]} = ${right}번, 왼쪽은 ${rtl[0]} - ${rtl[i]} = ${left}번. 큰 값 ${J(cnt, better ? '이/가' : '은/는')}${better ? ' 지금까지 가장 작습니다' : ` ${result}보다 작지 않습니다`}.`, st, vars());
      }
      st.i = -1;
      rec.push(42, `${index}번 버튼을 ${result}번 누르면 되고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 64, X0 = 120;
      let o = '';
      const row = (y, label, vals, cls) => { o += `<text class="cap" x="4" y="${y + 26}" style="font-size:13px">${label}</text>`; vals.forEach((v, k) => { o += `<g class="ac ${cls(k)}"><rect x="${X0 + k * S + 3}" y="${y + 2}" width="${S - 6}" height="40" rx="7"/><text x="${X0 + k * S + S / 2}" y="${y + 28}" text-anchor="middle">${v}</text></g>`; }); };
      row(20, '버튼 색', X, k => k === s.i ? 'cur' : s.i >= 0 && k < s.i ? 'vis' : s.i >= 0 && k > s.i ? 'dep' : k === s.best ? 'path' : '');
      row(80, '왼→오 누적', s.ltr, () => '');
      row(130, '오→왼 누적', s.rtl, () => '');
      for (let k = 0; k < N; k++) o += `<text class="cn" x="${X0 + k * S + S / 2}" y="14" text-anchor="middle">${k + 1}번</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * S + 8} 180" role="img" aria-label="버튼 색과 누적합">${o}</svg>`;
    },
  };
}
