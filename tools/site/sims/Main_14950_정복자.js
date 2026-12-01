// ───────── 14950 정복자 ─────────
{
  const N = 5, T = 2, ROADS = [[1, 2, 2], [2, 3, 3], [1, 3, 4], [3, 4, 1], [4, 5, 6], [2, 5, 7], [3, 5, 8]];
  const POS = [[70, 150], [190, 50], [190, 250], [340, 250], [430, 100]];

  SIMS['Main_14950_정복자'] = {
    summary: `1번 도시에서 시작해, 이미 정복한 도시와 도로로 이어진 도시를 하나씩 정복하며 그 도로 비용을 냅니다. 도시를 하나 정복할 때마다 모든 도로 비용이 t씩 오를 때, 모든 도시를 정복하는 최소 비용을 구합니다.`,
    idea: `정복에 쓰는 도로 N-1개는 결국 신장 트리를 이루고, 오르는 비용은 어떤 도로를 고르든 0 + t + 2t + … + (N-2)t로 같습니다. 그래서 크루스칼로 최소 신장 트리 비용을 구한 뒤 t·(N-1)(N-2)/2만 더하면 됩니다.`,
    input: `${N} ${ROADS.length} ${T}\n${ROADS.map(r => r.join(' ')).join('\n')}`,
    output: '24',
    inputNote: `도시 5개, t = 2. 최소 신장 트리 비용은 1 + 2 + 3 + 6 = 12이고, 오르는 비용은 2 × (0 + 1 + 2 + 3) = 12입니다.`,
    ranges: [[56, 78]],
    legend: [['try', '지금 보는 도로'], ['tree', '고른 도로'], ['skip', '버린 도로']],
    gen() {
      const set = Array.from({ length: N + 1 }, (_, i) => i), find = a => set[a] === a ? a : (set[a] = find(set[a]));
      const order = ROADS.map((r, k) => ({ a: r[0], b: r[1], c: r[2], k })).sort((x, y) => x.c - y.c);
      const vis = Array(N + 1).fill(false);
      const st = { cur: -1, used: [], skip: [], vis: vis.slice() };
      const rec = recorder();
      let result = 0, count = 0;
      const vars = () => [['result', result], ['닿은 도시 수', count]];
      rec.push(57, `도로를 비용 순서로 정렬해 크루스칼을 돌립니다.`, st, vars());
      for (const r of order) {
        st.cur = r.k;
        const ra = find(r.a), rb = find(r.b);
        if (ra === rb) { st.skip.push(r.k); rec.push(65, `${r.a}–${r.b} (${r.c}): 이미 이어져 있어 버립니다.`, st, vars()); continue; }
        set[rb] = ra;
        [r.a, r.b].forEach(c => { if (!vis[c]) { vis[c] = true; count++; } });
        result += r.c; st.used.push(r.k); st.vis = vis.slice();
        rec.push(74, `${r.a}–${r.b} (${r.c}): 고릅니다. 비용 합 ${result}, 닿은 도시 ${count}개.`, st, vars());
        if (count === N) break;
      }
      st.cur = -1;
      const extra = (N - 1) * T * (N - 2) / 2;
      rec.push(77, `모든 도시에 닿았습니다. 오르는 비용 ${T} × (0 + 1 + … + ${N - 2}) = ${J(extra, "을/를")} 더해 ${result} + ${extra} = ${result + extra}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, ROADS.map(([a, b, c], k) => ({ u: a - 1, v: b - 1, w: c, cls: k === s.cur ? 'try' : s.used.includes(k) ? 'tree' : s.skip.includes(k) ? 'skip' : '' })),
        i => ({ label: `${i + 1}`, cls: s.vis[i + 1] ? 'done' : 'front' }), 300);
    },
  };
}
