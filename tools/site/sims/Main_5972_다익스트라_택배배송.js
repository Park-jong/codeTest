// ───────── 5972 택배 배송 ─────────
{
  const N = 6, ED = [[1, 2, 4], [1, 3, 1], [3, 2, 2], [2, 4, 5], [3, 5, 8], [4, 6, 3], [5, 6, 1], [4, 5, 2]];
  const POS = [[50, 150], [170, 60], [170, 240], [320, 60], [320, 240], [450, 150]];

  SIMS['Main_5972_다익스트라_택배배송'] = {
    summary: `헛간 N개가 길 M개로 이어져 있고 길마다 만나는 소의 수가 정해져 있습니다. 1번 헛간에서 N번 헛간까지 갈 때 만나는 소의 수 합의 최솟값을 구합니다.`,
    idea: `소의 수를 간선 가중치로 보면 1번에서 N번까지의 최단 경로 문제입니다. 다익스트라로 (헛간, 지금까지 만난 소 수)를 우선순위 큐에 넣고 가장 작은 것부터 꺼내 확정합니다. 이미 확정된 헛간은 건너뛰고, N번을 처음 꺼낸 순간의 값이 답입니다.`,
    input: `${N} ${ED.length}\n${ED.map(e => e.join(' ')).join('\n')}`,
    output: '10',
    inputNote: `헛간 6개, 길 8개입니다. 1 → 3 → 2 → 4 → 6은 11마리, 1 → 3 → 5 → 6은 10마리를 만납니다.`,
    ranges: [[27, 50]],
    legend: [['done', '거리가 확정된 헛간 (배지 = 만난 소 수)'], ['curn', '방금 꺼낸 헛간'], ['tree', '확정된 최단 경로'], ['goal', '도착 헛간 N']],
    gen() {
      const adj = Array.from({ length: N }, () => []);
      ED.forEach(([a, b, d]) => { adj[a - 1].push([b - 1, d]); adj[b - 1].push([a - 1, d]); });
      const vis = Array(N).fill(false), dist = Array(N).fill(null), from = Array(N).fill(-1);
      const pq = adj[0].map(([v, d]) => [v, d, 0]);
      vis[0] = true; dist[0] = 0;
      let result = 0;
      const rec = recorder();
      const st = { dist: dist.slice(), vis: vis.slice(), from: from.slice(), cur: -1, pq: [] };
      const vars = () => [['우선순위 큐', st.pq.length ? st.pq.map(([v, d]) => `${v + 1}:${d}`).join(' ') : '비어 있음']];
      const snap = (line, msg, cur = -1) => { Object.assign(st, { dist: dist.slice(), vis: vis.slice(), from: from.slice(), cur, pq: pq.slice().sort((a, b) => a[1] - b[1]) }); rec.push(line, msg, st, vars()); };
      snap(29, `1번 헛간에서 출발합니다. 이웃 헛간 ${adj[0].map(([v, d]) => `${v + 1}번(${d})`).join(', ')}${J(adj[0][adj[0].length - 1][1], '을/를').slice(-1)} 큐에 넣습니다. (큐의 "번호:값")`, 0);
      while (pq.length) {
        pq.sort((a, b) => a[1] - b[1]);
        const [v, d, p] = pq.shift();
        if (vis[v]) { snap(38, `${J(`${v + 1}번(${d})`, '을/를')} 꺼냈지만 이미 확정된 헛간이라 건너뜁니다.`, v); continue; }
        vis[v] = true; dist[v] = d; from[v] = p;
        if (v === N - 1) { result = d; snap(41, `도착 헛간 ${N}번을 소 ${d}마리로 처음 꺼냈습니다. 이것이 최솟값이고, 실제 실행 결과와 같습니다.`, v); break; }
        const add = [];
        for (const [u, w] of adj[v]) { if (vis[u]) continue; pq.push([u, d + w, v]); add.push(`${u + 1}번(${d + w})`); }
        snap(46, `가장 적은 ${J(`${v + 1}번(${d})`, '을/를')} 꺼내 확정합니다.${add.length ? ` 이어진 ${add.join(', ')}${J(add[add.length - 1].replace(/\D+$/, ''), '을/를').slice(-1)} 큐에 넣습니다.` : ''}`, v);
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const edges = ED.map(([a, b, w]) => ({ u: a - 1, v: b - 1, w, cls: (s.vis[b - 1] && s.from[b - 1] === a - 1) || (s.vis[a - 1] && s.from[a - 1] === b - 1) ? 'tree' : '' }));
      return graphSvg(POS, edges, i => ({ label: i + 1, cls: [s.vis[i] ? 'done' : i === N - 1 ? 'goal' : '', i === s.cur ? 'curn' : ''].join(' '), badge: s.dist[i] }), 300);
    },
  };
}
