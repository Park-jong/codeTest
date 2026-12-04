// ───────── 20005 보스몬스터 전리품 ─────────
{
  const MAP = ['a..X...', '..X..d.', '...B...', '.X...X.', 'b....c.', '.......'], M = MAP.length, N = MAP[0].length;
  const DPS = { a: 3, b: 5, c: 4, d: 2 }, HP = 8, IDS = Object.keys(DPS);

  SIMS['Main_20005_보스몬스터전리품'] = {
    summary: `M×N 지도에 보스(B)와 플레이어(소문자), 지나갈 수 없는 칸(X)이 있습니다. 플레이어는 보스까지 최단 경로로 한 칸에 1초씩 이동하고, 도착하면 바로 1초마다 자기 dps만큼 보스 체력을 깎습니다. 보스를 한 번이라도 때린 플레이어만 전리품을 받을 때, 전리품을 받는 플레이어 수의 최댓값을 구합니다.`,
    idea: `플레이어마다 BFS를 돌리지 않고, 보스에서 BFS를 한 번만 돌려 각 플레이어까지의 거리(도착 시각)를 구합니다. 플레이어를 모두 찾으면 바로 멈춥니다. 그다음 도착 시각 순으로 꺼내며, 다음 사람이 도착할 때까지 지금까지 도착한 사람들의 dps 합 × 흐른 시간만큼 체력을 깎습니다. 보스가 쓰러지기 전에 도착한 사람 수가 답입니다.`,
    input: `${M} ${N} ${IDS.length}\n${MAP.join('\n')}\n${IDS.map(k => `${k} ${DPS[k]}`).join('\n')}\n${HP}`,
    output: '2',
    inputNote: `플레이어 4명, 보스 체력은 8입니다. d가 3초, c가 4초에 도착해 함께 때리면 a와 b가 5초에 도착하기 전에 보스가 쓰러집니다.`,
    ranges: [[13, 95]],
    legend: [['cur', '보스'], ['front', '이번 거리에 새로 닿은 칸 (아래 = 거리)'], ['vis', '이미 닿은 칸'], ['fresh', '찾은 플레이어'], ['path', '보스를 때려 전리품을 받는 플레이어'], ['dead', '늦게 도착해 못 받는 플레이어'], ['wall', '지나갈 수 없는 칸']],
    gen() {
      let bx = 0, by = 0;
      MAP.forEach((r, i) => [...r].forEach((c, j) => { if (c === 'B') { bx = i; by = j; } }));
      const dist = MAP.map(r => [...r].map(() => null)); dist[bx][by] = 0;
      const move = {}, order = [];
      const dx = [0, 0, 1, -1], dy = [1, -1, 0, 0];
      const q = [[bx, by, 0]];
      bfs: while (q.length) {
        const [x, y, d] = q.shift();
        for (let i = 0; i < 4; i++) {
          const nx = x + dx[i], ny = y + dy[i];
          if (nx < 0 || ny < 0 || nx >= M || ny >= N || dist[nx][ny] != null || MAP[nx][ny] === 'X') continue;
          const ch = MAP[nx][ny];
          if (ch >= 'a' && ch <= 'z') { move[ch] = d + 1; order.push(ch); if (order.length >= IDS.length) break bfs; }
          dist[nx][ny] = d + 1;
          q.push([nx, ny, d + 1]);
        }
      }
      const rec = recorder();
      const st = { lv: -1, found: [], hit: [], late: [] };
      const vars = () => [['거리', st.lv < 0 ? '-' : st.lv], ['찾은 플레이어', st.found.length ? st.found.map(c => `${c}:${move[c]}`).join(' ') : '없음']];
      rec.push(37, `지도를 읽었습니다. 보스는 (${bx + 1}, ${by + 1})에 있고 플레이어는 ${IDS.join(', ')} 네 명입니다.`, st, vars());
      const maxD = Math.max(...Object.values(move));
      for (let lv = 1; lv <= maxD; lv++) {
        const now = order.filter(c => move[c] === lv);
        st.lv = lv; st.found.push(...now); st.dist = dist.map(r => r.map(v => v != null && v <= lv ? v : null));
        const last = st.found.length >= IDS.length;
        rec.push(last ? 71 : 74, `보스에서 거리 ${lv}인 칸까지 퍼졌습니다.${now.length ? ` 플레이어 ${now.join(', ')}${J(now[now.length - 1], '을/를').slice(-1)} 만나 도착 시각 ${lv}초로 우선순위 큐에 넣습니다.` : ''}${last ? ' 플레이어를 모두 찾아 BFS를 멈춥니다.' : ''}`, st, vars());
      }
      // 도착 시각 순으로 체력 깎기 (findPossiblePlayers 그대로)
      const pq = order.slice().sort((a, b) => move[a] - move[b]);
      let hp = HP, dps = 0, cnt = 0, next = 0, turn;
      const vars2 = () => [['시각', `${next}초`], ['dps 합', dps], ['보스 체력', Math.max(hp, 0)], ['전리품 받는 사람', cnt]];
      while (hp > 0) {
        const came = [];
        while (pq.length && move[pq[0]] === next) { const c = pq.shift(); dps += DPS[c]; cnt++; came.push(c); st.hit.push(c); }
        turn = next;
        if (!pq.length) { rec.push(91, `${came.length ? `${came.join(', ')}${J(came[came.length - 1], '이/가').slice(-1)} 도착했습니다. ` : ''}더 올 플레이어가 없어 멈춥니다.`, st, vars2()); break; }
        next = move[pq[0]];
        const before = hp;
        hp -= dps * (next - turn);
        if (!dps) { rec.push(93, `아직 아무도 도착하지 않아, 첫 플레이어가 오는 ${next}초까지 체력은 ${hp} 그대로입니다.`, st, vars2()); continue; }
        rec.push(93, `${came.length ? `${turn}초에 ${came.join(', ')}${J(came[came.length - 1], '이/가').slice(-1)} 도착해 공격에 합류합니다. ` : ''}다음 플레이어가 ${next}초에 오므로 그때까지 dps ${dps} × ${next - turn}초 = ${dps * (next - turn)}만큼 깎아 체력이 ${before} → ${hp}입니다.${hp <= 0 ? ' 보스가 쓰러졌습니다.' : ''}`, st, vars2());
      }
      st.late = pq.slice();
      rec.push(95, `보스가 쓰러지기 전에 때린 ${st.hit.join(', ')}만 전리품을 받습니다(${st.late.join(', ')}${J(st.late[st.late.length - 1] || '', '은/는').slice(-1)} 늦음). 답은 ${cnt}명이고, 실제 실행 결과와 같습니다.`, st, vars2());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(M, N, k => {
        const r = Math.floor(k / N), c = k % N, ch = MAP[r][c], d = s.dist ? s.dist[r][c] : null;
        if (ch === 'X') return { cls: 'wall', t: '' };
        if (ch === 'B') return { cls: 'cur', t: 'B' };
        if (ch >= 'a' && ch <= 'z') return { cls: s.late.includes(ch) ? 'dead' : s.hit.includes(ch) ? 'path' : s.found.includes(ch) ? 'fresh' : '', t: ch, sub: s.found.includes(ch) ? `${DPS[ch]}dps` : null };
        return { cls: d == null ? '' : d === s.lv && f.line !== 91 && f.line !== 93 && f.line !== 95 ? 'front' : 'vis', t: '', sub: d };
      });
    },
  };
}
