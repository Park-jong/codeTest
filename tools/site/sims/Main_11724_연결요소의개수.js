// ───────── 11724 연결 요소의 개수 ─────────
{
  const N = 7, ED = [[1, 2], [2, 5], [5, 1], [3, 4], [4, 6]];
  const POS = [[80, 70], [200, 60], [320, 160], [420, 70], [140, 190], [440, 230], [250, 240]];

  SIMS['Main_11724_연결요소의개수'] = {
    summary: `정점 N개, 간선 M개인 방향 없는 그래프가 주어질 때, 연결 요소(서로 간선을 따라 오갈 수 있는 정점들의 무리)의 개수를 구합니다.`,
    idea: `간선마다 두 정점을 유니온 파인드로 같은 집합에 합칩니다. 다 합친 뒤 정점마다 대표(findSet)를 구해, 서로 다른 대표가 몇 개인지 세면 그것이 연결 요소의 개수입니다. 대표를 처음 볼 때만 visited에 표시하고 개수를 늘립니다.`,
    input: `${N} ${ED.length}\n${ED.map(e => e.join(' ')).join('\n')}`,
    output: '3',
    inputNote: `정점 7개, 간선 5개입니다. {1, 2, 5}, {3, 4, 6}이 이어져 있고 7번은 간선이 없어 혼자 하나의 연결 요소입니다.`,
    ranges: [[13, 58]],
    legend: [['tree', '읽은 간선'], ['curn', '지금 보는 정점'], ['done', '대표를 처음 세어 연결 요소로 센 정점']],
    gen() {
      const set = Array.from({ length: N }, (_, i) => i);
      const find = a => set[a] === a ? a : (set[a] = find(set[a]));
      const root = a => { while (set[a] !== a) a = set[a]; return a; };
      const rec = recorder();
      const st = { shown: 0, hl: [], badge: [], counted: [] };
      let count = 0;
      const vars = () => [['count', count]];
      const snap = (line, msg, hl = []) => { Object.assign(st, { hl, badge: Array.from({ length: N }, (_, i) => root(i) + 1) }); rec.push(line, msg, st, vars()); };
      snap(15, `정점 ${N}개가 각자 자기 집합으로 시작합니다. 배지는 대표 정점 번호입니다.`);
      ED.forEach(([a, b], k) => {
        const ra = find(a - 1), rb = find(b - 1); st.shown = k + 1;
        if (ra !== rb) set[rb] = ra;
        snap(21, `간선 ${a}-${b}: ${ra === rb ? '이미 같은 집합이라 그대로 둡니다.' : `${b}번 쪽 대표 ${rb + 1}번을 ${a}번 쪽 대표 ${ra + 1}번 아래로 합칩니다.`}`, [a - 1, b - 1]);
      });
      const vis = Array(N).fill(false);
      for (let i = 0; i < N; i++) {
        const r = find(i);
        if (!vis[r]) { vis[r] = true; count++; st.counted.push(i); snap(55, `${i + 1}번의 대표 ${r + 1}번은 처음 보는 대표라 연결 요소를 하나 셉니다(${count}개).`, [i]); }
        else snap(53, `${i + 1}번의 대표 ${r + 1}번은 이미 셌습니다.`, [i]);
      }
      snap(24, `서로 다른 대표가 ${count}개이므로 연결 요소는 ${count}개이고, 실제 실행 결과와 같습니다.`);
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, ED.slice(0, s.shown).map(([a, b]) => ({ u: a - 1, v: b - 1, cls: 'tree' })), i => ({ label: i + 1, cls: [s.counted.includes(i) ? 'done' : '', s.hl.includes(i) ? 'curn' : ''].join(' '), badge: s.badge[i] }), 310);
    },
  };
}
