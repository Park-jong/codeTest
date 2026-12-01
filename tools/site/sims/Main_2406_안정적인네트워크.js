// ───────── 2406 안정적인 네트워크 ─────────
{
  const N = 6, LINKS = [[1, 2], [2, 3], [4, 5]];
  const W = { '2,3': 5, '2,4': 7, '2,5': 4, '2,6': 9, '3,4': 3, '3,5': 8, '3,6': 6, '4,5': 2, '4,6': 10, '5,6': 11 };
  const COST = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => i === j ? 0 : i === 0 || j === 0 ? 1 : W[`${Math.min(i, j) + 1},${Math.max(i, j) + 1}`]));
  const POS = [[250, 34], [70, 150], [160, 272], [340, 272], [430, 150], [250, 160]];

  SIMS['Main_2406_안정적인네트워크'] = {
    summary: `본사 1번 컴퓨터는 다른 모든 컴퓨터와 이미 연결되어 있고, 지사 컴퓨터끼리도 일부 연결이 있습니다. 컴퓨터 하나나 연결 하나가 고장 나도 나머지가 서로 통신할 수 있게 지사끼리 연결을 추가하려 합니다. 두 컴퓨터를 잇는 비용이 행렬로 주어질 때 최소 비용, 추가하는 연결 수, 추가할 연결 목록을 출력합니다.`,
    idea: `1번이 고장 나도 버티려면 1번을 뺀 지사들만으로 모두 연결되어 있어야 합니다. 그래서 1번이 끼지 않은 기존 연결로 먼저 유니온 파인드를 합쳐 두고, 지사끼리의 모든 간선을 비용 순 우선순위 큐에서 꺼내며 크루스칼로 서로 다른 그룹을 잇는 간선만 고릅니다.`,
    input: `${N} ${LINKS.length}\n${LINKS.map(l => l.join(' ')).join('\n')}\n${COST.map(r => r.join(' ')).join('\n')}`,
    output: '9 2\n3 4\n3 6',
    inputNote: `컴퓨터 6대입니다. 지사끼리는 2-3, 4-5만 연결되어 있어 {2, 3}, {4, 5}, {6} 세 그룹으로 나뉩니다(1-2 연결은 본사가 끼어 있어 쓰지 않음).`,
    ranges: [[18, 81]],
    legend: [['tree', '이미 있는 지사 간 연결'], ['try', '새로 추가한 연결'], ['skip', '본사(1번)와의 연결'], ['curn', '지금 확인하는 간선의 양 끝']],
    gen() {
      const set = Array.from({ length: N }, (_, i) => i), size = Array(N).fill(1);
      const find = x => set[x] === x ? x : (set[x] = find(set[x]));
      const union = (a, b) => { const ra = find(a), rb = find(b); if (ra === rb) return false; set[rb] = set[ra]; size[ra] += set[rb]; return true; };
      const rec = recorder();
      const st = { cur: null, added: [], gone: [], groups: [] };
      let cost = 0, K = 0;
      const vars = () => [['cost', cost], ['K', K]];
      const groups = () => { const g = {}; for (let i = 1; i < N; i++) (g[find(i)] = g[find(i)] || []).push(i + 1); return Object.values(g).map(a => `{${a.join(', ')}}`).join(' '); };
      LINKS.forEach(([a, b]) => { if (a !== 1 && b !== 1) union(a - 1, b - 1); });
      rec.push(23, `본사가 끼지 않은 기존 연결로 지사들을 합칩니다. 지사 그룹: ${groups()}.`, st, vars());
      const pq = [];
      for (let i = 1; i < N; i++) for (let j = i + 1; j < N; j++) pq.push([i, j, COST[i][j]]);
      pq.sort((x, y) => x[2] - y[2]);
      if (N > 1 && size[find(1)] !== N - 1) {
        for (const [a, b, c] of pq) {
          st.cur = [a, b];
          if (union(a, b)) { cost += c; K++; st.added.push(`${a},${b}`); rec.push(46, `비용 ${c}인 ${J(`${a + 1}-${b + 1}`, "은/는")} 서로 다른 그룹을 이어 추가합니다. 지사 그룹: ${groups()}.`, st, vars()); }
          else { st.gone.push(`${a},${b}`); rec.push(45, `비용 ${c}인 ${J(`${a + 1}-${b + 1}`, "은/는")} 이미 같은 그룹이라 건너뜁니다.`, st, vars()); }
        }
      }
      st.cur = null;
      rec.push(52, `큐를 다 비웠습니다. 비용 ${cost}, 연결 ${K}개(${st.added.map(k => k.split(',').map(x => +x + 1).join('-')).join(', ')})를 출력하고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, edges = [];
      for (let i = 1; i < N; i++) edges.push({ u: 0, v: i, cls: 'skip' });
      const exist = LINKS.filter(([a, b]) => a !== 1 && b !== 1).map(([a, b]) => `${a - 1},${b - 1}`);
      for (let i = 1; i < N; i++) for (let j = i + 1; j < N; j++) {
        const k = `${i},${j}`, isCur = s.cur && s.cur[0] === i && s.cur[1] === j;
        edges.push({ u: i, v: j, w: COST[i][j], cls: exist.includes(k) ? 'tree' : s.added.includes(k) ? 'try' : s.gone.includes(k) && !isCur ? 'gone' : '' });
      }
      return graphSvg(POS, edges, i => ({ label: i + 1, cls: i === 0 ? 'root' : s.cur && s.cur.includes(i) ? 'curn' : '' }), 310);
    },
  };
}
