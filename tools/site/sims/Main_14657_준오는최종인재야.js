// ───────── 14657 준오는 최종인재야!! ─────────
{
  const N = 8, T = 5;
  const EDGES = [[1, 2, 3], [2, 3, 2], [2, 4, 5], [4, 5, 1], [4, 6, 4], [1, 7, 2], [7, 8, 6]];
  const POS = [[200, 40], [290, 120], [200, 200], [380, 200], [330, 275], [440, 275], [110, 120], [60, 200]];

  SIMS['Main_14657_준오는최종인재야'] = {
    summary: `문제 N개가 트리 모양 링크로 이어져 있습니다. 원하는 문제에서 시작해(첫 문제는 0초) 링크를 따라 이미 푼 문제로 돌아가지 않고 계속 풉니다. 링크마다 다음 문제를 푸는 시간이 있고 하루에 T시간씩 풀 때, 가장 많은 문제를 푸는 경로 중 시간이 가장 짧은 것을 며칠에 끝내는지 구합니다.`,
    idea: `트리에서 가장 많은 문제를 지나는 경로는 지름입니다. 아무 점(1번)에서 DFS로 "간선 수가 가장 많고, 같으면 시간이 가장 짧은" 끝점을 찾고, 그 끝점에서 같은 기준으로 다시 DFS하면 지름의 반대쪽 끝과 그 시간이 나옵니다. 날짜는 시간 / T를 올림한 값입니다.`,
    input: `${N} ${T}\n${EDGES.map(e => e.join(' ')).join('\n')}`,
    output: '4',
    inputNote: `문제 8개, 하루 5시간입니다. 8→7→1→2→4→5와 8→7→1→2→4→6은 둘 다 문제 6개를 풀지만 시간이 17과 20이라 앞의 경로를 고릅니다.`,
    ranges: [[43, 72]],
    legend: [['root', 'DFS 시작점'], ['curn', '지금 방문한 문제'], ['done', '방문한 문제'], ['tree', '지금까지 가장 좋은 경로']],
    gen() {
      const adj = Array.from({ length: N }, () => []);
      EDGES.forEach(([a, b, c]) => { adj[a - 1].push([b - 1, c]); adj[b - 1].push([a - 1, c]); });
      const rec = recorder();
      let maxCount = 0, minTime = 0, index = 0, vis;
      const st = {};
      const snap = (o) => Object.assign(st, o);
      const vars = () => [['maxCount', maxCount], ['minTime', minTime], ['index', `${index + 1}번`]];
      const par = Array(N).fill(-1);
      let bestPath = [];
      const pathTo = (v) => { const p = [v]; while (par[v] >= 0) { v = par[v]; p.push(v); } return p; };
      const dfs = (cur, depth, time, root, round) => {
        vis[cur] = true;
        const change = depth > maxCount || (depth === maxCount && minTime > time);
        if (change) { index = cur; maxCount = depth; minTime = time; bestPath = pathTo(cur); }
        snap({ root, cur, vis: vis.slice(), best: bestPath.slice(), round });
        const msg = depth === 0
          ? `${cur + 1}번 문제에서 출발합니다(링크 0개, 시간 0).${change ? ` minTime에 앞 DFS 값이 남아 있어 0이 더 작으므로, 일단 시작점이 index가 됩니다.` : ''}`
          : `${cur + 1}번 문제: 시작점에서 링크 ${depth}개, 시간 ${time}.${change ? ` 지금까지 가장 좋은 끝점이므로 index = ${cur + 1}번으로 바꿉니다.` : depth === maxCount ? ` 링크 수는 같지만 시간이 ${minTime}보다 길어 그대로입니다.` : ` 더 적은 링크라 그대로입니다.`}`;
        rec.push(change ? 60 : 58, msg, st, vars());
        for (const [nx, c] of adj[cur]) { if (vis[nx]) continue; par[nx] = cur; dfs(nx, depth + 1, time + c, root, round); }
      };
      vis = Array(N).fill(false);
      snap({ root: 0, cur: -1, vis: vis.slice(), best: [], round: 1 });
      rec.push(45, `1번 문제에서 DFS를 시작해 가장 멀리(링크가 가장 많이, 같으면 시간이 짧게) 있는 문제를 찾습니다.`, st, vars());
      dfs(0, 0, 0, 0, 1);
      const first = index;
      maxCount = 0; vis = Array(N).fill(false); par.fill(-1); bestPath = [];
      snap({ root: first, cur: -1, vis: vis.slice(), best: [], round: 2 });
      rec.push(48, `첫 DFS의 끝점 ${first + 1}번이 지름의 한쪽 끝입니다. maxCount만 0으로 되돌리고 ${first + 1}번에서 다시 DFS합니다.`, st, vars());
      dfs(first, 0, 0, first, 2);
      const day = Math.ceil(minTime / T);
      snap({ cur: -1 });
      rec.push(53, `지름은 ${first + 1}번 ↔ ${index + 1}번(문제 ${maxCount + 1}개)이고 시간은 ${minTime}입니다. 하루 ${T}시간씩이면 ⌈${minTime} / ${T}⌉ = ${day}일이 걸리고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const onBest = (a, b) => { const i = s.best.indexOf(a), j = s.best.indexOf(b); return i >= 0 && j >= 0 && Math.abs(i - j) === 1; };
      const edges = EDGES.map(([a, b, c]) => ({ u: a - 1, v: b - 1, w: c, cls: onBest(a - 1, b - 1) ? 'tree' : '' }));
      return graphSvg(POS, edges, i => ({ label: i + 1, cls: i === s.cur ? 'done curn' : i === s.root ? 'root' : s.vis[i] ? 'done' : '' }), 310);
    },
  };
}
