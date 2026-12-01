// ───────── 2132 나무 위의 벌레 ─────────
{
  const FR = [2, 0, 5, 1, 3, 0, 4], N = FR.length;
  const EDGES = [[1, 2], [2, 3], [2, 4], [4, 5], [4, 6], [6, 7]];
  const POS = [[70, 60], [180, 130], [70, 220], [300, 130], [300, 240], [410, 130], [460, 230]];

  SIMS['Main_2132_나무위의벌레'] = {
    summary: `루트가 없는 트리의 정점마다 열매가 몇 개씩 달려 있습니다. 벌레는 한 정점에서 출발해 열매를 먹고, 지난 가지는 다시 지나지 않으면서 더 갈 곳이 없을 때까지 이동합니다. 먹을 수 있는 열매의 최댓값과 그때의 출발 정점(여럿이면 가장 작은 번호)을 구합니다.`,
    idea: `출발 정점마다 DFS로 "이 정점에서 시작해 갈 수 있는 경로의 최대 열매 수"를 구합니다. 같은 정점이라도 어느 이웃에서 들어왔는지(prev)에 따라 갈 수 있는 방향이 달라지므로, 정점마다 prev별 결과를 HashMap에 저장해 두고 다시 오면 꺼내 씁니다. 그러면 간선마다 방향별로 한 번씩만 계산하게 됩니다.`,
    input: `${N}\n${FR.join(' ')}\n${EDGES.map(e => e.join(' ')).join('\n')}`,
    output: '10 3',
    inputNote: `정점 7개짜리 트리입니다. 3번(5개)에서 7번(4개)까지 가는 경로와 그 반대 방향이 똑같이 가장 많이 먹는데, 번호가 작은 3번을 출력합니다.`,
    ranges: [[34, 68]],
    legend: [['tree', '그 출발점에서 가장 많이 먹는 경로'], ['root', '출발 정점'], ['done', '지금까지 가장 좋은 출발점']],
    gen() {
      const adj = Array.from({ length: N + 1 }, () => []);
      EDGES.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
      const memo = Array.from({ length: N + 1 }, () => new Map());
      const vis = Array(N + 1).fill(false);
      let hits = 0, calc = 0;
      const go = (v, prev) => {
        if (memo[v].has(prev)) { hits++; return memo[v].get(prev); }
        calc++;
        let c = FR[v - 1];
        for (const nx of adj[v]) if (!vis[nx]) { vis[v] = true; c = Math.max(go(nx, v) + FR[v - 1], c); vis[v] = false; }
        memo[v].set(prev, c);
        return c;
      };
      const pathFrom = (v, prev) => { const p = [v]; let cur = v, pr = prev; while (true) { let best = -1, bv = -1; for (const nx of adj[cur]) if (nx !== pr) { const val = memo[nx].get(cur); if (val > bv) { bv = val; best = nx; } } if (best < 0 || bv + FR[cur - 1] !== memo[cur].get(pr)) break; p.push(best); pr = cur; cur = best; } return p; };
      const rec = recorder();
      let bestC = -1, bestI = 0;
      const st = { start: -1, path: [], best: -1 };
      const vars = () => [['result', bestC < 0 ? '-' : `${bestC}개, ${bestI}번`], ['저장값 재사용', hits]];
      rec.push(36, `정점 위아래 배지의 숫자가 그 정점의 열매 수입니다. 1번부터 차례로 출발점으로 삼아 봅니다.`, st, vars());
      for (let i = 1; i <= N; i++) {
        const h0 = hits, c0 = calc;
        vis[i] = true;
        const c = go(i, 0);
        vis[i] = false;
        const improved = c > bestC;
        if (improved) { bestC = c; bestI = i; }
        Object.assign(st, { start: i, path: pathFrom(i, 0), best: bestI });
        rec.push(improved ? 48 : 40, `${i}번에서 출발하면 ${st.path.join(' → ')} 경로로 ${c}개를 먹습니다(새로 계산 ${calc - c0}번, 저장값 재사용 ${hits - h0}번).${improved ? ` 지금까지 가장 많아 결과를 ${i}번으로 바꿉니다.` : c === bestC ? ` ${bestC}개와 같지만 번호가 더 크므로 그대로 둡니다.` : ''}`, st, vars());
      }
      Object.assign(st, { start: -1, path: [] });
      rec.push(43, `가장 많이 먹는 열매 수는 ${bestC}개이고 출발 정점은 ${bestI}번입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const onPath = (a, b) => { const i = s.path.indexOf(a), j = s.path.indexOf(b); return i >= 0 && j >= 0 && Math.abs(i - j) === 1; };
      const edges = EDGES.map(([a, b]) => ({ u: a - 1, v: b - 1, cls: onPath(a, b) ? 'tree' : '' }));
      return graphSvg(POS, edges, i => ({ label: i + 1, cls: i + 1 === s.start ? 'root' : i + 1 === s.best ? 'done' : '', badge: `🍎${FR[i]}` }), 290);
    },
  };
}
