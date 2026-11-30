// ───────── 카드 짝 맞추기 ─────────
{
  const B0 = [[1, 0, 0, 0], [0, 2, 0, 0], [0, 0, 0, 1], [2, 0, 0, 0]], R0 = 0, C0 = 3;
  const dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];
  const P = ([r, c]) => `(${r},${c})`;
  // 풀이와 같은 순서로 DFS를 돌리며, min이 줄어든 순간의 경로를 기록한다
  function solve() {
    const B = B0.map(r => [...r]), vis = new Map(), path = [], imp = [];
    let all = 0, cnt = 0, min = Infinity, calls = 0;
    B.flat().forEach(v => { if (v) { all |= 1 << (v - 1); cnt++; } });
    const V = (r, c, b) => vis.get(`${r},${c},${b}`) ?? Infinity;
    const ctrl = (r, c, i) => { let nr = r, nc = c; for (;;) { nr += dx[i]; nc += dy[i]; if (nr < 0 || nc < 0 || nr >= 4 || nc >= 4) { nr -= dx[i]; nc -= dy[i]; break; } if (B[nr][nc]) break; } return [nr, nc]; };
    const match = (r, c) => {
      const card = B[r][c], seen = new Set([`${r},${c}`]), q = [[r, c, 0]];
      while (q.length) {
        const cur = q.shift();
        const nexts = [...[0, 1, 2, 3].map(i => [dx[i] + cur[0], dy[i] + cur[1]]).filter(([a, b]) => a >= 0 && b >= 0 && a < 4 && b < 4), ...[0, 1, 2, 3].map(i => ctrl(cur[0], cur[1], i))];
        for (const [nr, nc] of nexts) { if (seen.has(`${nr},${nc}`)) continue; if (B[nr][nc] === card) return { goal: [nr, nc], move: cur[2] + 1, card }; q.push([nr, nc, cur[2] + 1]); seen.add(`${nr},${nc}`); }
      }
    };
    const f = (bit, r, c, move) => {
      calls++;
      if (bit === all) { if (move < min) { min = move; imp.push({ min, path: path.map(p => ({ ...p })) }); } return; }
      if (V(r, c, bit) <= move) return;
      vis.set(`${r},${c},${bit}`, move);
      if (B[r][c]) {
        const p = match(r, c); B[r][c] = 0; B[p.goal[0]][p.goal[1]] = 0;
        path.push({ t: 'm', from: [r, c], to: p.goal, k: p.move, card: p.card }); f(bit | (1 << (p.card - 1)), p.goal[0], p.goal[1], move + p.move); path.pop();
        B[r][c] = p.card; B[p.goal[0]][p.goal[1]] = p.card;
      }
      for (let i = 0; i < 4; i++) { const nr = dx[i] + r, nc = dy[i] + c; if (nr < 0 || nc < 0 || nr >= 4 || nc >= 4 || V(nr, nc, bit) <= move + 1) continue; path.push({ t: 'a', from: [r, c], to: [nr, nc] }); f(bit, nr, nc, move + 1); path.pop(); }
      for (let i = 0; i < 4; i++) { const [nr, nc] = ctrl(r, c, i); if (V(nr, nc, bit) <= move + 1) continue; path.push({ t: 'c', from: [r, c], to: [nr, nc] }); f(bit, nr, nc, move + 1); path.pop(); }
    };
    f(0, R0, C0, 0);
    return { cnt, min, calls, imp };
  }
  const desc = p => p.t === 'a' ? `방향키 ${P(p.to)}` : p.t === 'c' ? `Ctrl+방향키 ${P(p.to)}` : `${p.card}번 카드 뒤집고 짝 ${P(p.to)}까지 ${p.k}번 이동`;
  const cost = p => p.t === 'm' ? p.k : 1;

  SIMS['Solution_카드짝맞추기'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/72415',
    summary: `4×4 판에 같은 그림 카드가 두 장씩 있습니다. 커서를 방향키(1칸) 또는 Ctrl+방향키(그 방향의 가장 가까운 카드나 끝 칸)로 움직이고 Enter로 뒤집어 짝을 맞출 때, 모든 카드를 없애는 최소 키 조작 수를 구합니다.`,
    idea: `Enter는 카드마다 한 번씩이라 횟수가 정해져 있으니 이동 횟수만 줄이면 됩니다. (커서 위치, 지금까지 없앤 그림의 비트마스크) 상태로 DFS를 하며 더 적은 이동으로 같은 상태에 온 적이 있으면 되돌아갑니다. 커서가 카드 위에 있으면 그 카드를 뒤집고 BFS로 짝까지 가장 빠른 이동 수를 구해 한 번에 없앱니다.`,
    call: `new Solution_카드짝맞추기().solution(new int[][]{${B0.map(r => `{${r.join(', ')}}`).join(', ')}}, ${R0}, ${C0})`,
    input: `board = [${B0.map(r => `[${r.join(', ')}]`).join(',\n         ')}]\nr = ${R0}\nc = ${C0}`,
    output: '10',
    inputNote: `카드 두 쌍(1번, 2번)에 커서는 오른쪽 위 (0,3)에서 시작합니다. DFS가 여러 순서를 시도하며 더 짧은 경로를 찾을 때마다 min이 줄어듭니다.`,
    ranges: [[11, 68]],
    legend: [['cur', '커서'], ['blank', '빈 칸 (없앤 카드 포함)'], ['try', '방향키 이동 (점선은 Ctrl)'], ['tree', '카드를 뒤집고 짝까지 이동']],
    gen() {
      const { cnt, min, calls, imp } = solve();
      const st = { board: B0.map(r => [...r]), cur: [R0, C0], path: [], hl: -1, start: [R0, C0] };
      const rec = recorder();
      let shownMin = '∞', moved = 0;
      const vars = () => [['min', shownMin], ['이동', moved]];
      rec.push(23, `카드는 ${cnt}장이라 Enter는 ${cnt}번으로 정해져 있습니다. 이제 이동 횟수의 최솟값만 찾으면 됩니다.`, st, vars());
      imp.forEach((it, k) => {
        st.path = it.path; st.hl = -1; shownMin = it.min;
        rec.push(33, `${k === 0 ? '처음으로' : '더 짧은 경로를'} 찾아 모든 카드를 없앴습니다: ${it.path.map(desc).join(' → ')}. 이동 ${it.path.map(cost).join(' + ')} = ${it.min}번이라 min = ${it.min}입니다.`, st, vars());
      });
      const best = imp[imp.length - 1].path;
      st.path = best;
      best.forEach((p, k) => {
        st.hl = k; st.cur = p.to; moved += cost(p);
        if (p.t === 'm') { st.board[p.from[0]][p.from[1]] = 0; st.board[p.to[0]][p.to[1]] = 0; }
        rec.push(p.t === 'm' ? 42 : p.t === 'a' ? 51 : 67, `최단 경로 ${k + 1}단계: ${desc(p)}${p.t === 'm' ? `. 두 장이 같아서 사라집니다` : ''}. 지금까지 이동 ${moved}번.`, st, vars());
      });
      st.hl = -1;
      rec.push(28, `DFS는 ${calls}번 호출되었고, 최소 이동은 ${min}번입니다. 이동 ${min} + Enter ${cnt} = ${min + cnt}가 반환값이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 70, O = 8, ctr = ([r, c]) => [O + c * S + S / 2, O + r * S + S / 2];
      let o = `<defs><marker id="karr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead hi"/></marker><marker id="karr2" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead"/></marker></defs>`;
      const board = s.hl < 0 ? B0 : s.board, cur = s.hl < 0 && s.path.length ? [R0, C0] : s.cur;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const v = board[r][c], isCur = cur[0] === r && cur[1] === c;
        o += `<g class="ac ${isCur ? 'cur' : v ? '' : 'blank'}"><rect x="${O + c * S + 2}" y="${O + r * S + 2}" width="${S - 4}" height="${S - 4}" rx="8"/><text x="${O + c * S + S / 2}" y="${O + r * S + S / 2 + 5}" text-anchor="middle">${v || ''}</text></g>`;
      }
      s.path.forEach((p, k) => {
        if (s.hl >= 0 && k > s.hl) return;
        const [x1, y1] = ctr(p.from), [x2, y2] = ctr(p.to), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        const off = p.t === 'm' ? 6 : 0;
        o += `<g class="ae ${p.t === 'm' ? 'tree' : 'try'}${p.t === 'c' ? ' shaft' : ''}${s.hl >= 0 && k < s.hl ? ' faded' : ''}"><line x1="${x1 + ux * 16 - uy * off}" y1="${y1 + uy * 16 + ux * off}" x2="${x2 - ux * 18 - uy * off}" y2="${y2 - uy * 18 + ux * off}" marker-end="url(#${p.t === 'm' ? 'karr2' : 'karr'})"/></g>`;
        if (p.t === 'm') o += `<text class="cn" x="${(x1 + x2) / 2 - uy * 18}" y="${(y1 + y2) / 2 + ux * 18 + 4}" text-anchor="middle">+${p.k}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${2 * O + 4 * S} ${2 * O + 4 * S}" role="img" aria-label="카드 판과 커서 경로">${o}</svg>`;
    },
  };
}
