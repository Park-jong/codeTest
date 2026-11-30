// ───────── 등산코스 정하기 ─────────
{
  const N = 7, PATHS = [[1, 2, 4], [1, 3, 2], [2, 3, 3], [2, 4, 5], [3, 4, 6], [2, 5, 7], [4, 5, 6], [4, 6, 2], [3, 6, 4], [5, 6, 5], [5, 7, 6], [6, 7, 3]];
  const GATES = [1], SUMMITS = [7, 5];

  SIMS['Solution_등산코스정하기'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/118669',
    summary: `출입구에서 출발해 산봉우리 한 곳만 들렀다가 같은 출입구로 돌아오는 등산코스 중, 쉬지 않고 걷는 가장 긴 구간(intensity)이 가장 작은 코스의 산봉우리 번호와 intensity를 구합니다.`,
    idea: `돌아오는 길은 올라간 길을 되짚으면 되므로 편도만 보면 됩니다. 다익스트라를 거리의 합 대신 "지나온 등산로 중 최댓값"으로 바꿔, 모든 출입구를 한꺼번에 시작점으로 넣고 돌립니다. 산봉우리에 닿으면 거기서 더 나아가지 않고, 끝나면 산봉우리 중 값이 가장 작은 곳(같으면 번호가 작은 곳)을 고릅니다.`,
    call: `new Solution_등산코스정하기().solution(${N}, new int[][]{${PATHS.map(p => `{${p.join(', ')}}`).join(', ')}}, new int[]{${GATES.join(', ')}}, new int[]{${SUMMITS.join(', ')}})`,
    input: `n = ${N}\npaths = [${PATHS.map(p => `[${p.join(', ')}]`).join(', ')}]\ngates = [${GATES.join(', ')}]\nsummits = [${SUMMITS.join(', ')}]`,
    output: '[7, 4]',
    inputNote: `출입구는 1번, 산봉우리는 5번과 7번입니다. 1 → 3 → 6 → 7로 가면 가장 긴 구간이 4시간이라 5번보다 7번이 낫습니다.`,
    ranges: [[19, 58]],
    legend: [['curn', '지금 꺼낸 지점'], ['done', '처리한 지점'], ['front', '큐에 있는 지점 (위 숫자 = 지금까지의 intensity)'], ['path', '산봉우리']],
    gen() {
      const adj = Array.from({ length: N }, () => []);
      PATHS.forEach(([a, b, w], k) => { adj[a - 1].push([b - 1, w, k]); adj[b - 1].push([a - 1, w, k]); });
      const cost = Array(N).fill(Infinity), goal = new Set(SUMMITS.map(s => s - 1)), pq = [], from = Array(N).fill(-1);
      const st = { cost, cur: -1, done: [], tryE: [], from, best: null };
      const rec = recorder();
      const fmt = v => v === Infinity ? '∞' : v;
      const vars = () => [['pq', pq.length ? [...pq].sort((a, b) => a[1] - b[1] || a[0] - b[0]).map(([g, i]) => `${g + 1}(${i})`).join(' ') : '비어 있음'], ['cost', cost.map(fmt).join(' ')]];
      GATES.forEach(g => { pq.push([g - 1, 0]); cost[g - 1] = 0; });
      rec.push(30, `출입구 ${GATES.join(', ')}번을 intensity 0으로 큐에 넣습니다. 산봉우리 ${SUMMITS.join(', ')}번에 닿으면 더 나아가지 않습니다.`, st, vars());
      while (pq.length) {
        pq.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
        const [u, iu] = pq.shift(); st.cur = u; st.tryE = [];
        if (goal.has(u) || iu > cost[u]) {
          rec.push(37, goal.has(u) ? `${u + 1}번은 산봉우리라 여기서 멈춥니다. 이 봉우리의 intensity는 ${cost[u]}입니다.` : `${u + 1}번(${iu})은 이미 더 작은 값 ${J(cost[u], '으로/로')} 처리해서 건너뜁니다.`, st, vars());
          continue;
        }
        const ups = [];
        for (const [v, w, k] of adj[u]) {
          const ni = Math.max(w, iu);
          if (ni >= cost[v]) continue;
          cost[v] = ni; from[v] = u; pq.push([v, ni]); ups.push(`${v + 1}번 ${fmt(ni)}`); st.tryE.push(k);
        }
        rec.push(41, `${u + 1}번(${iu})을 꺼냅니다. ${ups.length ? `이어진 지점의 값을 max(등산로, ${iu}) 기준으로 줄입니다: ${ups.join(', ')}.` : '더 줄일 수 있는 지점이 없습니다.'}`, st, vars());
        st.done.push(u);
      }
      st.cur = -1; st.tryE = [];
      const sorted = [...SUMMITS].sort((a, b) => a - b);
      let g = 0, m = Infinity;
      for (const s of sorted) if (m > cost[s - 1]) { g = s; m = cost[s - 1]; }
      const path = []; for (let v = g - 1; v >= 0; v = from[v]) path.unshift(v);
      st.best = path;
      rec.push(55, `산봉우리를 번호순으로 보면 ${J(sorted.map(s => `${s}번 ${cost[s - 1]}`).join(', '), '이라/라')} ${g}번이 가장 작습니다. 경로 ${path.map(v => v + 1).join(' → ')}, 반환값 [${g}, ${m}]이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, inPq = i => s.cost[i] !== Infinity && !s.done.includes(i) && i !== s.cur;
      const onBest = k => { if (!s.best) return false; const [a, b] = PATHS[k]; const ia = s.best.indexOf(a - 1), ib = s.best.indexOf(b - 1); return ia >= 0 && ib >= 0 && Math.abs(ia - ib) === 1; };
      return graphSvg(GPOS, PATHS.map(([a, b, w], k) => ({ u: a - 1, v: b - 1, w, cls: onBest(k) ? 'try' : s.tryE.includes(k) ? 'try' : '' })), i => ({
        label: `${i + 1}`,
        cls: i === s.cur ? 'cmp' : SUMMITS.includes(i + 1) ? 'goal' : s.done.includes(i) ? 'done' : inPq(i) ? 'front' : '',
        badge: s.cost[i] === Infinity ? null : `${s.cost[i]}`,
      }), 300);
    },
  };
}
