// ───────── 14621 나만 안되는 연애 ─────────
{
  const G = ['M', 'W', 'M', 'W', 'M', 'W'], N = G.length;
  const ED = [[1, 2, 7], [1, 3, 2], [2, 3, 6], [3, 4, 4], [2, 5, 3], [4, 5, 5], [5, 6, 1], [4, 6, 2], [1, 6, 8], [3, 6, 9]];
  const POS = [[60, 150], [180, 50], [180, 250], [330, 250], [330, 50], [450, 150]];

  SIMS['Main_14621_graph_나만안되는연애'] = {
    summary: `대학교 N개가 도로 M개로 이어져 있고, 대학교마다 남초(M) 또는 여초(W)입니다. 남초와 여초 대학교를 잇는 도로만 골라 모든 대학교가 이어지게 하려 할 때, 고른 도로 길이 합의 최솟값을 구합니다. 모두 이을 수 없으면 -1입니다.`,
    idea: `같은 종류끼리 잇는 도로는 처음부터 버리고, 남은 도로로 최소 신장 트리를 만듭니다. 크루스칼처럼 길이가 짧은 도로부터 꺼내 유니온 파인드로 서로 다른 그룹을 잇는 것만 고르고, N-1개를 고르면 멈춥니다. 끝까지 N-1개가 안 되면 -1입니다.`,
    input: `${N} ${ED.length}\n${G.join(' ')}\n${ED.map(e => e.join(' ')).join('\n')}`,
    output: '20',
    inputNote: `대학교 6개 중 1, 3, 5번이 남초, 2, 4, 6번이 여초입니다. 1-3(길이 2), 4-6(길이 2)처럼 같은 종류끼리 잇는 짧은 도로는 쓸 수 없습니다.`,
    ranges: [[22, 68]],
    legend: [['tree', '고른 도로'], ['gone', '같은 종류끼리라 버린 도로 / 사이클이라 건너뛴 도로'], ['curn', '지금 보는 도로의 양 끝'], ['done', '여초 대학교']],
    gen() {
      const set = Array.from({ length: N }, (_, i) => i);
      const find = x => set[x] === x ? x : (set[x] = find(set[x]));
      const rec = recorder();
      const st = { tree: [], gone: [], cur: null, shown: false };
      let cnt = 0, result = 0;
      const vars = () => [['고른 도로 수', cnt], ['result', result]];
      ED.forEach(([a, b], k) => { if (G[a - 1] === G[b - 1]) st.gone.push(k); });
      rec.push(30, `양 끝이 같은 종류인 도로 ${st.gone.map(k => `${ED[k][0]}-${ED[k][1]}`).join(', ')}${J(ED[st.gone[st.gone.length - 1]][1], '은/는').slice(-1)} 버리고, 나머지만 우선순위 큐에 넣습니다.`, st, vars());
      const pq = ED.map((e, k) => [...e, k]).filter(([a, b]) => G[a - 1] !== G[b - 1]).sort((x, y) => x[2] - y[2]);
      for (const [a, b, d, k] of pq) {
        st.cur = [a - 1, b - 1];
        const ra = find(a - 1), rb = find(b - 1);
        if (ra !== rb) { set[rb] = ra; cnt++; result += d; st.tree.push(k); rec.push(39, `길이 ${d}인 ${a}-${b} 도로는 서로 다른 그룹을 이으므로 고릅니다. 합 = ${result}.`, st, vars()); }
        else { st.gone.push(k); rec.push(37, `길이 ${d}인 ${a}-${b} 도로는 이미 이어진 두 대학교라 건너뜁니다.`, st, vars()); }
        if (cnt === N - 1) break;
      }
      st.cur = null;
      rec.push(44, `도로를 ${N - 1}개 골라 모든 대학교가 이어졌습니다. 길이 합 ${result}${J(result, '은/는').slice(-1)} 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, ED.map(([a, b, w], k) => ({ u: a - 1, v: b - 1, w, cls: s.tree.includes(k) ? 'tree' : s.gone.includes(k) ? 'gone' : '' })),
        i => ({ label: `${i + 1}${G[i]}`, cls: [G[i] === 'W' ? 'done' : '', s.cur && s.cur.includes(i) ? 'curn' : ''].join(' ') }), 300);
    },
  };
}
