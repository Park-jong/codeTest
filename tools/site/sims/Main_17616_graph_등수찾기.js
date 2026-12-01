// ───────── 17616 등수 찾기 ─────────
{
  const N = 6, X = 3, REL = [[1, 3], [2, 3], [3, 4], [4, 6], [5, 6], [1, 5]];
  const POS = [[110, 50], [250, 50], [180, 150], [180, 250], [390, 150], [320, 250]];

  SIMS['Main_17616_graph_등수찾기'] = {
    summary: `학생 N명이 시험을 봤고 동점은 없습니다. "A가 B보다 잘했다"는 정보 M개가 주어질 때, 학생 X가 받을 수 있는 가장 높은 등수와 가장 낮은 등수를 구합니다.`,
    idea: `잘한 사람 → 못한 사람으로 간선을 잇습니다. X에서 아래로(못한 쪽) BFS로 닿는 학생은 확실히 X보다 못했고, 위로(잘한 쪽) 거꾸로 BFS로 닿는 학생은 확실히 X보다 잘했습니다. 나머지는 어느 쪽이든 될 수 있으므로 가장 높은 등수 = 위쪽 수 + 1, 가장 낮은 등수 = N - 아래쪽 수입니다.`,
    input: `${N} ${REL.length} ${X}\n${REL.map(r => r.join(' ')).join('\n')}`,
    output: '3 4',
    inputNote: `학생 6명 중 3번의 등수를 구합니다. 화살표는 "잘한 학생 → 못한 학생"입니다. 5번은 3번과 비교할 길이 없어 위도 아래도 될 수 있습니다.`,
    ranges: [[29, 63]],
    legend: [['root', '학생 X'], ['done', 'X보다 확실히 못한 학생'], ['cmp', 'X보다 확실히 잘한 학생'], ['curn', '지금 큐에서 꺼낸 학생']],
    gen() {
      const lower = Array.from({ length: N }, () => []), higher = Array.from({ length: N }, () => []);
      REL.forEach(([a, b]) => { lower[a - 1].push(b - 1); higher[b - 1].push(a - 1); });
      const rec = recorder();
      const st = { low: [], high: [], cur: -1 };
      const res = { low: 0, high: 0 };
      const vars = () => [['아래쪽 수', res.low], ['위쪽 수', res.high]];
      const bfs = (adj, key, line, word) => {
        const vis = Array(N).fill(false), q = [X - 1]; let cnt = 0;
        while (q.length) {
          const c = q.shift();
          if (vis[c]) continue;
          vis[c] = true; cnt++;
          const nx = adj[c].filter(s => !vis[s]); q.push(...nx);
          if (c !== X - 1) st[key].push(c);
          res[key] = cnt - 1; st.cur = c;
          rec.push(c === X - 1 ? (key === 'low' ? 29 : 30) : line, `${c + 1}번을 꺼냅니다${c === X - 1 ? `(시작: 확실히 ${word} 학생 찾기)` : `. ${X}번보다 확실히 ${word} 학생입니다`}. ${nx.length ? `${c + 1}번보다 ${word} ${nx.map(s => s + 1).join(', ')}번을 큐에 넣습니다.` : `${c + 1}번보다 ${word} 학생은 없습니다.`}`, st, vars());
        }
      };
      bfs(lower, 'low', 56, '못한');
      bfs(higher, 'high', 56, '잘한');
      st.cur = -1;
      rec.push(33, `위쪽 ${res.high}명은 반드시 앞에 있으니 가장 높은 등수는 ${res.high + 1}, 아래쪽 ${res.low}명은 반드시 뒤에 있으니 가장 낮은 등수는 ${N} - ${res.low} = ${N - res.low}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const edges = REL.map(([a, b]) => ({ u: a - 1, v: b - 1, dir: true }));
      return graphSvg(POS, edges, i => ({ label: i + 1, cls: [i === X - 1 ? 'root' : s.low.includes(i) ? 'done' : s.high.includes(i) ? 'cmp' : '', i === s.cur ? 'curn' : ''].join(' ') }), 300);
    },
  };
}
