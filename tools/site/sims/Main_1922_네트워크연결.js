// ───────── 1922 네트워크 연결 ─────────
{
  const N = 5, LINES = [[1, 2, 4], [1, 3, 2], [2, 3, 5], [2, 4, 7], [3, 4, 3], [3, 5, 8], [4, 5, 6], [2, 5, 9]];
  const POS = [[70, 150], [210, 50], [210, 250], [370, 250], [430, 80]];

  SIMS['Main_1922_네트워크연결'] = {
    summary: `컴퓨터 N대와 두 컴퓨터를 잇는 데 드는 비용이 적힌 선 M개가 주어질 때, 모든 컴퓨터를 연결하는 최소 비용을 구합니다.`,
    idea: `최소 신장 트리 문제입니다. 선을 비용이 싼 순서로 우선순위 큐에서 꺼내, 두 끝이 아직 다른 묶음이면(유니온 파인드) 연결하고 비용을 더합니다. 이미 같은 묶음이면 사이클이 생기므로 버립니다.`,
    input: `${N}\n${LINES.length}\n${LINES.map(l => l.join(' ')).join('\n')}`,
    output: '15',
    inputNote: `컴퓨터 5대, 선 8개. 싼 선부터 2, 3, 4, 6을 고르면 모두 이어지고, 나머지는 이미 이어진 컴퓨터끼리라 필요 없습니다.`,
    ranges: [[26, 62]],
    legend: [['try', '지금 꺼낸 선'], ['tree', '고른 선'], ['skip', '버린 선 (사이클)']],
    gen() {
      const set = Array.from({ length: N + 1 }, (_, i) => i), find = a => set[a] === a ? a : (set[a] = find(set[a]));
      const order = LINES.map((l, k) => ({ a: l[0], b: l[1], c: l[2], k })).sort((x, y) => x.c - y.c);
      const st = { cur: -1, used: [], skip: [], set: set.slice() };
      const rec = recorder();
      let result = 0, count = 1;
      const vars = () => [['result', result], ['연결된 컴퓨터 수', count]];
      rec.push(30, `선 ${LINES.length}개를 비용 순서로 꺼낼 수 있게 우선순위 큐에 넣습니다.`, st, vars());
      order.forEach(l => {
        st.cur = l.k;
        const ra = find(l.a), rb = find(l.b);
        if (ra === rb) { st.skip.push(l.k); rec.push(59, `${l.a}–${l.b} (${l.c}): 이미 같은 묶음이라 이으면 사이클이 생깁니다. 버립니다.`, st, vars()); return; }
        set[rb] = ra; result += l.c; count++; st.used.push(l.k); st.set = set.slice();
        rec.push(37, `${l.a}–${l.b} (${l.c}): 서로 다른 묶음이라 잇습니다. 비용 합 ${result}, 연결된 컴퓨터 ${count}대.`, st, vars());
      });
      st.cur = -1;
      rec.push(41, `최소 비용 ${result}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, find = a => { let x = a; while (s.set[x] !== x) x = s.set[x]; return x; };
      return graphSvg(POS, LINES.map(([a, b, c], k) => ({ u: a - 1, v: b - 1, w: c, cls: k === s.cur ? 'try' : s.used.includes(k) ? 'tree' : s.skip.includes(k) ? 'skip' : '' })),
        i => ({ label: `${i + 1}`, cls: find(i + 1) === i + 1 ? 'done' : 'front' }), 300);
    },
  };
}
