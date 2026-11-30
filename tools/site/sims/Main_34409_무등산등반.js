// ───────── 34409 무등산 등반 ─────────
{
  const H = [[2, 3, 5, 9], [1, 2, 6, 7], [1, 1, 4, 6], [1, 2, 3, 5]];
  const R = H.length, C = H[0].length, SX = 3, SY = 0, A = 2, B = 1, CC = 2, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const TOP = Math.max(...H.flat());

  SIMS['Main_34409_무등산등반'] = {
    summary: `산의 높이가 격자로 주어집니다. 상하좌우로 한 칸 움직일 때 높이가 같으면 1분, 올라가면 높이 차 × a분, 내려가면 높이 차 × b분이 걸리고, 높이 차가 c보다 크면 못 갑니다. 출발점에서 가장 높은 칸(정상)까지의 최소 시간을 구합니다.`,
    idea: `칸 사이 이동 시간이 서로 다른 그래프의 최단 거리이므로 다익스트라를 씁니다. 우선순위 큐에서 시간이 가장 짧은 칸을 꺼내 확정하고, 높이 차가 c 이하인 이웃으로 가는 시간을 계산해 넣습니다. 정상을 처음 꺼낼 때의 시간이 답입니다.`,
    input: `${R} ${C}\n${SX + 1} ${SY + 1}\n${A} ${B} ${CC}\n${H.map(r => r.join(' ')).join('\n')}`,
    output: '16',
    inputNote: `4×4 산, (4, 1)에서 출발, 오르막 칸당 2분·내리막 1분·높이 차 2 초과는 못 감. 정상은 높이 9입니다.`,
    ranges: [[35, 58]],
    legend: [['done', '시간 확정 (숫자 = 분)'], ['front', '큐에 있음'], ['cur', '지금 꺼낸 칸'], ['path', '정상까지 가장 빠른 길']],
    gen() {
      const fin = Array.from({ length: R }, () => Array(C).fill(null)), tent = Array.from({ length: R }, () => Array(C).fill(Infinity));
      const par = {};
      const st = { fin, tent, cur: null, path: [], ans: null };
      const rec = recorder();
      const vars = calc => [['정상 높이', TOP], ['계산', calc || '-'], ['답', st.ans ?? '-']];
      let pq = [[SX, SY, 0, H[SX][SY]]]; tent[SX][SY] = 0;
      rec.push(41, `(${SX + 1}, ${SY + 1})(높이 ${H[SX][SY]})에서 0분으로 시작합니다. 칸의 작은 숫자는 높이입니다.`, st, vars());
      while (pq.length) {
        pq.sort((a, b) => a[2] - b[2] || b[3] - a[3]); const [x, y, t] = pq.shift();
        if (fin[x][y] != null) continue;
        fin[x][y] = t; st.cur = [x, y];
        if (H[x][y] === TOP) {
          const path = []; let k = `${x},${y}`; while (k) { path.unshift(k.split(',').map(Number)); k = par[k]; }
          st.path = path; st.ans = t;
          rec.push(48, `정상(높이 ${TOP})을 ${t}분에 꺼냈습니다. 이것이 최소 시간이고, 실제 실행 결과와 같습니다.`, st, vars());
          return rec.frames;
        }
        const notes = [];
        for (const [dx, dy] of D4) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= R || ny >= C || fin[nx][ny] != null) continue;
          const diff = H[nx][ny] - H[x][y];
          if (Math.abs(diff) > CC) { notes.push(`(${nx + 1},${ny + 1}) 높이 차 ${Math.abs(diff)} > ${CC}`); continue; }
          const nt = t + (diff > 0 ? A * diff : diff < 0 ? B * -diff : 1);
          pq.push([nx, ny, nt, H[nx][ny]]);
          if (nt < tent[nx][ny]) { tent[nx][ny] = nt; par[`${nx},${ny}`] = `${x},${y}`; }
        }
        rec.push(55, `${J(`(${x + 1}, ${y + 1})`, '을/를')} ${t}분으로 확정하고, 갈 수 있는 이웃까지의 시간을 큐에 넣습니다.${notes.length ? ` ${J(notes.join(', '), '이라/라')} 못 갑니다.` : ''}`, st, vars(`${t}분 확정`));
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 66, O = 6;
      let o = '';
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const x = O + j * S, y = O + i * S, onP = s.path.some(([a, b]) => a === i && b === j), isCur = s.cur && s.cur[0] === i && s.cur[1] === j;
        const cls = onP ? 'path' : isCur ? 'cur' : s.fin[i][j] != null ? 'vis' : s.tent[i][j] < Infinity ? 'front' : '';
        const t = s.fin[i][j] != null ? `${s.fin[i][j]}분` : s.tent[i][j] < Infinity ? `≤${s.tent[i][j]}` : '';
        o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="8"/><text x="${x + S / 2}" y="${y + S / 2 + 10}" text-anchor="middle" style="font-size:14px">${t}</text><text class="cn" x="${x + 9}" y="${y + 17}">${H[i][j]}</text></g>`;
        if (H[i][j] === TOP) o += `<text class="cn" x="${x + S - 8}" y="${y + 17}" text-anchor="end">정상</text>`;
        if (i === SX && j === SY) o += `<text class="cn" x="${x + S - 8}" y="${y + 17}" text-anchor="end">출발</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S} ${O * 2 + R * S}" style="max-width:${(O * 2 + C * S) * 1.25}px" role="img" aria-label="산 격자">${o}</svg>`;
    },
  };
}
