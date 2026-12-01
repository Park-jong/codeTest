// ───────── 3584 가장 가까운 공통 조상 ─────────
{
  const N = 9, EDGES = [[1, 2], [1, 3], [2, 4], [2, 5], [4, 7], [5, 8], [3, 6], [3, 9]], A = 7, B = 8;
  const POS = [[250, 40], [150, 115], [370, 115], [90, 190], [210, 190], [320, 190], [90, 265], [210, 265], [420, 190]];

  SIMS['Main_3584_tree_가장가까운공통조상'] = {
    summary: `루트가 있는 트리에서 두 노드의 공통 조상 중 가장 깊은 것(자기 자신도 조상에 포함)을 가장 가까운 공통 조상이라 합니다. 간선이 "부모 자식" 꼴로 주어질 때, 테스트 케이스마다 주어진 두 노드의 가장 가까운 공통 조상을 구합니다.`,
    idea: `노드마다 부모만 기억해 두고, 두 노드에서 각각 부모를 따라 루트까지 올라가며 경로를 덱에 담습니다. 두 경로의 끝은 모두 루트이므로 뒤(루트 쪽)에서부터 하나씩 꺼내 비교하면, 같은 동안은 공통 조상이고 처음 달라지기 직전 노드가 가장 가까운 공통 조상입니다.`,
    input: `1\n${N}\n${EDGES.map(e => e.join(' ')).join('\n')}\n${A} ${B}`,
    output: '2',
    inputNote: `노드 9개, 루트는 1번입니다. ${A}번과 ${B}번의 가장 가까운 공통 조상을 찾습니다.`,
    ranges: [[39, 60]],
    legend: [['root', '시작 노드 a, b'], ['done', '경로에 담긴 조상'], ['cmp', '두 경로가 함께 지나는 공통 조상'], ['curn', '지금 비교하는 노드']],
    gen() {
      const par = Array(N + 1).fill(0); EDGES.forEach(([p, c]) => { par[c] = p; });
      const path = v => { const r = [v]; while (par[v]) { v = par[v]; r.push(v); } return r; };
      const pa = path(A), pb = path(B);
      const rec = recorder();
      const st = { pa: [], pb: [], common: [], cur: [] };
      let ans = 0;
      const vars = () => [['stackA', (st.ra || st.pa).join(' ') || '비어 있음'], ['stackB', (st.rb || st.pb).join(' ') || '비어 있음'], ['commonParent', ans]];
      st.pa = pa.slice(); rec.push(42, `${A}번에서 부모를 따라 루트까지 올라가며 덱 A에 담습니다: ${pa.join(' → ')}.`, st, vars());
      st.pb = pb.slice(); rec.push(43, `${B}번에서도 같은 방법으로 덱 B에 담습니다: ${pb.join(' → ')}.`, st, vars());
      const qa = pa.slice(), qb = pb.slice();
      while (qa.length && qb.length) {
        const x = qa.pop(), y = qb.pop();
        Object.assign(st, { cur: [x, y], ra: qa.slice(), rb: qb.slice() });
        if (x !== y) { rec.push(48, `뒤에서 꺼낸 ${x}번과 ${y}번이 다릅니다. 여기서 두 경로가 갈라지므로 멈춥니다.`, st, vars()); break; }
        ans = x; st.common.push(x);
        rec.push(49, `뒤에서 꺼낸 두 노드가 모두 ${x}번으로 같아 공통 조상입니다. commonParent = ${x}.`, st, vars());
      }
      st.cur = [];
      rec.push(51, `가장 가까운 공통 조상은 ${ans}번이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, EDGES.map(([p, c]) => ({ u: p - 1, v: c - 1, dir: true, cls: (s.pa.includes(c) && s.pa.includes(p)) || (s.pb.includes(c) && s.pb.includes(p)) ? 'tree' : '' })),
        i => { const v = i + 1; return { label: v, cls: [v === A || v === B ? 'root' : s.common.includes(v) ? 'cmp' : s.pa.includes(v) || s.pb.includes(v) ? 'done' : '', s.cur.includes(v) ? 'curn' : ''].join(' ') }; }, 300);
    },
  };
}
