// ───────── 블록 이동하기 ─────────
{
  const B = [[0, 0, 1, 1, 1], [0, 0, 0, 0, 1], [1, 1, 0, 0, 1], [1, 1, 1, 0, 0], [1, 1, 1, 0, 0]], n = B.length;
  const nm = ([x, y, t]) => t === 0 ? `(${x + 1},${y + 1})-(${x + 1},${y + 2}) 가로` : `(${x + 1},${y + 1})-(${x + 2},${y + 1}) 세로`;

  SIMS['Solution_블록이동하기'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/60063',
    summary: `N×N 지도에서 두 칸짜리 로봇을 (1,1)-(1,2) 가로 상태에서 출발시켜, 한 칸이라도 (N,N)에 닿게 하는 최소 시간을 구합니다. 한 칸 이동과 90도 회전이 각각 1초이고, 회전할 때는 쓸고 지나가는 대각선 칸도 비어 있어야 합니다.`,
    idea: `로봇 상태를 (왼쪽 또는 위쪽 칸의 위치, 가로/세로)로 나타내고 BFS로 퍼뜨립니다. 가로 상태는 위·아래로, 세로 상태는 왼쪽·오른쪽으로 회전할 수 있고, 회전 축을 어느 칸으로 하느냐에 따라 새 상태가 두 개씩 생깁니다. 목적지에 닿는 상태를 큐에 넣는 순간 그 시간이 답입니다.`,
    call: `new Solution_블록이동하기().solution(new int[][]{${B.map(r => `{${r.join(', ')}}`).join(', ')}})`,
    input: `board = [${B.map(r => `[${r.join(', ')}]`).join(',\n         ')}]`,
    output: '7',
    inputNote: `좁은 길이 두 번 꺾여 있어서, 오른쪽 아래까지 가려면 가로 → 세로 → 가로로 회전해야 합니다.`,
    ranges: [[14, 47], [75, 87]],
    legend: [['cur', '지금 꺼낸 로봇'], ['fresh', '이번에 큐에 넣은 상태'], ['vis', '이미 방문한 상태'], ['path', '최단 경로']],
    gen() {
      const K = (x, y, t) => `${x},${y},${t}`, vis = new Map(), q = [[0, 0, 0, 0]];
      vis.set(K(0, 0, 0), null);
      const st = { cur: null, added: [], seen: [[0, 0, 0]], path: [], step: -1 };
      const rec = recorder();
      const vars = () => [['큐', q.length ? q.map(s => `${s[2] ? '세로' : '가로'}(${s[0] + 1},${s[1] + 1})`).join(' ') : '비어 있음'], ['시간', st.cur ? st.cur[3] : 0]];
      rec.push(20, `처음 로봇은 ${nm([0, 0, 0])} 상태로 큐에 들어갑니다.`, st, vars());
      const dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];
      let ans = -1, endLine = 26, goal = null;
      const off = (cur, x, y, t, how) => { if (vis.has(K(x, y, t))) return; vis.set(K(x, y, t), cur); q.push([x, y, t, cur[3] + 1]); st.added.push([x, y, t, how]); st.seen.push([x, y, t]); };
      while (q.length) {
        const cur = q.shift(), [x, y, t, c] = cur; st.cur = cur; st.added = [];
        let done = false, ln;
        if (t === 0) {
          for (let i = 0; i < 4 && !done; i++) { const nx = x + dx[i], ny = y + dy[i]; if (nx >= n || nx < 0 || ny >= n - 1 || ny < 0 || vis.has(K(nx, ny, 0)) || B[nx][ny] || B[nx][ny + 1]) continue; off(cur, nx, ny, 0, '이동'); if (nx === n - 1 && ny === n - 2) { done = true; goal = [nx, ny, 0]; } }
          ln = done ? 26 : 25;
          if (!done && !(x <= 0 || B[x - 1][y] || B[x - 1][y + 1])) { off(cur, x - 1, y, 1, '위로 회전'); off(cur, x - 1, y + 1, 1, '위로 회전'); ln = 29; }
          if (!done && !(x >= n - 1 || B[x + 1][y] || B[x + 1][y + 1])) { off(cur, x, y, 1, '아래로 회전'); off(cur, x, y + 1, 1, '아래로 회전'); ln = 30; if (x + 1 === n - 1 && y + 1 === n - 1) { done = true; ln = 31; goal = [x, y + 1, 1]; } }
        } else {
          for (let i = 0; i < 4 && !done; i++) { const nx = x + dx[i], ny = y + dy[i]; if (nx >= n - 1 || nx < 0 || ny >= n || ny < 0 || vis.has(K(nx, ny, 1)) || B[nx][ny] || B[nx + 1][ny]) continue; off(cur, nx, ny, 1, '이동'); if (nx === n - 2 && ny === n - 1) { done = true; goal = [nx, ny, 1]; } }
          ln = done ? 36 : 35;
          if (!done && !(y <= 0 || B[x][y - 1] || B[x + 1][y - 1])) { off(cur, x, y - 1, 0, '왼쪽으로 회전'); off(cur, x + 1, y - 1, 0, '왼쪽으로 회전'); ln = 39; }
          if (!done && !(y >= n - 1 || B[x][y + 1] || B[x + 1][y + 1])) { off(cur, x, y, 0, '오른쪽으로 회전'); off(cur, x + 1, y, 0, '오른쪽으로 회전'); ln = 40; if (x + 1 === n - 1 && y + 1 === n - 1) { done = true; ln = 41; goal = [x + 1, y, 0]; } }
        }
        const addTxt = st.added.length ? st.added.map(a => `${a[3]} → ${nm(a)}`).join(', ') : '새로 갈 수 있는 상태가 없습니다';
        rec.push(ln, `${c}초: ${nm(cur)} 꺼냄. ${addTxt}${done ? `. 목적지에 닿았으니 ${c + 1}초가 답입니다.` : '.'}`, st, vars());
        if (done) { ans = c + 1; endLine = ln; break; }
      }
      const path = []; for (let s = [...goal, ans]; s; s = vis.get(K(s[0], s[1], s[2]))) path.unshift(s);
      st.cur = null; st.added = [];
      path.forEach((p, k) => { st.path = path.slice(0, k + 1); st.step = k; rec.push(46, k === 0 ? `찾은 최단 경로를 처음부터 따라가 봅니다. 0초: ${nm(p)}` : `${k}초: ${nm(p)}`, st, vars()); });
      rec.push(14, `반환값 ${ans}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 56, O = 6;
      let o = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        o += `<g class="ac ${B[r][c] ? 'wall' : ''}"><rect x="${O + c * S + 1.5}" y="${O + r * S + 1.5}" width="${S - 3}" height="${S - 3}" rx="6"/></g>`;
        if (r === n - 1 && c === n - 1) o += `<text class="cn" x="${O + c * S + S / 2}" y="${O + r * S + S - 8}" text-anchor="middle">도착</text>`;
      }
      const bot = ([x, y, t], cls, pad, label = '') => {
        const w = t === 0 ? 2 * S : S, h = t === 0 ? S : 2 * S, X = O + y * S + pad, Y = O + x * S + pad;
        return `<g class="ac ${cls}"><rect x="${X}" y="${Y}" width="${w - 2 * pad}" height="${h - 2 * pad}" rx="${S / 2 - pad}"/>${label ? `<text x="${X + (w - 2 * pad) / 2}" y="${Y + (h - 2 * pad) / 2 + 5}" text-anchor="middle">${label}</text>` : ''}</g>`;
      };
      if (s.step >= 0) {
        s.path.forEach((p, k) => { if (k < s.path.length - 1) o += bot(p, 'pathsoft', 12); });
        o += bot(s.path[s.path.length - 1], 'path', 8, `${s.step}초`);
      } else {
        s.seen.forEach(p => { if (!s.added.some(a => a[0] === p[0] && a[1] === p[1] && a[2] === p[2])) o += bot(p, 'vis', 14); });
        s.added.forEach(p => { o += bot(p, 'fresh', 10); });
        if (s.cur) o += bot(s.cur, 'cur', 8, `${s.cur[3]}초`);
      }
      return `<svg class="anim-svg" viewBox="0 0 ${2 * O + n * S} ${2 * O + n * S}" role="img" aria-label="로봇 지도">${o}</svg>`;
    },
  };
}
