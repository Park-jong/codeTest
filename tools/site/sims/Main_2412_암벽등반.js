// ───────── 2412 암벽 등반 ─────────
{
  const T = 6, HOLDS = [[1, 2], [2, 1], [3, 3], [1, 4], [4, 5], [5, 2], [6, 4], [3, 6], [7, 6]], N = HOLDS.length;
  const W = 8, H = 7;

  SIMS['Main_2412_암벽등반'] = {
    summary: `암벽에 홈 N개가 (x, y) 좌표로 있습니다. (0, 0)에서 출발해 x, y 좌표 차이가 각각 2 이하인 홈으로만 옮겨 갈 수 있을 때, y = T인 정상까지 가는 최소 이동 횟수를 구합니다. 갈 수 없으면 -1입니다.`,
    idea: `홈을 정점으로 하는 BFS입니다. 홈이 최대 5만 개라 모든 쌍을 비교하면 느리므로, y좌표별로 HashMap(x → 홈)을 만들어 두고 지금 위치에서 dx, dy가 -2~2인 25칸만 직접 찾아봅니다. 처음 방문하는 홈은 이동 횟수를 기록해 큐에 넣고, 그 홈의 y가 T이면 바로 답입니다.`,
    input: `${N} ${T}\n${HOLDS.map(h => h.join(' ')).join('\n')}`,
    output: '3',
    inputNote: `홈 9개, 정상 높이 6입니다. 한 번에 위로 2칸까지만 오를 수 있어 홈을 여러 번 거쳐야 합니다.`,
    ranges: [[25, 26], [31, 66]],
    legend: [['cur', '지금 꺼낸 위치'], ['pathsoft', '한 번에 갈 수 있는 범위 (±2)'], ['fresh', '이번에 새로 찾은 홈'], ['vis', '방문한 홈 (아래 = 이동 횟수)'], ['path', '정상에 닿은 홈']],
    gen() {
      const at = new Map(HOLDS.map(([x, y]) => [`${x},${y}`, { x, y, v: false, m: 0 }]));
      const q = [{ x: 0, y: 0, m: 0 }];
      const rec = recorder();
      const st = { cur: [0, 0], fresh: [], moves: {}, goal: null };
      const vars = () => [['큐', q.map(p => `(${p.x},${p.y})`).join(' ') || '비어 있음']];
      rec.push(33, `(0, 0)에서 출발합니다. 홈은 y좌표별 HashMap에 넣어 두었습니다.`, st, vars());
      let ans = -1;
      outer: while (q.length) {
        const c = q.shift();
        const fresh = [];
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const p = at.get(`${c.x + dx},${c.y + dy}`);
          if (!p || p.v) continue;
          p.v = true; p.m = c.m + 1; fresh.push([p.x, p.y]);
          st.moves = { ...st.moves, [`${p.x},${p.y}`]: p.m };
          if (p.y === T) {
            Object.assign(st, { cur: [c.x, c.y], fresh, goal: [p.x, p.y] });
            rec.push(54, `(${c.x}, ${c.y})에서 ±2 범위를 살피다가 정상 높이 ${T}에 있는 홈 ${J(`(${p.x}, ${p.y})`, '을/를')} 찾았습니다. 이동 ${p.m}번입니다.`, st, vars());
            ans = p.m; break outer;
          }
          q.push({ x: p.x, y: p.y, m: p.m });
        }
        Object.assign(st, { cur: [c.x, c.y], fresh });
        rec.push(56, `${J(`(${c.x}, ${c.y})(이동 ${c.m}번)`, '을/를')} 꺼내 x, y가 ±2 이내인 칸을 살핍니다. ${fresh.length ? `새 홈 ${J(fresh.map(([x, y]) => `(${x}, ${y})`).join(', '), '을/를')} 이동 ${c.m + 1}번으로 기록하고 큐에 넣습니다.` : '새로 갈 수 있는 홈이 없습니다.'}`, st, vars());
      }
      Object.assign(st, { cur: null, fresh: [] });
      rec.push(26, ans < 0 ? `정상에 갈 수 없어 -1입니다.` : `최소 이동 횟수는 ${ans}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 30, OY = 8;
      const hold = new Set(HOLDS.map(([x, y]) => `${x},${y}`));
      const inner = gridSvg(H, W, k => {
        const row = Math.floor(k / W), x = k % W, y = H - 1 - row, key = `${x},${y}`;
        const isCur = s.cur && s.cur[0] === x && s.cur[1] === y;
        const inRange = s.cur && Math.abs(s.cur[0] - x) <= 2 && Math.abs(s.cur[1] - y) <= 2;
        const isFresh = s.fresh.some(([a, b]) => a === x && b === y);
        const isGoal = s.goal && s.goal[0] === x && s.goal[1] === y;
        let cls = isCur ? 'cur' : isGoal ? 'path' : isFresh ? 'fresh' : s.moves[key] != null ? 'vis' : inRange ? 'pathsoft' : '';
        if (!hold.has(key) && !(x === 0 && y === 0)) cls = isCur ? 'cur' : inRange ? 'pathsoft' : y === T ? 'blank' : '';
        return { cls, t: hold.has(key) ? '●' : x === 0 && y === 0 ? '출발' : '', sub: s.moves[key] != null ? s.moves[key] : null };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / W));
      let lab = '';
      for (let r = 0; r < H; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${H - 1 - r === T ? 'y=' + T + '(정상)' : 'y=' + (H - 1 - r)}</text>`;
      for (let x = 0; x < W; x++) lab += `<text class="cn" x="${OX + 4 + x * cs + cs / 2}" y="${OY + H * cs + 22}" text-anchor="middle">x=${x}</text>`;
      return `<svg class="anim-svg" viewBox="-40 0 ${OX + W * cs + 56} ${OY + H * cs + 30}" role="img" aria-label="암벽 좌표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
