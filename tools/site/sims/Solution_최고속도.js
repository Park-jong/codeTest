// ───────── 최고 속도 ─────────
{
  const CITY = [[0, 0], [8, 4], [2, 4]], ROAD = [[0, 0, 8, 0, 50], [0, 0, 0, 4, 30], [8, 0, 8, 4, 70], [0, 4, 8, 4, 40], [6, 0, 6, 4, 20]];
  const K = (x, y) => `${x} ${y}`, sp = v => v === Infinity ? '제한 없음' : v;

  SIMS['Solution_최고속도'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/468376',
    summary: `x축·y축에 평행한 도로들이 만나는 곳에서 서로 이어지고, 도로 정중앙마다 제한 속도 카메라가 있습니다. 1번 도시에서 출발해 일정한 속도로 달릴 때, 각 도시까지 낼 수 있는 최고 속도를 구합니다(카메라를 안 지나면 0).`,
    idea: `카메라, 도시, 도로 끝, 도로끼리 교차하는 점을 모두 꼭짓점으로 만들고, 도로를 그 점들로 잘라 간선으로 잇습니다. 그다음 다익스트라를 "지나온 카메라 제한 중 최솟값을 최대로"로 바꿔, 속도가 가장 큰 상태부터 꺼내며 퍼뜨립니다. 도시를 처음 꺼낼 때의 속도가 답입니다.`,
    call: `new Solution_최고속도().solution(new int[][]{${CITY.map(c => `{${c.join(', ')}}`).join(', ')}}, new int[][]{${ROAD.map(r => `{${r.join(', ')}}`).join(', ')}})`,
    input: `city = [${CITY.map(c => `[${c.join(', ')}]`).join(', ')}]\nroad = [${ROAD.map(r => `[${r.join(', ')}]`).join(',\n        ')}]`,
    output: '[50, 40]',
    inputNote: `3번 도시는 바로 위로 가면 카메라 30을 지나지만, 오른쪽으로 크게 돌면 50 → 70 → 40이라 40까지 낼 수 있습니다.`,
    ranges: [[87, 113]],
    legend: [['curn', '지금 꺼낸 점'], ['done', '처리한 점'], ['path', '도시 (아래 숫자 = 최고 속도)']],
    gen() {
      const pts = new Map(), add = (x, y, o = {}) => { if (!pts.has(K(x, y))) pts.set(K(x, y), { x, y, limit: Infinity, city: -1, adj: [], ...o }); return pts.get(K(x, y)); };
      ROAD.forEach(([x1, y1, x2, y2, l]) => { const p = add((x1 + x2) >> 1, (y1 + y2) >> 1); p.limit = Math.min(p.limit, l); });
      CITY.forEach(([x, y], i) => { const p = add(x, y); if (p.city < 0) p.city = i; });
      ROAD.forEach(a => ROAD.forEach(b => { if (a[1] === a[3] || b[0] === b[2]) return; if (a[0] < b[0] || a[2] > b[2] || a[1] > b[1] || a[3] < b[3]) return; add(a[0], b[1]); }));
      ROAD.forEach(([x1, y1, x2, y2]) => {
        add(x1, y1); add(x2, y2);
        const on = [...pts.values()].filter(p => x1 <= p.x && p.x <= x2 && y1 <= p.y && p.y <= y2).sort((a, b) => a.x - b.x || a.y - b.y);
        for (let i = 0; i + 1 < on.length; i++) { on[i].adj.push(K(on[i + 1].x, on[i + 1].y)); on[i + 1].adj.push(K(on[i].x, on[i].y)); }
      });
      const res = Array(CITY.length - 1).fill(null), vis = new Set(), pq = [[...CITY[0], Infinity]];
      const st = { vis: [], cur: null, res, speed: {}, pts: [...pts.values()].map(p => [p.x, p.y, p.limit, p.city]) };
      const rec = recorder();
      const vars = () => [['pq', pq.length ? [...pq].sort((a, b) => b[2] - a[2]).map(([x, y, v]) => `(${x},${y}) ${v === Infinity ? '∞' : v}`).join(' ') : '비어 있음']];
      rec.push(92, `카메라 5개, 도시 3개, 도로 끝과 교차점까지 꼭짓점 ${pts.size}개로 도로를 잘랐습니다. 1번 도시에서 속도 제한 없이(∞) 출발합니다.`, st, vars());
      let count = 0;
      while (pq.length) {
        pq.sort((a, b) => b[2] - a[2]);
        const [x, y, v] = pq.shift(), p = pts.get(K(x, y));
        if (vis.has(K(x, y))) continue;
        vis.add(K(x, y)); st.vis.push([x, y]); st.cur = [x, y]; st.speed[K(x, y)] = v;
        let note = '';
        if (p.city > 0) { res[p.city - 1] = v === Infinity ? 0 : v; count++; note = ` ${p.city + 1}번 도시에 처음 닿았으니 최고 속도는 ${sp(v)}입니다.`; }
        const pushed = [];
        if (count !== CITY.length - 1) for (const q of p.adj) { if (vis.has(q)) continue; const np = pts.get(q), nv = Math.min(np.limit, v); pq.push([np.x, np.y, nv]); pushed.push(`(${np.x},${np.y}) ${nv === Infinity ? '∞' : nv}`); }
        rec.push(p.city > 0 ? 103 : 107, `(${x},${y})를 속도 ${v === Infinity ? '∞' : v}로 꺼냅니다${p.limit !== Infinity ? ` (카메라 ${p.limit})` : ''}.${note}${count === CITY.length - 1 ? ' 모든 도시에 닿아 멈춥니다.' : pushed.length ? ` 이웃 ${pushed.join(', ')}을 넣습니다.` : ''}`, st, vars());
        if (count === CITY.length - 1) break;
      }
      st.cur = null;
      rec.push(113, `반환값 [${res.join(', ')}]이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X = x => 50 + x * 55, Y = y => 250 - y * 52;
      let o = '';
      ROAD.forEach(([x1, y1, x2, y2]) => { o += `<g class="ae"><line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" style="stroke-width:6;stroke-linecap:round"/></g>`; });
      s.pts.forEach(([x, y, lim, city]) => {
        const key = K(x, y), isCur = s.cur && s.cur[0] === x && s.cur[1] === y, done = s.vis.some(([a, b]) => a === x && b === y);
        const cls = isCur ? 'cmp' : city >= 0 ? 'goal' : done ? 'done' : 'front';
        const r = lim !== Infinity ? 15 : city >= 0 ? 15 : 7;
        o += `<g class="an ${cls}"><circle cx="${X(x)}" cy="${Y(y)}" r="${r}"/>${lim !== Infinity ? `<text x="${X(x)}" y="${Y(y) + 5}" text-anchor="middle" style="font-size:11px">${lim}</text>` : city >= 0 ? `<text x="${X(x)}" y="${Y(y) + 5}" text-anchor="middle" style="font-size:12px">${city + 1}</text>` : ''}</g>`;
        if (city > 0 && s.res[city - 1] != null) o += `<text class="cn" x="${X(x)}" y="${Y(y) + 32}" text-anchor="middle" style="font-weight:700;fill:var(--accent-ink)">${s.res[city - 1] || '0'}</text>`;
        if (done && !isCur && city < 0 && lim === Infinity && s.speed[key] !== undefined) o += `<text class="cn" x="${X(x) + 10}" y="${Y(y) - 10}">${s.speed[key] === Infinity ? '∞' : s.speed[key]}</text>`;
      });
      o += `<text class="cn" x="${X(0) - 34}" y="${Y(0) + 34}">도시 1에서 출발 · 원 안 숫자 = 카메라 제한</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X(8) + 50} ${Y(0) + 46}" role="img" aria-label="도로와 카메라">${o}</svg>`;
    },
  };
}
