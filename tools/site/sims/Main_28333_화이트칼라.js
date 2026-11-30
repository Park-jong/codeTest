// ───────── 28333 화이트 칼라 ─────────
{
  const N = 7, ED = [[1, 2], [1, 3], [2, 4], [3, 4], [4, 7], [3, 5], [5, 6], [6, 7], [2, 3]];
  const POS = [null, [40, 150], [150, 70], [150, 230], [280, 150], [280, 270], [390, 270], [470, 150]];

  SIMS['Main_28333_화이트칼라'] = {
    summary: `일방통행 길로 이어진 도시 N개가 있고 모든 길의 길이는 같습니다. 1번 도시에서 N번 도시로 최단 경로로만 이동한다고 할 때, 거쳐 갈 가능성이 있는 모든 도시(양 끝 포함)를 오름차순으로 출력합니다.`,
    idea: `1번에서 BFS를 하면서, 어떤 도시에 최단 거리로 들어오는 길을 만날 때마다 그 길의 출발 도시를 prev 목록에 적어 둡니다(최단 경로 위의 간선만 남김). N번까지의 거리가 정해지면 BFS를 멈추고, 이번에는 N번에서 prev 간선을 거꾸로 따라 BFS하면 최단 경로에 올라 있는 도시만 모두 모입니다.`,
    input: `1\n${N} ${ED.length}\n${ED.map(e => e.join(' ')).join('\n')}`,
    output: '1 2 3 4 7',
    inputNote: `도시 7개, 일방통행 길 9개(테스트 케이스 1개). 5·6번을 지나는 길은 한 번 더 돌아가서 최단이 아닙니다.`,
    ranges: [[43, 75]],
    legend: [['curn', '지금 꺼낸 도시'], ['try', '최단 경로 간선 (prev에 기록)'], ['front', '큐에 있음'], ['done', '최단 경로 위의 도시'], ['tree', '거꾸로 따라간 간선']],
    gen() {
      const prev = Array.from({ length: N + 1 }, () => []), move = Array(N + 1).fill(Infinity);
      const st = { move, prevE: [], cur: -1, q: [], phase: 'bfs', onPath: [], backE: [] };
      const rec = recorder();
      const vars = () => [['큐', st.q.join(' ') || '비어 있음'], ['거리', move.slice(1).map((d, i) => `${i + 1}:${d === Infinity ? '∞' : d}`).join(' ')], ['결과', st.onPath.length ? [...st.onPath].sort((a, b) => a - b).join(' ') : '-']];
      move[1] = 0; st.q = [1]; let count = Infinity;
      rec.push(46, '1번 도시를 거리 0으로 큐에 넣고 BFS를 시작합니다.', st, vars());
      const qd = [[1, 0]];
      while (qd.length && qd[0][1] <= count) {
        const [u, c] = qd.shift(); st.q = qd.map(x => x[0]); st.cur = u;
        const added = [];
        for (const [a, b] of ED) {
          if (a !== u) continue;
          if (move[b] < c + 1) continue;
          prev[b].push(u); st.prevE.push([u, b]); added.push(b);
          if (b === N) count = c + 1;
          if (move[b] === Infinity) { qd.push([b, c + 1]); move[b] = c + 1; }
        }
        st.q = qd.map(x => x[0]);
        rec.push(55, `${u}번(거리 ${c})을 꺼냅니다. ${added.length ? `거리 ${J(c + 1, '으로/로')} 최단이 되는 ${J(added.map(b => `${u}→${b}`).join(', '), '을/를')} prev에 적습니다.` : '최단으로 들어가는 새 길이 없습니다.'}${count !== Infinity && added.includes(N) ? ` ${N}번까지 거리 ${J(count, '이/가')} 정해졌습니다.` : ''}`, st, vars());
      }
      st.cur = -1; st.phase = 'back'; st.q = [];
      rec.push(51, `큐 맨 앞의 거리가 ${J(count, '을/를')} 넘으므로 BFS를 멈춥니다. 이제 ${N}번에서 prev 간선을 거꾸로 따라갑니다.`, st, vars());
      const vis = Array(N + 1).fill(false); vis[N] = true; st.onPath = [N]; const pq = [N];
      while (pq.length) {
        const u = pq.shift(); st.cur = u; const got = [];
        for (const p of prev[u]) { st.backE.push([p, u]); if (vis[p]) continue; vis[p] = true; pq.push(p); st.onPath.push(p); got.push(p); }
        st.q = [...pq];
        rec.push(71, `${u}번으로 최단으로 들어오는 ${prev[u].length ? `도시 ${J(prev[u].join(', '), '을/를')} 따라갑니다.` : '도시가 없습니다.'}${got.length ? ` 새로 ${got.join(', ')}번을 표시합니다.` : ''}`, st, vars());
      }
      st.cur = -1;
      rec.push(75, `최단 경로에 오를 수 있는 도시는 ${[...st.onPath].sort((a, b) => a - b).join(' ')}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, pos = POS.slice(1);
      const isE = (arr, a, b) => arr.some(([x, y]) => x === a && y === b);
      return graphSvg(pos, ED.map(([a, b]) => ({ u: a - 1, v: b - 1, dir: true, cls: s.phase === 'back' ? (isE(s.backE, a, b) ? 'tree' : 'gone') : (isE(s.prevE, a, b) ? 'try' : '') })), i => {
        const v = i + 1;
        return { label: v, cls: [s.phase === 'back' ? (s.onPath.includes(v) ? 'done' : '') : (s.q.includes(v) ? 'front' : ''), v === s.cur ? 'curn' : ''].join(' '), badge: s.move[v] === Infinity ? null : s.move[v] };
      });
    },
  };
}
