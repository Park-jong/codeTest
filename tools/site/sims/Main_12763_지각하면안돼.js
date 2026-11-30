// ───────── 12763 지각하면 안 돼 ─────────
{
  const N = 5, T = 100, M = 5000;
  const ED = [[1, 2, 30, 1000], [1, 3, 20, 3000], [2, 4, 40, 500], [3, 4, 20, 1000], [4, 5, 30, 1000], [2, 5, 90, 300]];
  const POS = [[40, 150], [185, 62], [185, 238], [320, 150], [460, 150]];

  SIMS['Main_12763_지각하면안돼'] = {
    summary: `건물 사이 길마다 걸리는 시간과 택시비가 있습니다. 1호관에서 N호관까지 T분 이내, 가진 돈 M 이하로 갈 때 택시비의 최솟값을 구합니다(불가능하면 -1).`,
    idea: `먼저 도착 건물에서 거꾸로 다익스트라를 돌려 "각 건물에서 도착까지 걸리는 최소 시간"을 구해 둡니다. 그다음 택시비가 적은 순서의 우선순위 큐로 1호관부터 탐색하는데, (지금 시간 + 남은 최소 시간)이 T를 넘거나 돈이 M을 넘는 이동은 버립니다. 비용 순으로 꺼내므로, 같은 건물에 이미 더 빠르게 왔던 적이 있으면 그 상태도 버립니다. 도착 건물을 처음 꺼낼 때의 비용이 답입니다.`,
    input: `${N}\n${T} ${M}\n${ED.length}\n${ED.map(e => e.join(' ')).join('\n')}`,
    output: '2500',
    inputNote: `건물 5개, 100분 안에, 5000원 이하. 가장 싼 1→2→5(1300원)는 120분이라 늦습니다.`,
    ranges: [[33, 78]],
    legend: [['done', '확정된 건물'], ['curn', '지금 꺼낸 상태'], ['try', '지금 보는 길'], ['tree', '최소 비용 경로']],
    gen() {
      const adj = Array.from({ length: N }, () => []);
      ED.forEach(([a, b, t, c], k) => { adj[a - 1].push([b - 1, t, c, k]); adj[b - 1].push([a - 1, t, c, k]); });
      const toGoal = Array(N).fill(Infinity), best = Array(N).fill(Infinity);
      const st = { toGoal, best, phase: 1, cur: -1, done: [], edge: -1, path: [], cost: null, pq: '' };
      const rec = recorder();
      const vars = () => [['단계', st.phase === 1 ? '① 도착까지 최소 시간' : '② 비용 순 탐색'], ['큐', st.pq || '-'], ['답', st.cost ?? '-']];
      // ① 도착 건물에서 시간 기준 다익스트라
      let pq = [[N - 1, 0]]; const vis = Array(N).fill(false);
      while (pq.length) {
        pq.sort((a, b) => a[1] - b[1]); const [u, t] = pq.shift();
        if (vis[u]) continue; vis[u] = true; toGoal[u] = t; st.cur = u; st.done.push(u);
        for (const [v, tt] of adj[u]) if (!vis[v] && toGoal[v] > t + tt) pq.push([v, t + tt]);
        st.pq = pq.filter(p => !vis[p[0]]).sort((a, b) => a[1] - b[1]).map(([v, t]) => `${v + 1}:${t}분`).join(' ');
        rec.push(48, `① ${u + 1}호관에서 도착(${N}호관)까지 최소 ${t}분으로 확정합니다.`, st, vars());
      }
      st.phase = 2; st.done = []; st.cur = -1;
      rec.push(58, `1호관에서 도착까지 최소 ${toGoal[0]}분 ≤ ${T}분이라 갈 수는 있습니다. 이제 택시비가 적은 순서로 탐색합니다.`, st, vars());
      pq = [[0, 0, 0, [0], []]];
      while (pq.length) {
        pq.sort((a, b) => a[2] - b[2]); const [u, t, c, path, ep] = pq.shift();
        st.cur = u; st.edge = ep.at(-1) ?? -1;
        if (u === N - 1) { st.cost = c; st.path = ep; st.pq = ''; rec.push(66, `도착 건물을 비용 ${c}원으로 처음 꺼냈습니다 (${path.map(p => p + 1).join(' → ')}, ${t}분). 이것이 최소 비용입니다. 실제 실행 결과와 같습니다.`, st, vars()); break; }
        if (t >= best[u]) { rec.push(69, `${u + 1}호관 (${t}분, ${c}원): 이미 더 싼 비용으로 ${best[u]}분에 와 본 곳이라 버립니다.`, st, vars()); continue; }
        best[u] = t; if (!st.done.includes(u)) st.done.push(u);
        const pushed = [], cut = [];
        for (const [v, tt, cc, k] of adj[u]) {
          const nt = t + tt;
          if (nt >= best[v]) continue;
          if (nt + toGoal[v] > T) { cut.push(`${v + 1}(시간 ${nt}+${toGoal[v]}>${T})`); continue; }
          if (c + cc > M) { cut.push(`${v + 1}(돈 초과)`); continue; }
          pq.push([v, nt, c + cc, [...path, v], [...ep, k]]); pushed.push(`${v + 1}`);
        }
        st.pq = [...pq].sort((a, b) => a[2] - b[2]).map(p => `${p[0] + 1}:${p[2]}원`).join(' ');
        rec.push(75, `${u + 1}호관 (${t}분, ${c}원)을 꺼냅니다. ${pushed.length ? `${pushed.join(', ')}호관으로 가는 상태를 큐에 넣습니다` : '새로 넣을 상태가 없습니다'}${cut.length ? ` (${cut.join(', ')}은 조건을 넘어 버림)` : ''}.`, st, vars());
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, ED.map(([a, b, t, c], k) => ({ u: a - 1, v: b - 1, w: null, cls: s.path.includes(k) ? 'tree' : k === s.edge ? 'try' : '', lab: `${t}분·${c}` })), i => ({
        label: i + 1, cls: [s.done.includes(i) ? 'done' : '', i === s.cur ? 'curn' : ''].join(' '),
        badge: s.phase === 1 ? (s.toGoal[i] === Infinity ? null : `${s.toGoal[i]}분`) : (s.best[i] === Infinity ? null : `${s.best[i]}분`),
      })) .replace(/<\/svg>$/, ED.map(([a, b, t, c], k) => { const [x1, y1] = POS[a - 1], [x2, y2] = POS[b - 1]; const mx = (x1 + x2) / 2 + (k === 5 ? 34 : 0), my = (y1 + y2) / 2 - (k === 5 ? 24 : 0); return `<rect class="wbg2" x="${mx - 34}" y="${my - 10}" width="68" height="20" rx="6"/><text class="w2" x="${mx}" y="${my + 4.5}" text-anchor="middle">${t}분·${c}</text>`; }).join('') + '</svg>');
    },
  };
}
