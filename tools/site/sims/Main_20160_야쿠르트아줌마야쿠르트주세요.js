// ───────── 20160 야쿠르트 아줌마 야쿠르트 주세요 ─────────
{
  const V = 7, ROADS = [[1, 2, 2], [2, 3, 3], [3, 4, 2], [4, 5, 4], [1, 5, 6], [5, 6, 3], [4, 6, 5]];
  const POINTS = [1, 2, 3, 7, 4, 5, 1, 3, 2, 4], ME = 6;
  const POS = [[60, 80], [190, 40], [320, 70], [450, 140], [240, 190], [380, 250], [70, 240]];

  SIMS['Main_20160_야쿠르트아줌마야쿠르트주세요'] = {
    summary: `야쿠르트 아줌마는 정해진 10개 지점을 순서대로 최단 경로로 돌며, 각 지점에 아줌마보다 먼저(또는 동시에) 와 있는 사람에게 야쿠르트를 팝니다. 갈 수 없는 지점은 건너뜁니다. 나와 아줌마가 동시에 출발할 때, 야쿠르트를 살 수 있는 지점 중 번호가 가장 작은 정점을 구합니다(없으면 -1).`,
    idea: `내 출발점에서 다익스트라를 한 번 돌려 정점마다 내가 도착하는 시간을 구해 둡니다. 아줌마는 지금 지점에서 다익스트라를 돌려 다음 지점까지의 거리를 누적합니다(갈 수 없으면 건너뜀). 아줌마가 어떤 지점에 도착한 시각이 내 도착 시간 이상이면 그 지점에서 살 수 있습니다.`,
    input: `${V} ${ROADS.length}\n${ROADS.map(r => r.join(' ')).join('\n')}\n${POINTS.join(' ')}\n${ME}`,
    output: '1',
    inputNote: `나는 6번에서 출발합니다. 7번 정점은 도로가 없어 아줌마가 건너뛰고, 처음 세 지점은 아줌마가 나보다 먼저 지나갑니다.`,
    ranges: [[33, 50]],
    legend: [['root', '내 출발점 (위 숫자 = 내 도착 시간)'], ['cur', '아줌마가 지금 있는 지점'], ['path', '살 수 있었던 지점']],
    gen() {
      const adj = Array.from({ length: V + 1 }, () => []);
      ROADS.forEach(([a, b, w]) => { adj[a].push([b, w]); adj[b].push([a, w]); });
      const dij = s => {
        const d = Array(V + 1).fill(Infinity); d[s] = 0; const pq = [[0, s]];
        while (pq.length) { pq.sort((x, y) => x[0] - y[0]); const [c, u] = pq.shift(); if (d[u] < c) continue; for (const [v, w] of adj[u]) if (d[v] > c + w) { d[v] = c + w; pq.push([d[v], v]); } }
        return d;
      };
      const mine = dij(ME);
      const st = { mine, at: -1, k: -1, ok: [], time: 0, res: null };
      const rec = recorder();
      const vars = () => [['아줌마 시각', st.time], ['result', st.res ?? '-']];
      rec.push(33, `내 출발점 ${ME}번에서 다익스트라로 정점마다 내가 도착하는 시간을 구합니다(위 숫자). 7번은 갈 수 없습니다.`, st, vars());
      let time = 0, cur = POINTS[0], res = Infinity;
      for (let i = 0; i < 10; i++) {
        const p = POINTS[i], d = dij(cur)[p];
        st.k = i;
        if (d === Infinity) { rec.push(40, `${i + 1}번째 지점 ${p}번: 아줌마가 있는 ${cur}번에서 갈 수 없어 건너뜁니다.`, st, vars()); continue; }
        time += d; cur = p;
        const can = time >= mine[p];
        if (can) { res = Math.min(res, p); st.ok = [...st.ok, i]; }
        Object.assign(st, { at: p, time, res: res === Infinity ? null : res });
        rec.push(can ? 45 : 44, `${i + 1}번째 지점 ${p}번: ${i ? `아줌마는 ${d}만큼 더 가서 시각 ${time}에 도착하고` : '아줌마는 시각 0에 여기서 출발하고'}, 나는 ${mine[p]}에 도착합니다. ${can ? `내가 먼저(또는 같이) 와 있으니 살 수 있습니다 → result = ${st.res}.` : '아줌마가 먼저 지나가서 살 수 없습니다.'}`, st, vars());
      }
      st.k = -1;
      rec.push(48, `살 수 있는 정점 중 가장 작은 번호는 ${st.res ?? -1}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, okSet = new Set(s.ok.map(i => POINTS[i]));
      let g = graphSvg(POS, ROADS.map(([a, b, w]) => ({ u: a - 1, v: b - 1, w })), i => ({
        label: `${i + 1}`,
        cls: i + 1 === s.at ? 'cur' : i + 1 === ME ? 'root' : okSet.has(i + 1) ? 'goal' : '',
        badge: s.mine[i + 1] === Infinity ? '∞' : `${s.mine[i + 1]}`,
      }), 360);
      const S = 46, X0 = 20, Y = 300;
      let o = `<text class="cn" x="${X0}" y="${Y - 6}">아줌마가 도는 10개 지점</text>`;
      POINTS.forEach((p, i) => {
        const cls = i === s.k ? 'cur' : s.ok.includes(i) ? 'path' : s.k > i || (s.k < 0 && f.line === 48) ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${X0 + i * S + 2}" y="${Y}" width="${S - 4}" height="36" rx="6"/><text x="${X0 + i * S + S / 2}" y="${Y + 24}" text-anchor="middle" style="font-size:14px">${p}</text></g>`;
      });
      return g.replace('</svg>', o + '</svg>');
    },
  };
}
