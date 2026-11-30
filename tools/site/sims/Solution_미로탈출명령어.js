// ───────── 미로 탈출 명령어 ─────────
{
  const N = 3, M = 3, X = 1, Y = 1, RR = 3, CC = 2, K = 5;
  const NAME = { d: '아래', l: '왼쪽', r: '오른쪽', u: '위' };

  SIMS['Solution_미로탈출명령어'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/150365',
    summary: `n×m 격자에서 (x, y)부터 (r, c)까지 정확히 k칸 움직여 탈출하는 경로 중, 이동을 d·l·r·u 문자열로 썼을 때 사전순으로 가장 빠른 경로를 구합니다. 불가능하면 "impossible"입니다.`,
    idea: `거리가 k보다 멀거나, 거리와 k의 홀짝이 다르면 불가능합니다. 가능하면 매 칸마다 사전순으로 빠른 d, l, r, u 순서로 시도해, 그 칸에서 남은 이동 수 안에 도착점까지 갈 수 있는 첫 방향을 고릅니다. 홀짝은 한 칸마다 함께 바뀌므로 거리만 확인하면 됩니다.`,
    call: `new Solution_미로탈출명령어().solution(${N}, ${M}, ${X}, ${Y}, ${RR}, ${CC}, ${K})`,
    input: `n = ${N}, m = ${M}\nx = ${X}, y = ${Y}\nr = ${RR}, c = ${CC}\nk = ${K}`,
    output: 'ddrlr',
    inputNote: `3×3 격자의 (1,1)에서 (3,2)까지는 3칸이면 가지만 k = 5라서, 2칸을 더 돌아야 합니다.`,
    ranges: [[2, 39]],
    legend: [['cur', '현재 위치'], ['path', '탈출 지점'], ['vis', '지나온 칸']],
    gen() {
      const dx = [1, 0, 0, -1], dy = [0, -1, 1, 0], ch = ['d', 'l', 'r', 'u'], dist = (a, b) => Math.abs(a - RR) + Math.abs(b - CC);
      let x = X, y = Y; const ans = [];
      const st = { x, y, trail: [[x, y]], ans };
      const rec = recorder();
      const vars = () => [['경로', ans.join('') || '(빈 문자열)'], ['남은 이동', K - ans.length], ['도착까지 거리', dist(st.x, st.y)]];
      rec.push(9, `출발 (${X},${Y})에서 탈출 (${RR},${CC})까지 거리는 ${dist(X, Y)}이고 k = ${K}입니다. ${dist(X, Y)} ≤ ${K}이고 둘 다 홀수라 가능합니다.`, st, vars());
      for (let i = 0; i < K; i++) {
        const why = [];
        for (let j = 0; j < 4; j++) {
          const nx = x + dx[j], ny = y + dy[j];
          if (nx <= 0 || nx > N || ny <= 0 || ny > M) { why.push(`${ch[j]}는 격자 밖`); continue; }
          if (dist(nx, ny) > K - i - 1) { why.push(`${ch[j]}로 가면 거리 ${dist(nx, ny)} > 남은 ${K - i - 1}`); continue; }
          ans.push(ch[j]); x = nx; y = ny; st.x = x; st.y = y; st.trail.push([x, y]);
          rec.push(19, `${i + 1}번째 이동: ${why.length ? why.join(', ') + '. ' : ''}${ch[j]}(${NAME[ch[j]]})로 (${x},${y})에 갑니다. 남은 ${K - i - 1}번 안에 도착할 수 있습니다.`, st, vars());
          break;
        }
      }
      rec.push(25, `반환값 "${ans.join('')}"이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 70, O = 8;
      let o = '';
      for (let r = 1; r <= N; r++) for (let c = 1; c <= M; c++) {
        const cur = s.x === r && s.y === c, end = r === RR && c === CC, seen = s.trail.some(([a, b]) => a === r && b === c);
        o += `<g class="ac ${cur ? 'cur' : end ? 'path' : seen ? 'vis' : ''}"><rect x="${O + (c - 1) * S + 2}" y="${O + (r - 1) * S + 2}" width="${S - 4}" height="${S - 4}" rx="8"/><text x="${O + (c - 1) * S + S / 2}" y="${O + (r - 1) * S + S / 2 + 5}" text-anchor="middle">${r === X && c === Y ? 'S' : end ? 'E' : ''}</text></g>`;
      }
      const pt = ([r, c]) => `${O + (c - 1) * S + S / 2},${O + (r - 1) * S + S / 2}`;
      if (s.trail.length > 1) o += `<polyline points="${s.trail.map(pt).join(' ')}" style="fill:none;stroke:var(--hi);stroke-width:3;stroke-dasharray:6 4"/>`;
      o += `<text class="cap" x="${O + M * S + 16}" y="${O + 30}" style="font-size:22px">${s.ans.join('') || '·'}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + M * S + 140} ${O * 2 + N * S}" role="img" aria-label="미로 격자">${o}</svg>`;
    },
  };
}
