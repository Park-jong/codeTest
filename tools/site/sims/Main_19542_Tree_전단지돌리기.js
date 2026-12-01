// ───────── 19542 전단지 돌리기 ─────────
{
  const N = 9, S = 1, D = 1;
  const EDGES = [[1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [6, 7], [6, 8], [4, 9]];
  const POS = [[250, 40], [140, 120], [360, 120], [80, 200], [200, 200], [360, 200], [300, 280], [420, 280], [80, 280]];

  SIMS['Main_19542_Tree_전단지돌리기'] = {
    summary: `트리 모양 골목의 정점 S에서 출발해 모든 정점에 전단지를 돌리고 S로 돌아옵니다. 서 있는 정점에서 거리 D 이하인 정점에는 힘으로 전단지를 던질 수 있을 때, 지나야 하는 간선 수(왕복)의 최솟값을 구합니다.`,
    idea: `S를 루트로 트리를 만들고, 정점마다 "자기 아래로 가장 깊은 리프까지의 거리(maxDepth)"를 리프에서부터 올라가며 구합니다. maxDepth가 D 이상인 정점은 거기까지 가야 아래 끝까지 던질 수 있으므로 반드시 방문해야 하고, 그런 정점으로 가는 간선은 갔다 오느라 2번씩 지납니다. 그래서 답은 (S를 뺀 그런 정점 수) × 2입니다.`,
    input: `${N} ${S} ${D}\n${EDGES.map(e => e.join(' ')).join('\n')}`,
    output: '8',
    inputNote: `정점 9개, 1번에서 출발하고 힘은 1입니다. 리프(5, 7, 8, 9번)는 바로 위 정점에서 던질 수 있어 가지 않아도 됩니다.`,
    ranges: [[26, 82]],
    legend: [['root', '출발점 S'], ['done', '반드시 가야 하는 정점 (maxDepth ≥ D)'], ['curn', '방금 maxDepth가 갱신된 정점'], ['tree', '왕복하는 간선']],
    gen() {
      const adj = Array.from({ length: N + 1 }, () => []);
      EDGES.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
      const par = Array(N + 1).fill(0), ch = Array.from({ length: N + 1 }, () => []), vis = Array(N + 1).fill(false);
      const q = [S]; vis[S] = true;
      while (q.length) { const v = q.shift(); for (const c of adj[v]) if (!vis[c]) { vis[c] = true; par[c] = v; ch[v].push(c); q.push(c); } }
      const md = Array(N + 1).fill(0);
      const rec = recorder();
      const st = { md: md.slice(), upd: [], must: [] };
      const vars = () => [['D', D]];
      rec.push(26, `${S}번을 루트로 트리를 만들었습니다. 배지는 정점의 maxDepth(아래로 가장 깊은 리프까지 거리)입니다.`, st, vars());
      const leaves = []; for (let i = 1; i <= N; i++) if (!ch[i].length) leaves.push(i);
      for (const lf of leaves) {
        let cur = lf; const upd = [];
        while (par[cur] && md[par[cur]] < md[cur] + 1) { md[par[cur]] = md[cur] + 1; upd.push(par[cur]); cur = par[cur]; }
        Object.assign(st, { md: md.slice(), upd });
        rec.push(69, `리프 ${lf}번에서 위로 올라가며 maxDepth를 갱신합니다: ${upd.length ? upd.map(v => `${v}번 ${md[v]}`).join(', ') : '더 커지는 정점이 없어 바로 멈춥니다'}.`, st, vars());
      }
      const must = []; for (let i = 1; i <= N; i++) if (i !== S && md[i] >= D) must.push(i);
      Object.assign(st, { upd: [], must });
      rec.push(79, `maxDepth가 ${D} 이상인 정점 ${must.join(', ')}번은 반드시 가야 합니다. 그 정점들로 가는 간선을 2번씩 지나 ${must.length} × 2 = ${must.length * 2}이고, 실제 실행 결과와 같습니다.`, st, vars());
      st.par = par;
      rec.frames.forEach(f => { f.s.par = par; });
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const edges = EDGES.map(([a, b]) => { const child = s.par[a] === b ? a : b; return { u: a - 1, v: b - 1, cls: s.must.includes(child) ? 'tree' : '' }; });
      return graphSvg(POS, edges, i => ({ label: i + 1, cls: i + 1 === S ? 'root' : s.upd.includes(i + 1) ? 'done curn' : s.must.includes(i + 1) ? 'done' : '', badge: s.md[i + 1] }), 320);
    },
  };
}
