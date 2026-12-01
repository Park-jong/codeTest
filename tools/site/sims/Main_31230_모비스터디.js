// ───────── 31230 모비스터디 ─────────
{
  const N = 6, A = 1, B = 6, ROADS = [[1, 2, 2], [1, 3, 3], [2, 4, 2], [3, 4, 1], [4, 6, 2], [2, 5, 4], [5, 6, 3], [3, 6, 6]];
  const POS = [[50, 150], [170, 60], [170, 240], [300, 150], [400, 40], [440, 200]];

  SIMS['Main_31230_모비스터디'] = {
    summary: `양방향 도로로 이어진 도시들 중, A에서 B로 가는 최단 경로(여러 개면 그중 아무거나) 위에 있는 도시를 모두 오름차순으로 출력합니다.`,
    idea: `A에서 다익스트라를 돌리면서, 각 도시에 "최단 거리로 도착하게 해 준 직전 도시" 목록을 둡니다. 더 짧은 길을 찾으면 목록을 새로 만들고, 같은 거리면 목록에 추가합니다. 그다음 B에서 이 목록을 거꾸로 BFS로 따라가면 최단 경로 위의 도시가 모두 나옵니다.`,
    input: `${N} ${ROADS.length} ${A} ${B}\n${ROADS.map(r => r.join(' ')).join('\n')}`,
    output: '5\n1 2 3 4 6',
    inputNote: `1번에서 6번까지 최단 거리는 6입니다. 4번까지는 1-2-4와 1-3-4가 모두 4라 두 길이 다 최단 경로에 들어가고, 5번을 지나는 길은 더 깁니다.`,
    ranges: [[39, 91]],
    legend: [['curn', '지금 처리하는 도시'], ['done', '최단 거리가 정해진 도시 (위 = 거리)'], ['path', '최단 경로 위의 도시'], ['tree', '최단 경로의 직전 도시 연결']],
    gen() {
      const adj = Array.from({ length: N + 1 }, () => []);
      ROADS.forEach(([a, b, c]) => { adj[a].push([b, c]); adj[b].push([a, c]); });
      const dist = Array(N + 1).fill(Infinity), vis = Array(N + 1).fill(false), prev = Array.from({ length: N + 1 }, () => []);
      dist[A] = 0;
      const pq = [[A, 0]], st = { dist, vis, prev, cur: 0, on: [], back: false };
      const snap = () => { st.dist = dist.slice(); st.vis = vis.slice(); st.prev = prev.map(p => p.slice()); };
      const rec = recorder();
      const vars = () => [['거리', dist.slice(1).map(d => d === Infinity ? '∞' : d).join(' ')]];
      while (pq.length) {
        pq.sort((x, y) => x[1] - y[1]);
        const [u] = pq.shift();
        if (vis[u]) continue;
        vis[u] = true; st.cur = u;
        if (u === B) { snap(); rec.push(77, `${B}번(B)을 꺼냈으니 다익스트라를 멈춥니다. 최단 거리는 ${dist[B]}입니다.`, st, vars()); break; }
        const notes = [];
        for (const [v, c] of adj[u]) {
          if (vis[v]) continue;
          if (dist[v] > dist[u] + c) { dist[v] = dist[u] + c; pq.push([v, dist[v]]); prev[v] = [u]; notes.push(`${v}번 ${dist[v]}(직전 ${u})`); }
          else if (dist[v] === dist[u] + c) { prev[v].push(u); notes.push(`${v}번은 같은 거리 ${dist[v]}라 직전 도시에 ${u} 추가`); }
        }
        snap(); rec.push(86, `${u}번(거리 ${dist[u]})을 꺼냅니다. ${notes.length ? notes.join(', ') + '.' : '줄일 이웃이 없습니다.'}`, st, vars());
      }
      st.back = true; st.cur = 0;
      const seen = new Set([B]), q = [B]; st.on = [B];
      rec.push(46, `이제 ${B}번부터 직전 도시 목록을 거꾸로 따라갑니다.`, st, vars());
      while (q.length) {
        const u = q.shift(), add = [];
        for (const p of prev[u]) if (!seen.has(p)) { seen.add(p); q.push(p); add.push(p); }
        st.cur = u; st.on = [...seen];
        rec.push(53, `${u}번의 직전 도시 ${prev[u].length ? prev[u].join(', ') : '없음'}${add.length ? `에서 새로 ${add.join(', ')}번을 추가합니다` : ''}.`, st, vars());
      }
      st.cur = 0;
      const ans = [...seen].sort((x, y) => x - y);
      rec.push(58, `최단 경로 위의 도시는 ${ans.join(', ')}로 ${ans.length}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, isPrev = (a, b) => s.prev[a].includes(b) || s.prev[b].includes(a);
      return graphSvg(POS, ROADS.map(([a, b, c]) => ({ u: a - 1, v: b - 1, w: c, cls: isPrev(a, b) && (!s.back || (s.on.includes(a) && s.on.includes(b))) ? 'tree' : s.back ? 'faded' : '' })),
        i => ({ label: `${i + 1}`, cls: i + 1 === s.cur ? 'cmp' : s.on.includes(i + 1) ? 'goal' : s.vis[i + 1] ? 'done' : 'front', badge: s.dist[i + 1] === Infinity ? null : `${s.dist[i + 1]}` }), 300);
    },
  };
}
