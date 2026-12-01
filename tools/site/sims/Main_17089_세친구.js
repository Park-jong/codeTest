// ───────── 17089 세 친구 ─────────
{
  const N = 6, EDGES = [[1, 2], [1, 3], [2, 3], [2, 4], [3, 4], [4, 5], [5, 6], [4, 6]];
  const POS = [[60, 150], [160, 60], [160, 240], [290, 150], [420, 60], [420, 240]];

  SIMS['Main_17089_세친구'] = {
    summary: `N명 중 서로 모두 친구인 세 사람 A, B, C를 고를 때, 세 사람 각자의 친구 수(서로는 빼고 셈)의 합이 최소가 되는 값을 구합니다. 고를 수 없으면 -1입니다.`,
    idea: `번호가 커지는 순서로만 A → B → C를 고르면 같은 세 사람을 한 번만 봅니다. B는 A의 친구, C는 B의 친구이면서 A의 친구여야 합니다. 세 사람의 친구 수 합에서 서로를 센 6을 빼면 원하는 값입니다.`,
    input: `${N} ${EDGES.length}\n${EDGES.map(e => e.join(' ')).join('\n')}`,
    output: '2',
    inputNote: `서로 친구인 세 명은 (1, 2, 3), (2, 3, 4), (4, 5, 6) 세 묶음입니다. 친구 수가 많은 4번이 끼면 합이 커집니다.`,
    ranges: [[28, 35], [40, 57]],
    legend: [['try', '이번에 찾은 세 친구'], ['tree', '지금까지 가장 좋은 세 친구'], ['done', '사람 (위 = 친구 수)']],
    gen() {
      const fr = Array.from({ length: N + 1 }, () => new Set());
      EDGES.forEach(([a, b]) => { fr[a].add(b); fr[b].add(a); });
      const st = { tri: null, best: null };
      const rec = recorder();
      let min = Infinity;
      const vars = () => [['min', min === Infinity ? '∞' : min]];
      rec.push(30, `사람마다 친구 수는 ${[...Array(N).keys()].map(i => `${i + 1}번 ${fr[i + 1].size}`).join(', ')}입니다. 번호가 커지는 순서로 세 사람을 고릅니다.`, st, vars());
      for (let a = 1; a <= N; a++) for (const b of [...fr[a]].sort((x, y) => x - y)) {
        if (b <= a) continue;
        for (const c of [...fr[b]].sort((x, y) => x - y)) {
          if (c <= b || !fr[a].has(c)) continue;
          const v = fr[a].size + fr[b].size + fr[c].size - 6;
          st.tri = [a, b, c];
          const better = v < min; if (better) { min = v; st.best = [a, b, c]; }
          rec.push(43, `(${a}, ${b}, ${c})는 모두 친구입니다. ${fr[a].size} + ${fr[b].size} + ${fr[c].size} - 6 = ${v}${better ? `로 지금까지 가장 작습니다` : `로 ${min}보다 크거나 같습니다`}.`, st, vars());
        }
      }
      st.tri = null;
      rec.push(35, `최솟값 ${min}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, deg = i => EDGES.filter(e => e.includes(i)).length;
      const inT = (t, a, b) => t && t.includes(a) && t.includes(b);
      return graphSvg(POS, EDGES.map(([a, b]) => ({ u: a - 1, v: b - 1, cls: inT(s.tri, a, b) ? 'try' : inT(s.best, a, b) ? 'tree' : '' })),
        i => ({ label: `${i + 1}`, cls: 'done', badge: `${deg(i + 1)}` }), 300);
    },
  };
}
