// ───────── 33906 점심 나가서 먹기 ─────────
{
  const N = 7, REST = [0, 0, 6000, 0, 4000, 0, 1000], CAFE = [0, 0, 0, 2500, 0, 2000, 0];
  const EDGES = [[1, 2, 3], [1, 3, 2], [2, 4, 4], [3, 5, 6], [2, 5, 2], [4, 6, 3], [5, 6, 4]];
  const POS = [[60, 150], [170, 80], [170, 230], [300, 60], [300, 170], [420, 120], [440, 260]];

  SIMS['Main_33906_다익스트라_점심나가서먹기'] = {
    summary: `건물 N개가 양방향 도로로 이어져 있고, 건물마다 식당과 카페의 최저 가격이 있습니다(0이면 없음). 집(1번)에서 갈 수 있는 가장 싼 식당과 가장 싼 카페를 들렀다가(순서 무관) 집으로 돌아오는 최소 거리를 구합니다.`,
    idea: `집에서 다익스트라를 한 번 돌리면 도달할 수 있는 건물과 거리가 모두 나옵니다. 식당·카페를 가격 순 우선순위 큐에서 꺼내며 도달할 수 있는 첫 곳을 고릅니다. 경로는 집 → 식당 → 카페 → 집 또는 그 반대인데 거리가 같으므로, (집↔식당) + (식당↔카페) + (카페↔집)이고 식당↔카페 거리만 다익스트라를 한 번 더 돌려 구합니다.`,
    input: `${N} ${EDGES.length}\n${REST.join(' ')}\n${CAFE.join(' ')}\n${EDGES.map(e => e.join(' ')).join('\n')}`,
    output: '18',
    inputNote: `7번 건물의 식당(1000원)이 가장 싸지만 집에서 갈 수 없어서, 갈 수 있는 식당 중 가장 싼 5번(4000원)을 고릅니다. 카페는 6번(2000원)입니다.`,
    ranges: [[44, 112]],
    legend: [['root', '출발점'], ['done', '거리가 확정된 건물'], ['curn', '지금 확정한 건물'], ['path', '고른 식당·카페'], ['tree', '최단 경로에 쓰인 도로']],
    gen() {
      const adj = Array.from({ length: N }, () => []);
      EDGES.forEach(([a, b, w]) => { adj[a - 1].push([b - 1, w]); adj[b - 1].push([a - 1, w]); });
      const rec = recorder();
      const st = {};
      const lab = i => i === 0 ? '집(1번)' : `${i + 1}번`;
      const dijk = (start, goal, phase) => {
        const dist = Array(N).fill(null), vis = Array(N).fill(false), par = Array(N).fill(-1);
        let pq = [[0, start, -1]];
        while (pq.length) {
          pq.sort((a, b) => a[0] - b[0]);
          const [d, v, p] = pq.shift();
          if (vis[v]) continue;
          vis[v] = true; dist[v] = d; par[v] = p;
          Object.assign(st, { phase, start, dist: dist.slice(), cur: v, tree: par.map((q, i) => q >= 0 ? [q, i] : null).filter(Boolean) });
          rec.push(phase === 1 ? 63 : 101, `${phase === 1 ? '집' : `${start + 1}번 식당`}에서 가장 가까운 ${lab(v)}의 거리를 ${d}로 확정합니다.${v === goal ? ' 목적지에 닿아 멈춥니다.' : ''}`.replace(`${d}로`, J(d, '으로/로')), st, vars());
          if (v === goal) break;
          for (const [nx, w] of adj[v]) if (!vis[nx]) pq.push([d + w, nx, v]);
        }
        return dist;
      };
      const vars = () => [['단계', st.phase === 1 ? '집에서' : st.phase === 2 ? '식당에서 카페까지' : '합계']];
      Object.assign(st, { phase: 1, start: 0, dist: Array(N).fill(null), cur: -1, tree: [], pick: [] });
      rec.push(58, `집(1번)에서 다익스트라를 시작합니다.`, st, vars());
      const d1 = dijk(0, -1, 1);
      const rOrder = REST.map((c, i) => [c, i]).filter(([c]) => c).sort((a, b) => a[0] - b[0]);
      const cOrder = CAFE.map((c, i) => [c, i]).filter(([c]) => c).sort((a, b) => a[0] - b[0]);
      const r = rOrder.find(([, i]) => d1[i] != null)[1], c = cOrder.find(([, i]) => d1[i] != null)[1];
      const skippedR = rOrder.filter(([, i]) => d1[i] == null && REST[i] < REST[r]).map(([, i]) => lab(i));
      Object.assign(st, { phase: 1, cur: -1, pick: [r, c] });
      rec.push(76, `${skippedR.length ? `가장 싼 ${skippedR.join(', ')} 식당은 집에서 갈 수 없어 건너뛰고, ` : ''}갈 수 있는 가장 싼 식당은 ${lab(r)}(${REST[r]}원, 거리 ${d1[r]}), 카페는 ${lab(c)}(${CAFE[c]}원, 거리 ${d1[c]})입니다.`, st, vars());
      Object.assign(st, { phase: 2, start: r, dist: Array(N).fill(null), cur: -1, tree: [] });
      rec.push(46, `이제 식당 ${lab(r)}에서 카페 ${lab(c)}까지의 거리를 다익스트라로 구합니다.`, st, vars());
      const d2 = dijk(r, c, 2);
      Object.assign(st, { phase: 3, cur: -1 });
      rec.push(47, `집→식당 ${d1[r]} + 식당→카페 ${d2[c]} + 카페→집 ${d1[c]} = ${d1[r] + d2[c] + d1[c]}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const inTree = (a, b) => s.tree.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
      const edges = EDGES.map(([a, b, w]) => ({ u: a - 1, v: b - 1, w, cls: inTree(a - 1, b - 1) ? 'tree' : '' }));
      const inner = graphSvg(POS, edges, i => {
        const cls = s.pick.includes(i) ? 'goal' : i === s.cur ? 'done curn' : i === s.start ? 'root' : s.dist[i] != null ? 'done' : '';
        const tag = REST[i] ? `식${REST[i] / 1000}k` : CAFE[i] ? `카${CAFE[i] / 1000}k` : null;
        return { label: i === 0 ? '집' : i + 1, cls, badge: s.dist[i] != null ? s.dist[i] : null };
      }, 300).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      let t = '';
      POS.forEach(([x, y], i) => { const tag = REST[i] ? `식당 ${REST[i]}` : CAFE[i] ? `카페 ${CAFE[i]}` : ''; if (tag) t += `<text class="cn" x="${x}" y="${y + (y > 210 ? -28 : 36)}" text-anchor="middle">${tag}</text>`; });
      return `<svg class="anim-svg" viewBox="0 0 500 300" role="img" aria-label="도시 지도">${inner}${t}</svg>`;
    },
  };
}
