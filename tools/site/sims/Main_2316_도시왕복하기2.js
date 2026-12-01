// ───────── 2316 도시 왕복하기 2 ─────────
{
  const N = 6, ROADS = [[1, 3], [1, 4], [1, 5], [3, 6], [4, 6], [6, 2], [5, 2], [3, 2]];
  const POS = [[50, 150], [450, 150], [200, 50], [200, 150], [200, 260], [330, 100]];

  SIMS['Main_2316_도시왕복하기2'] = {
    summary: `양방향 길로 이어진 도시들에서 1번과 2번 도시를 여러 번 왕복할 때, 1·2번을 뺀 다른 도시는 한 번만 들를 수 있습니다. 1번에서 2번으로 가는 경로를 최대 몇 개 만들 수 있는지 구합니다.`,
    idea: `도시마다 들르는 횟수를 1로 제한하려고 도시를 "들어가는 점"과 "나가는 점"으로 쪼개고, 그 사이에 용량 1인 간선을 둡니다. 길은 나가는 점 → 들어가는 점으로 잇습니다. 이 그래프에서 1번의 나가는 점부터 2번의 들어가는 점까지 BFS로 증가 경로를 찾을 때마다 용량을 1씩 줄이고(역방향은 늘리고) 개수를 셉니다.`,
    input: `${N} ${ROADS.length}\n${ROADS.map(r => r.join(' ')).join('\n')}`,
    output: '3',
    inputNote: `1번에서 2번으로 1-3-2, 1-5-2, 1-4-6-2처럼 겹치는 도시 없이 세 길을 낼 수 있습니다.`,
    ranges: [[32, 68]],
    legend: [['try', '이번에 찾은 경로'], ['tree', '이미 쓴 경로'], ['path', '이미 들른 도시']],
    gen() {
      const M = 2 * N + 1, road = Array.from({ length: M }, () => Array(M).fill(0));
      for (let i = 1; i <= N; i++) road[i + N][i] = 1;
      ROADS.forEach(([a, b]) => { road[a][b + N] = 1; road[b][a + N] = 1; });
      const st = { paths: [], cur: null, usedCity: [] };
      const rec = recorder();
      let result = 0;
      const vars = () => [['찾은 경로 수', result]];
      rec.push(33, `도시를 들어가는 점과 나가는 점으로 쪼개 용량 1을 두고, 1번에서 2번까지 증가 경로를 찾습니다.`, st, vars());
      for (;;) {
        const par = Array(M).fill(-1); par[1] = 0; const q = [1];
        while (q.length) { const c = q.shift(), off = c <= N ? N : 0; for (let i = 1 + off; i <= N + off; i++) if (road[c][i] > 0 && par[i] === -1) { par[i] = c; q.push(i); } if (par[2 + N] !== -1) break; }
        if (par[2 + N] === -1) break;
        const nodes = []; for (let i = 2 + N; i !== 1; i = par[i]) { road[par[i]][i]--; road[i][par[i]]++; nodes.push(i); }
        nodes.push(1);
        const cities = []; nodes.reverse().forEach(v => { const c = v > N ? v - N : v; if (cities[cities.length - 1] !== c) cities.push(c); });
        result++;
        st.cur = cities; st.paths.push(cities);
        st.usedCity = [...new Set(st.paths.flatMap(p => p.slice(1, -1)))];
        rec.push(43, `${result}번째 경로 ${cities.join(' → ')}를 찾아 용량을 하나씩 씁니다. 지나간 도시 ${cities.slice(1, -1).join(', ')}번은 이제 다시 들를 수 없습니다.`, st, vars());
      }
      st.cur = null;
      rec.push(36, `더 이상 증가 경로가 없습니다. 최대 ${result}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, onPath = (p, a, b) => p && p.some((c, k) => k && ((p[k - 1] === a && c === b) || (p[k - 1] === b && c === a)));
      return graphSvg(POS, ROADS.map(([a, b]) => ({ u: a - 1, v: b - 1, cls: onPath(s.cur, a, b) ? 'try' : s.paths.some(p => onPath(p, a, b)) ? 'tree' : '' })),
        i => ({ label: `${i + 1}`, cls: i < 2 ? 'root' : s.usedCity.includes(i + 1) ? 'goal' : 'done' }), 300);
    },
  };
}
