// ───────── 32207 꿀잼 루비 문제 ─────────
{
  const G = [[9, 12, 4, 7], [11, 15, 10, 2], [3, 8, 14, 6]], R = G.length, C = G[0].length, K = 3;

  SIMS['Main_32207_꿀잼루비문제'] = {
    summary: `N×M 격자의 칸마다 루비 가치가 있고, 최대 K개(K ≤ 5)를 캐려고 합니다. 상하좌우로 붙은 두 칸을 함께 캐면 안 될 때, 캔 루비 가치 합의 최댓값을 구합니다.`,
    idea: `K개를 고를 때 한 루비가 막는 칸은 최대 4개뿐이라, 가치가 큰 루비 5K개 안에서만 골라도 답이 나옵니다. 그래서 크기 5K인 최소 힙으로 큰 값만 남긴 뒤 내림차순으로 정렬하고 백트래킹합니다. "지금 루비 가치 × 남은 개수 + 지금까지 합"이 최댓값 이하이면 뒤의 루비는 더 작으므로 바로 끝냅니다. 루비를 고르면 상하좌우 칸을 막고, 돌아올 때 풀어 줍니다.`,
    input: `${R} ${C} ${K}\n${G.map(r => r.join(' ')).join('\n')}`,
    output: '38',
    inputNote: `3×4 격자에서 3개를 캡니다. 가장 큰 15 둘레에 12, 11, 10, 8이 붙어 있어 함께 캘 수 없고, 대각선에 있는 14와 9를 고르는 것이 가장 좋습니다.`,
    ranges: [[47, 74]],
    legend: [['cur', '방금 고른 루비'], ['path', '고른 루비'], ['dead', '이웃이라 막힌 칸'], ['trybad2', '가지치기로 끝낸 지점']],
    gen() {
      const len = R * C, sl = Math.min(len, 5 * K);
      const cells = [];
      G.forEach((r, i) => r.forEach((v, j) => cells.push({ x: i, y: j, value: v })));
      const rubies = cells.sort((a, b) => b.value - a.value).slice(0, sl);
      const imp = G.map(r => r.map(() => false));
      const rank = G.map(r => r.map(() => null));
      rubies.forEach((r, k) => { rank[r.x][r.y] = k + 1; });
      const rec = recorder();
      let max = 0;
      const picked = [];
      const st = { picked: [], imp: imp.map(r => r.slice()), cur: null, prune: null, rank };
      const vars = () => [['고른 루비', st.picked.map(p => G[p[0]][p[1]]).join(' + ') || '-'], ['maxValue', max]];
      const snap = (o) => Object.assign(st, { picked: picked.map(p => p.slice()), imp: imp.map(r => r.slice()), cur: null, prune: null }, o);
      rec.push(48, `가치가 큰 루비 ${sl}개(5K = ${5 * K}, 칸 수 ${len} 중 작은 값)를 남기고 내림차순으로 정렬했습니다. 칸 왼쪽 위 숫자가 순위입니다.`, st, vars());
      const nb = (x, y) => [[x - 1, y], [x, y - 1], [x + 1, y], [x, y + 1]].filter(([a, b]) => a >= 0 && a < R && b >= 0 && b < C);
      const dfs = (start, depth, sum) => {
        if (depth >= K) return;
        for (let i = start; i < sl; i++) {
          const r = rubies[i], remain = K - depth;
          if (r.value * remain + sum <= max) {
            snap({ prune: [r.x, r.y] });
            rec.push(61, `${i + 1}위 루비 ${r.value}부터는 남은 ${remain}개를 모두 ${r.value}로 채워도 ${sum} + ${r.value}×${remain} = ${sum + r.value * remain} ≤ 최댓값 ${max}입니다. 뒤는 더 작으니 여기서 끝냅니다.`, st, vars());
            return;
          }
          if (imp[r.x][r.y]) continue;
          const ns = sum + r.value;
          const improved = ns > max;
          max = Math.max(max, ns);
          const clash = picked.filter(([a, b]) => Math.abs(a - r.x) + Math.abs(b - r.y) === 1).map(([a, b]) => G[a][b]);
          picked.push([r.x, r.y]);
          nb(r.x, r.y).forEach(([a, b]) => { imp[a][b] = true; });
          snap({ cur: [r.x, r.y] });
          const note = clash.length ? ` (주의: ${clash.join(', ')}의 이웃이라 원래는 막혀야 하지만, 앞서 다른 루비를 되돌릴 때 returnRuby가 겹친 칸의 표시까지 지워 버려 고를 수 있게 되었습니다.)` : '';
          rec.push(69, `${i + 1}위 루비 ${J(`${r.value}(${r.x + 1}행 ${r.y + 1}열)`, '을/를')} 캡니다. 합 ${improved ? `${J(ns, '으로/로')} 최댓값을 바꿉니다` : `${J(ns, '은/는')} 최댓값 ${max}보다 크지 않습니다`}. 상하좌우 칸은 막습니다.${note}`, st, vars());
          dfs(i + 1, depth + 1, ns);
          nb(r.x, r.y).forEach(([a, b]) => { imp[a][b] = false; });
          picked.pop();
        }
      };
      dfs(0, 0, 0);
      snap({});
      rec.push(50, `탐색이 끝났습니다. 캘 수 있는 루비 가치 합의 최댓값은 ${max}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(R, C, k => {
        const r = Math.floor(k / C), c = k % C;
        const is = p => p && p[0] === r && p[1] === c;
        const on = s.picked.some(([x, y]) => x === r && y === c);
        const cls = is(s.cur) ? 'cur' : on ? 'path' : is(s.prune) ? 'trybad2' : s.imp[r][c] ? 'dead' : '';
        return { cls, t: G[r][c], corner: s.rank[r][c] };
      });
    },
  };
}
