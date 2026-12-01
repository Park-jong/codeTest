// ───────── 17412 도시 왕복하기 1 ─────────
{
  const N = 5, ROADS = [[1, 3], [1, 4], [1, 5], [3, 2], [4, 2], [5, 3], [4, 5]];
  const POS = [[60, 150], [440, 150], [250, 50], [250, 250], [250, 150]];

  SIMS['Main_17412_도시왕복하기'] = {
    summary: `일방통행 길로 이어진 도시들에서, 1번에서 2번으로 가는 경로를 같은 길을 두 번 이상 쓰지 않으면서 최대 몇 개 만들 수 있는지 구합니다.`,
    idea: `길마다 용량 1인 최대 유량 문제입니다. BFS로 1번에서 2번까지 남은 용량이 있는 경로(증가 경로)를 찾고, 경로 위 간선의 용량은 줄이고 역방향은 늘립니다. 역방향 간선 덕분에 앞에서 잘못 고른 길을 나중에 되돌릴 수 있고, 증가 경로가 없을 때까지의 개수가 답입니다.`,
    input: `${N} ${ROADS.length}\n${ROADS.map(r => r.join(' ')).join('\n')}`,
    output: '2',
    inputNote: `2번으로 들어오는 길은 3→2, 4→2 두 개뿐이라 경로도 최대 2개입니다. 1→5→3 길은 3→2를 이미 써서 더 쓸 수 없습니다.`,
    ranges: [[28, 66]],
    legend: [['try', '이번에 찾은 경로'], ['tree', '이미 쓴 길']],
    gen() {
      const road = Array.from({ length: N + 1 }, () => Array(N + 1).fill(0));
      ROADS.forEach(([a, b]) => { road[a][b]++; });
      const st = { cur: null, used: [] };
      const rec = recorder();
      let result = 0;
      const vars = () => [['result', result]];
      rec.push(30, `남은 용량이 있는 길만 따라 1번에서 2번까지 BFS로 경로를 찾습니다.`, st, vars());
      for (;;) {
        const par = Array(N + 1).fill(-1); par[1] = 0; const q = [1];
        while (q.length) { const c = q.shift(); for (let i = 1; i <= N; i++) if (road[c][i] > 0 && par[i] === -1) { par[i] = c; q.push(i); } if (par[2] !== -1) break; }
        if (par[2] === -1) break;
        const path = []; for (let i = 2; i !== 1; i = par[i]) { road[par[i]][i]--; road[i][par[i]]++; path.push(i); }
        path.push(1); path.reverse(); result++;
        st.cur = path; path.slice(1).forEach((c, k) => st.used.push([path[k], c]));
        rec.push(43, `${result}번째 경로 ${path.join(' → ')}를 찾아 길마다 용량을 1씩 씁니다.`, st, vars());
      }
      st.cur = null;
      rec.push(33, `더 이상 1번에서 2번으로 갈 수 있는 경로가 없습니다. 최대 ${result}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, onCur = (a, b) => s.cur && s.cur.some((c, k) => k && s.cur[k - 1] === a && c === b);
      return graphSvg(POS, ROADS.map(([a, b]) => ({ u: a - 1, v: b - 1, dir: true, cls: onCur(a, b) ? 'try' : s.used.some(([x, y]) => x === a && y === b) ? 'tree' : '' })),
        i => ({ label: `${i + 1}`, cls: i < 2 ? 'root' : 'done' }), 300);
    },
  };
}
