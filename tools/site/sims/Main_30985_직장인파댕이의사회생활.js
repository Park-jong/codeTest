// ───────── 30985 직장인 파댕이의 사회생활 ─────────
{
  const N = 6, K = 3;
  const EDGES = [[1, 2, 2], [1, 3, 6], [2, 4, 5], [3, 4, 1], [4, 5, 3], [2, 5, 9], [5, 6, 2], [3, 6, 8]];
  const ELEV = [null, 9, -1, 2, -1, 1, -1];
  const POS = { 1: [60, 92], 2: [160, 52], 3: [160, 128], 4: [260, 92], 5: [360, 52], 6: [460, 92] };
  const LABEL_AT = { '2-5': 0.75 }; // 가중치 글자가 다른 배지와 겹치지 않게
  const BAND = [262, 6]; // e=0 → 1층(아래), e=1 → K층(위)
  const floorName = e => e ? `${K}층` : '1층';

  SIMS['Main_30985_직장인파댕이의사회생활'] = {
    summary: `모든 층의 방·복도 배치가 똑같은 K층 건물에서, 1층 1번 방부터 K층 N번 방(사장실)까지 가는 최소 시간을 구합니다. 복도마다 지나는 시간이 있고, 일부 방에는 한 층 올라갈 때마다 정해진 시간이 드는 엘리베이터가 있습니다.`,
    idea: `엘리베이터 비용은 올라가는 층 수에 비례하므로, 중간에 다른 엘리베이터로 갈아타기보다 가장 유리한 엘리베이터 하나로 1층에서 K층까지 한 번에 올라가는 것이 항상 낫습니다. 그래서 상태를 (방, 아직 1층 / 이미 K층) 두 겹으로만 나눠 다익스트라를 돌립니다.`,
    input: `6 8 3\n${EDGES.map(e => e.join(' ')).join('\n')}\n${ELEV.slice(1).join(' ')}`,
    output: '14',
    inputNote: `방 6개, 복도 8개, 3층 건물. 엘리베이터는 1번(층당 9), 3번(층당 2), 5번(층당 1) 방에만 있습니다.`,
    ranges: [[36, 60]],
    legend: [['done', '시간 확정'], ['curn', '지금 꺼낸 상태'], ['front', '큐에 들어 있음'], ['try', '방금 큐에 넣은 이동'], ['path', '사장실']],
    gen() {
      const adj = Array.from({ length: N + 1 }, () => []);
      for (const [u, v, c] of EDGES) { adj[u].push([v, c]); adj[v].push([u, c]); }
      const st = { vis: [Array(N + 1).fill(false), Array(N + 1).fill(false)], fin: [Array(N + 1).fill(null), Array(N + 1).fill(null)], pq: [], cur: null, hl: null, result: null };
      const rec = recorder(); let seq = 0;
      const pqText = () => st.pq.length ? [...st.pq].sort((a, b) => a[0] - b[0] || a[3] - b[3]).map(([t, r, e]) => `(${t}, ${r}번·${floorName(e)})`).join(' ') : '비어 있음';
      const vars = () => [['큐 (시간순)', pqText()], ['확정한 상태', `${st.vis[0].filter(Boolean).length + st.vis[1].filter(Boolean).length}개`]];
      const offer = (r, e, t) => st.pq.push([t, r, e, seq++]);
      offer(1, 0, 0);
      rec.push(37, '1층 1번 방에서 시간 0으로 출발합니다. queue에 Node(1, 0층 상태, 0)을 넣습니다.', st, vars());
      while (st.pq.length) {
        st.pq.sort((a, b) => a[0] - b[0] || a[3] - b[3]);
        const [t, r, e] = st.pq.shift(); st.cur = [r, e]; st.hl = null;
        if (st.vis[e][r]) { rec.push(44, `(${t}, ${r}번·${floorName(e)})을 꺼냈지만 이미 더 빠른 시간으로 확정된 상태라 건너뜁니다.`, st, vars()); continue; }
        st.vis[e][r] = true; st.fin[e][r] = t;
        if (e === 1 && r === N) {
          st.result = t;
          rec.push(47, `${K}층 ${N}번 방(사장실)을 꺼냈습니다. 가장 먼저 꺼낸 시간이 최소이므로 답은 ${t}입니다.`, st, vars());
          return rec.frames;
        }
        rec.push(45, `큐에서 가장 빠른 (${t}, ${r}번·${floorName(e)})을 꺼내 확정합니다.`, st, vars());
        for (const [v, c] of adj[r]) {
          if (st.vis[e][v]) continue;
          offer(v, e, t + c); st.hl = { type: 'edge', e, u: r, v };
          rec.push(54, `${floorName(e)} 복도 ${r} → ${v}: ${t} + ${c} = ${t + c}. 큐에 넣습니다.`, st, vars());
        }
        if (e === 0 && ELEV[r] !== -1 && !st.vis[1][r]) {
          const nt = t + ELEV[r] * (K - 1);
          offer(r, 1, nt); st.hl = { type: 'elev', r };
          rec.push(57, `${r}번 방 엘리베이터로 ${K}층까지: ${t} + ${ELEV[r]} × (${K} − 1) = ${nt}. K층 상태로 큐에 넣습니다.`, st, vars());
        }
        st.hl = null;
      }
      st.cur = null; st.result = -1;
      rec.push(60, '큐가 비었는데 사장실에 닿지 못했습니다. -1을 반환합니다.', st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, inPq = [new Set(), new Set()], best = [{}, {}];
      for (const [t, r, e] of s.pq) { inPq[e].add(r); if (best[e][r] == null || t < best[e][r]) best[e][r] = t; }
      const P = (r, e) => [POS[r][0], BAND[e] + POS[r][1]];
      let o = `<rect class="band" x="2" y="${BAND[1]}" width="506" height="152" rx="10"/><rect class="band" x="2" y="${BAND[0]}" width="506" height="152" rx="10"/>`;
      o += `<text class="cap" x="14" y="${BAND[1] + 20}">${K}층 (K층)</text><text class="cap" x="14" y="${BAND[0] + 20}">1층</text>`;
      o += `<text class="cn" x="260" y="${(BAND[1] + 152 + BAND[0]) / 2 + 4}" text-anchor="middle">2층 ~ K−1층: 엘리베이터로 통과</text>`;
      for (let r = 1; r <= N; r++) if (ELEV[r] !== -1) {
        const x = POS[r][0], y1 = BAND[1] + POS[r][1] + 20, y2 = BAND[0] + POS[r][1] - 44, on = s.hl?.type === 'elev' && s.hl.r === r;
        o += `<g class="ae shaft${on ? ' try' : ''}"><line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/><rect class="wbg" x="${x + 6}" y="${(y1 + y2) / 2 - 10}" width="${on ? 64 : 58}" height="20" rx="6"/><text class="w" x="${x + 10}" y="${(y1 + y2) / 2 + 4.5}">층당 ${ELEV[r]}</text></g>`;
      }
      for (const e of [0, 1]) for (const [u, v, c] of EDGES) {
        const [x1, y1] = P(u, e), [x2, y2] = P(v, e), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), at = LABEL_AT[`${u}-${v}`] ?? 0.5, lx = x1 + dx * at, ly = y1 + dy * at;
        const on = s.hl?.type === 'edge' && s.hl.e === e && ((s.hl.u === u && s.hl.v === v) || (s.hl.u === v && s.hl.v === u));
        o += `<g class="ae${on ? ' try' : ''}"><line x1="${x1 + dx / L * 18}" y1="${y1 + dy / L * 18}" x2="${x2 - dx / L * 18}" y2="${y2 - dy / L * 18}"/><rect class="wbg" x="${lx - 10}" y="${ly - 9}" width="20" height="18" rx="5"/><text class="w" x="${lx}" y="${ly + 4.5}" text-anchor="middle">${c}</text></g>`;
      }
      for (const e of [0, 1]) for (let r = 1; r <= N; r++) {
        const [x, y] = P(r, e), done = s.vis[e][r], cur = s.cur && s.cur[0] === r && s.cur[1] === e;
        const goal = e === 1 && r === N;
        const cls = [done ? (goal ? 'goal' : 'done') : inPq[e].has(r) ? 'front' : '', cur ? 'curn' : '', goal && !done ? 'goalmark' : ''].join(' ');
        const t = done ? s.fin[e][r] : best[e][r];
        o += `<g class="an ${cls}"><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y + 5}" text-anchor="middle">${r}</text>`;
        if (t != null) o += `<g class="badge${done ? ' done' : ''}"><rect x="${x - 17}" y="${y - 41}" width="34" height="18" rx="9"/><text x="${x}" y="${y - 28}" text-anchor="middle">${t}</text></g>`;
        o += '</g>';
        if (goal) o += `<text class="cn" x="${x}" y="${y + 33}" text-anchor="middle">사장실</text>`;
        if (e === 0 && r === 1) o += `<text class="cn" x="${x}" y="${y + 33}" text-anchor="middle">출발</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 510 420" role="img" aria-label="두 층으로 나눈 건물 그래프">${o}</svg>`;
    },
  };
}
