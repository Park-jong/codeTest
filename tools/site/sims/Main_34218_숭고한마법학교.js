// ───────── 34218 숭고한 마법학교 ─────────
{
  const MAP = [[1, 1, 0, 0, 0, 0], [1, 0, 0, 0, 1, 1], [1, 0, 0, 0, 0, 1], [0, 0, 1, 1, 0, 1], [0, 0, 1, 0, 0, 1]];
  const R = MAP.length, C = MAP[0].length, SP = [0, 0], GP = [4, 5], D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  SIMS['Main_34218_숭고한마법학교'] = {
    summary: `숲 격자에서 1은 지나갈 수 있는 칸, 0은 나무입니다. 입구에서 대회장으로 가야 하는데 길이 없을 수도 있어서, 맨해튼 거리만큼 마나를 쓰는 텔레포트를 딱 한 번 쓸 수 있습니다. 필요한 마나의 최솟값을 구합니다.`,
    idea: `걸어서 갈 수 있는 칸끼리 BFS로 묶어 덩어리(그룹) 번호를 붙입니다. 입구 덩어리 안에서는 자유롭게 걷고, 텔레포트 한 번으로 대회장 덩어리의 아무 칸에나 떨어지면 됩니다. 두 덩어리 사이 최소 맨해튼 거리는, 입구 덩어리의 모든 칸을 시작점으로 넣고 나무를 무시한 채 BFS를 퍼뜨려 대회장 덩어리에 처음 닿는 거리와 같습니다(같은 덩어리면 0).`,
    input: `${R} ${C}\n${MAP.map(r => r.join(' ')).join('\n')}\n${SP[0] + 1} ${SP[1] + 1}\n${GP[0] + 1} ${GP[1] + 1}`,
    output: '4',
    inputNote: `5×6 숲, 입구 (1, 1), 대회장 (5, 6). 걸어서는 닿지 않습니다.`,
    ranges: [[38, 76]],
    legend: [['dep', '입구 덩어리'], ['path', '대회장 덩어리'], ['vis', '퍼진 거리 (나무 무시)'], ['cur', '대회장 덩어리에 처음 닿은 곳']],
    gen() {
      const set = Array.from({ length: R }, () => Array(C).fill(0));
      const cnt = Array.from({ length: R }, () => Array(C).fill(0));
      const st = { set, cnt, layer: -1, hit: null, phase: 'group', result: null };
      const rec = recorder();
      const vars = () => [['덩어리 수', Math.max(0, ...set.flat())], ['퍼진 거리', st.layer < 0 ? '-' : st.layer], ['result', st.result ?? '-']];
      let num = 0;
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        if (!MAP[i][j] || set[i][j]) continue;
        const id = ++num, q = [[i, j]]; set[i][j] = id; let size = 1;
        while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= R || ny >= C || !MAP[nx][ny] || set[nx][ny]) continue; set[nx][ny] = id; q.push([nx, ny]); size++; } }
        rec.push(76, `(${i + 1}, ${j + 1})에서 걸어서 이어진 칸 ${size}개를 ${id}번 덩어리로 묶습니다.`, st, vars());
      }
      const sg = set[SP[0]][SP[1]], gg = set[GP[0]][GP[1]];
      st.phase = 'bfs'; st.layer = 0;
      rec.push(46, `입구는 ${sg}번, 대회장은 ${gg}번 덩어리입니다. ${sg}번 덩어리의 모든 칸을 거리 0으로 큐에 넣고, 나무도 무시하고 퍼뜨립니다.`, st, vars());
      let frontier = []; for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (set[i][j] === sg) frontier.push([i, j]);
      while (frontier.length && st.result == null) {
        const next = [];
        for (const [x, y] of frontier) {
          for (const [dx, dy] of D4) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= R || ny >= C || set[nx][ny] === sg || cnt[nx][ny] > 0) continue;
            if (set[nx][ny] === gg) { st.result = cnt[x][y] + 1; st.hit = [nx, ny]; break; }
            cnt[nx][ny] = cnt[x][y] + 1; next.push([nx, ny]);
          }
          if (st.result != null) break;
        }
        st.layer++;
        if (st.result != null) {
          rec.push(59, `거리 ${st.result}에서 대회장 덩어리의 (${st.hit[0] + 1}, ${st.hit[1] + 1})에 처음 닿았습니다. 텔레포트에 필요한 최소 마나는 ${st.result}입니다. 실제 실행 결과와 같습니다.`, st, vars());
        } else {
          rec.push(63, `거리 ${st.layer}인 칸 ${next.length}개까지 퍼졌습니다. 아직 대회장 덩어리에 닿지 않았습니다.`, st, vars());
        }
        frontier = next;
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 54, O = 6;
      const sg = s.set[SP[0]][SP[1]], gg = s.set[GP[0]][GP[1]];
      let o = '';
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const x = O + j * S, y = O + i * S, g = s.set[i][j], hit = s.hit && s.hit[0] === i && s.hit[1] === j;
        let cls = '', t = '';
        if (hit) { cls = 'cur'; t = s.result; }
        else if (s.phase === 'bfs' && g === sg) { cls = 'dep'; t = 0; }
        else if (s.phase === 'bfs' && g === gg) cls = 'path';
        else if (s.cnt[i][j]) { cls = 'vis'; t = s.cnt[i][j]; }
        else if (!MAP[i][j]) cls = 'wall';
        else if (g) cls = 'raw2';
        o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${x + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle">${t}</text>${g ? `<text class="cn" x="${x + 8}" y="${y + 15}">${g}</text>` : ''}</g>`;
        if (i === SP[0] && j === SP[1]) o += `<text class="cn" x="${x + S - 8}" y="${y + S - 7}" text-anchor="end">입구</text>`;
        if (i === GP[0] && j === GP[1]) o += `<text class="cn" x="${x + S - 8}" y="${y + S - 7}" text-anchor="end">대회장</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S} ${O * 2 + R * S}" style="max-width:${(O * 2 + C * S) * 1.25}px" role="img" aria-label="숲 격자">${o}</svg>`;
    },
  };
}
