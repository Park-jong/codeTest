// ───────── 26598 색종이와 공예 ─────────
{
  const P = ['AABBC', 'AABBC', 'DDDEC', 'FFDEE'];
  const R = P.length, C = P[0].length;

  SIMS['Main_26598_색종이와공예'] = {
    summary: `알파벳으로 칠해진 N×M 격자가 주어지고, 상하좌우로 이어진 같은 글자들이 한 색종이 조각입니다. 모든 조각이 빈틈없는 직사각형이면 "dd", 아니면 "BaboBabo"를 출력합니다.`,
    idea: `왼쪽 위부터 훑으면 처음 만나는 칸이 그 조각의 왼쪽 위 모서리여야 합니다. 그 칸에서 BFS로 조각을 넓히되, 위나 왼쪽에서 아직 안 센 같은 글자가 나오면 왼쪽 위 모서리가 아니라는 뜻이므로 바로 실패입니다. BFS가 끝나면 조각의 칸 수가 (가장 아래 − 시작 + 1) × (가장 오른쪽 − 시작 + 1), 즉 감싸는 직사각형의 넓이와 같은지 확인합니다.`,
    input: `${R} ${C}\n${P.join('\n')}`,
    output: 'BaboBabo',
    inputNote: `4×5 격자. A, B, C 조각은 직사각형이지만 D 조각은 ㄱ자 모양입니다.`,
    ranges: [[29, 62]],
    legend: [['cur', '지금 BFS로 넓힌 조각'], ['dep', '감싸는 직사각형'], ['vis', '확인을 마친 조각'], ['bad', '직사각형이 아님']],
    gen() {
      const vis = Array.from({ length: R }, () => Array(C).fill(false));
      const st = { done: [], cur: [], box: null, bad: false, result: null };
      const rec = recorder();
      const vars = calc => [['통과한 조각', st.done.map(d => d.ch).join(', ') || '-'], ['비교', calc || '-'], ['결과', st.result ?? '-']];
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        if (vis[i][j]) continue;
        const ch = P[i][j], q = [[i, j]], cells = [[i, j]]; vis[i][j] = true;
        let mx = i, my = j, early = false;
        while (q.length && !early) { const [x, y] = q.shift(); for (const [dx, dy, k] of [[1, 0, 0], [0, 1, 1], [-1, 0, 2], [0, -1, 3]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= R || ny >= C || P[nx][ny] !== ch || vis[nx][ny]) continue; if (k > 1) { early = true; break; } vis[nx][ny] = true; q.push([nx, ny]); cells.push([nx, ny]); mx = Math.max(mx, nx); my = Math.max(my, ny); } }
        st.cur = cells; st.box = { x: i, y: j, x2: mx, y2: my };
        rec.push(48, `(${i + 1}, ${j + 1})에서 '${ch}' 조각을 BFS로 넓힙니다. 아래·오른쪽으로만 이어 가며 ${cells.length}칸을 찾았습니다.`, st, vars());
        const area = (mx - i + 1) * (my - j + 1);
        if (early || cells.length !== area) {
          st.bad = true; st.result = 'BaboBabo';
          rec.push(62, early ? `위나 왼쪽에 같은 '${ch}'가 남아 있어 직사각형이 아닙니다. BaboBabo` : `칸 수 ${cells.length} ≠ 감싸는 직사각형 넓이 ${mx - i + 1} × ${my - j + 1} = ${area}. 빈 곳이 있으니 직사각형이 아닙니다. BaboBabo — 실제 실행 결과와 같습니다.`, st, vars(`${cells.length} vs ${area}`));
          return rec.frames;
        }
        rec.push(62, `칸 수 ${cells.length} = 감싸는 직사각형 넓이 ${mx - i + 1} × ${my - j + 1} = ${area}. '${ch}' 조각은 직사각형입니다.`, st, vars(`${cells.length} = ${area}`));
        st.done.push({ ch, cells }); st.cur = []; st.box = null;
      }
      st.result = 'dd'; rec.push(37, '모든 조각이 직사각형입니다. dd', st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 56, O = 8;
      const has = (arr, i, j) => arr.some(([x, y]) => x === i && y === j);
      let o = '';
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const inCur = has(s.cur, i, j), inBox = s.box && i >= s.box.x && i <= s.box.x2 && j >= s.box.y && j <= s.box.y2;
        const cls = inCur ? (s.bad ? 'trybad2' : 'cur') : inBox ? 'dep' : s.done.some(d => has(d.cells, i, j)) ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${O + j * S + 2}" y="${O + i * S + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${O + j * S + S / 2}" y="${O + i * S + S / 2 + 6}" text-anchor="middle">${P[i][j]}</text></g>`;
      }
      if (s.box) o += `<rect class="boxl" x="${O + s.box.y * S}" y="${O + s.box.x * S}" width="${(s.box.y2 - s.box.y + 1) * S}" height="${(s.box.x2 - s.box.x + 1) * S}" rx="9"/>`;
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S} ${O * 2 + R * S}" style="max-width:${(O * 2 + C * S) * 1.3}px" role="img" aria-label="색종이 격자">${o}</svg>`;
    },
  };
}
