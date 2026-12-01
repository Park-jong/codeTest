// ───────── 32624 신기한 루트 개수 찾기 ─────────
{
  const N = 8, A = 2, B = 6, EDGES = [[1, 2], [2, 3], [3, 4], [4, 6], [3, 5], [6, 7], [2, 8]];
  const POS = [[40, 80], [130, 150], [230, 150], [330, 150], [230, 255], [420, 150], [470, 255], [40, 220]];

  SIMS['Main_32624_신기한루트개수찾기'] = {
    summary: `트리와 두 정점 A, B가 주어집니다. K번 정점을 루트로 삼았을 때 A와 B의 가장 가까운 공통 조상이 A도 B도 아니게 되는 K의 개수를 구합니다.`,
    idea: `K에서 볼 때 A로 가는 길에 B가 있으면 공통 조상은 B가 되고, B로 가는 길에 A가 있으면 A가 됩니다. 그래서 A에서 B를 지나지 않고 갈 수 있고, B에서 A를 지나지 않고도 갈 수 있는 정점만 답이 됩니다. A와 B에서 서로를 막고 BFS를 한 번씩 돌려 둘 다 닿은 정점을 셉니다.`,
    input: `${N} ${A} ${B}\n${EDGES.map(e => e.join(' ')).join('\n')}`,
    output: '3',
    inputNote: `A = 2, B = 6. 2와 6 사이의 3, 4번과 3번에 매달린 5번이 답이 됩니다. 1·8번은 B로 가는 길에 2를, 7번은 A로 가는 길에 6을 지납니다.`,
    ranges: [[30, 61]],
    legend: [['cur', '지금 꺼낸 정점'], ['front', '닿은 정점 (위 = 어느 쪽에서 닿았는지)'], ['path', 'A와 B 양쪽에서 닿은 정점']],
    gen() {
      const adj = Array.from({ length: N + 1 }, () => []);
      EDGES.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
      const vA = Array(N + 1).fill(false), vB = Array(N + 1).fill(false);
      const st = { vA, vB, cur: 0, final: false };
      const rec = recorder();
      const vars = () => [['A에서 닿음', vA.map((v, i) => v ? i : 0).filter(Boolean).join(' ') || '-'], ['B에서 닿음', vB.map((v, i) => v ? i : 0).filter(Boolean).join(' ') || '-']];
      const bfs = (s, block, vis, line, name) => {
        const q = [s]; vis[s] = true;
        while (q.length) {
          const u = q.shift(), add = [];
          for (const v of adj[u]) { if (vis[v] || v === block) continue; q.push(v); vis[v] = true; add.push(v); }
          st.cur = u;
          const blocked = adj[u].includes(block);
          rec.push(line, `${name}에서 BFS: ${u}번을 꺼내 ${add.length ? `${add.join(', ')}번으로 넓힙니다` : '새로 갈 정점이 없습니다'}${blocked ? ` (${block}번은 ${block === B ? 'B' : 'A'}라서 넘어가지 않습니다)` : ''}.`, st, vars());
        }
      };
      bfs(A, B, vA, 40, `A(${A}번)`);
      bfs(B, A, vB, 53, `B(${B}번)`);
      st.cur = 0; st.final = true;
      const both = [...Array(N).keys()].map(i => i + 1).filter(i => vA[i] && vB[i]);
      rec.push(59, `양쪽에서 모두 닿은 정점은 ${both.join(', ')}번, ${both.length}개이고 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, EDGES.map(([u, v]) => ({ u: u - 1, v: v - 1 })), i => {
        const k = i + 1, a = s.vA[k], b = s.vB[k];
        return { label: k === A ? 'A' : k === B ? 'B' : `${k}`, cls: k === s.cur ? 'cur' : s.final && a && b ? 'goal' : a || b ? 'front' : '', badge: a && b ? 'A·B' : a ? 'A' : b ? 'B' : null };
      }, 300);
    },
  };
}
