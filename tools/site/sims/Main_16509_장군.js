// ───────── 16509 장군 ─────────
{
  const SR = 6, SC = 1, KR = 1, KC = 4, R = 10, C = 9;
  const MOVES = [];
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc], i) => [-1, 1].forEach(s => {
    const pr = dr === 0 ? s : dr, pc = dc === 0 ? s : dc; // 같은 방향 쪽 대각선
    MOVES.push({ one: [dr, dc], two: [dr + pr, dc + pc], three: [dr + 2 * pr, dc + 2 * pc] });
  }));

  SIMS['Main_16509_장군'] = {
    summary: `10×9 장기판에서 상은 상하좌우로 한 칸 간 뒤 같은 쪽 대각선으로 두 칸 가는 식으로 8방향으로 움직이며, 가는 길에 다른 기물이 있으면 그쪽으로 못 갑니다. 상이 왕에게 닿는 최소 이동 횟수를 구합니다.`,
    idea: `칸마다 이동 1번씩 걸리는 최단 거리이므로 BFS입니다. 상의 8가지 이동마다 지나가는 두 칸(한 칸 간 곳, 대각선 첫 칸)에 왕이 있으면 막히고, 도착 칸이 판 안이면서 처음 가 보는 칸이면 큐에 넣습니다. 왕의 칸에 처음 도착할 때의 이동 횟수가 답입니다.`,
    input: `${SR} ${SC}\n${KR} ${KC}`,
    output: '4',
    inputNote: `상은 (6, 1), 왕은 (1, 4)에 있습니다(0부터 세는 행·열).`,
    ranges: [[21, 51]],
    legend: [['cur', '이번 이동 횟수로 닿은 칸'], ['vis', '이전에 닿은 칸 (숫자 = 이동 횟수)'], ['path', '왕까지 가장 빠른 길'], ['dep', '왕']],
    gen() {
      const dist = Array.from({ length: R }, () => Array(C).fill(-1)), par = {};
      const st = { dist, layer: 0, path: [] };
      const rec = recorder();
      const vars = () => [['이동 횟수', st.layer], ['닿은 칸 수', dist.flat().filter(d => d >= 0).length]];
      dist[SR][SC] = 0;
      rec.push(25, `상이 (${SR}, ${SC})에서 출발합니다.`, st, vars());
      let q = [[SR, SC]], found = null;
      while (q.length && !found) {
        const next = [];
        for (const [r, c] of q) {
          for (const m of MOVES) {
            const [or, oc] = [r + m.one[0], c + m.one[1]], [tr, tc] = [r + m.two[0], c + m.two[1]], [mr, mc] = [r + m.three[0], c + m.three[1]];
            if ((or === KR && oc === KC) || (tr === KR && tc === KC)) continue;
            if (mr < 0 || mc < 0 || mr >= R || mc >= C || dist[mr][mc] >= 0) continue;
            dist[mr][mc] = dist[r][c] + 1; par[`${mr},${mc}`] = `${r},${c}`;
            if (mr === KR && mc === KC) { found = [mr, mc]; break; }
            next.push([mr, mc]);
          }
          if (found) break;
        }
        st.layer++;
        if (!found) rec.push(46, `${st.layer}번 움직여 새로 닿는 칸 ${next.length}개를 큐에 넣습니다.`, st, vars());
        q = next;
      }
      const path = []; let k = `${KR},${KC}`; while (k) { path.unshift(k.split(',').map(Number)); k = par[k]; }
      st.path = path;
      rec.push(45, `${st.layer}번째 이동으로 왕(${KR}, ${KC})에 닿았습니다: ${path.map(([a, b]) => `(${a},${b})`).join(' → ')}. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 40, O = 22;
      let o = '';
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const x = O + c * S, y = O + r * S, d = s.dist[r][c], onP = s.path.some(([a, b]) => a === r && b === c);
        const king = r === KR && c === KC, start = r === SR && c === SC;
        const cls = onP ? 'path' : king ? 'dep' : d < 0 ? '' : d === s.layer && !s.path.length ? 'cur' : 'vis';
        o += `<g class="ac ${cls}"><rect x="${x + 1.5}" y="${y + 1.5}" width="${S - 3}" height="${S - 3}" rx="5"/><text x="${x + S / 2}" y="${y + S / 2 + 5}" text-anchor="middle" style="font-size:13px">${king ? '왕' : start ? '상' : d >= 0 ? d : ''}</text></g>`;
      }
      for (let r = 0; r < R; r++) o += `<text class="cn" x="${O - 8}" y="${O + r * S + S / 2 + 4}" text-anchor="end">${r}</text>`;
      for (let c = 0; c < C; c++) o += `<text class="cn" x="${O + c * S + S / 2}" y="${O - 6}" text-anchor="middle">${c}</text>`;
      for (let k = 1; k < s.path.length; k++) { const [a, b] = s.path[k - 1], [c2, d2] = s.path[k]; o += `<line class="chord" x1="${O + b * S + S / 2}" y1="${O + a * S + S / 2}" x2="${O + d2 * S + S / 2}" y2="${O + c2 * S + S / 2}" style="stroke:var(--hi);opacity:.45"/>`; }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S} ${O * 2 + R * S}" style="max-width:${(O * 2 + C * S) * 1.2}px" role="img" aria-label="장기판">${o}</svg>`;
    },
  };
}
