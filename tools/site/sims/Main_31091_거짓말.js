// ───────── 31091 거짓말 ─────────
{
  const KS = [4, 1, 2, 4, -2, -4], N = KS.length;
  const claim = k => k > 0 ? `${k}명 이상` : `${-k}명 이하`;

  SIMS['Main_31091_거짓말'] = {
    summary: `N명이 각자 "자신을 포함해 k명 이상이 거짓말을 한다" 또는 "k명 이하가 거짓말을 한다"고 말합니다. 거짓말하는 사람의 수로 가능한 값을 모두 구합니다.`,
    idea: `거짓말쟁이가 정확히 i명이라고 가정하면 누가 거짓말쟁이인지가 정해집니다: "k명 이상"은 k > i일 때, "k명 이하"는 k < i일 때 거짓입니다. 그렇게 센 거짓말쟁이 수가 i와 같으면 i는 가능한 답입니다. 두 종류의 주장을 각각 정렬해 두고 i를 0부터 N까지 늘리면서 포인터 두 개(pUp, nDown)로 세면 전체가 O(N log N)입니다.`,
    input: `${N}\n${KS.join(' ')}`,
    output: '2\n2 3',
    inputNote: `6명의 주장: 4명 이상, 1명 이상, 2명 이상, 4명 이상, 2명 이하, 4명 이하.`,
    ranges: [[25, 45]],
    legend: [['vis', '참인 주장'], ['trybad2', '거짓인 주장 (거짓말쟁이)'], ['path', '가능한 답'], ['dead', '모순']],
    gen() {
      const st = { i: -1, liars: [], ok: null, answers: [], checked: [] };
      const rec = recorder();
      const pos = KS.filter(k => k > 0).sort((a, b) => a - b), neg = KS.filter(k => k <= 0).map(k => -k).sort((a, b) => a - b);
      const vars = calc => [['"이상" (정렬)', pos.join(' ')], ['"이하" (정렬)', neg.join(' ')], ['계산', calc || '-'], ['가능한 답', st.answers.join(' ') || '-']];
      rec.push(31, `주장을 "k명 이상"(${pos.join(', ')})과 "k명 이하"(${neg.join(', ')})로 나눠 정렬합니다.`, st, vars());
      for (let i = 0, nDown = 0, pUp = 0; i <= N; i++) {
        while (pUp < pos.length && pos[pUp] <= i) pUp++;
        while (nDown < neg.length && neg[nDown] < i) nDown++;
        const liar = nDown + pos.length - pUp;
        st.i = i; st.liars = KS.map(k => k > 0 ? k > i : -k < i); st.ok = liar === i; st.checked.push([i, st.ok]);
        if (st.ok) st.answers.push(i);
        rec.push(st.ok ? 41 : 39, `거짓말쟁이가 ${i}명이라면: "이상" 중 ${i}보다 큰 ${pos.length - pUp}명, "이하" 중 ${i}보다 작은 ${nDown}명이 거짓 → ${liar}명. ${st.ok ? `${i}와 같으니 가능합니다.` : `${i}명이 아니라 모순입니다.`}`, st, vars(`${nDown} + ${pos.length} − ${pUp} = ${liar}`));
      }
      st.i = -1;
      rec.push(44, `가능한 거짓말쟁이 수는 ${st.answers.length}가지(${st.answers.join(', ')})입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 76;
      let o = `<text class="cap" x="6" y="18">사람들의 주장${s.i >= 0 ? ` (거짓말쟁이가 ${s.i}명이라면)` : ''}</text>`;
      KS.forEach((k, p) => {
        const x = 6 + p * (W + 6), cls = s.i < 0 ? '' : s.liars[p] ? 'trybad2' : 'vis';
        o += `<g class="ac ${cls}"><rect x="${x}" y="28" width="${W}" height="46" rx="8"/><text x="${x + W / 2}" y="56" text-anchor="middle" style="font-size:13px">${claim(k)}</text></g><text class="cn" x="${x + W / 2}" y="88" text-anchor="middle">${p + 1}번${s.i >= 0 ? (s.liars[p] ? ' · 거짓' : ' · 참') : ''}</text>`;
      });
      o += `<text class="cap" x="6" y="124">가정한 거짓말쟁이 수 i</text>`;
      for (let i = 0; i <= N; i++) {
        const done = s.checked.find(c => c[0] === i), x = 6 + i * 66;
        const cls = i === s.i ? (s.ok ? 'path' : 'cur') : done ? (done[1] ? 'path' : 'dead') : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x}" y="134" width="58" height="40" rx="8"/><text x="${x + 29}" y="160" text-anchor="middle">${i}</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${6 + N * (W + 6)} 184" role="img" aria-label="주장과 후보">${o}</svg>`;
    },
  };
}
