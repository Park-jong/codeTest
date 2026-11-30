// ───────── 1726 로봇 ─────────
{
  const MAP = [[0, 0, 0, 0, 0], [0, 1, 1, 0, 0], [0, 0, 0, 0, 1], [1, 1, 0, 0, 0]];
  const R = MAP.length, C = MAP[0].length, START = [0, 0, 0], END = [3, 4, 2]; // 방향 0동 1서 2남 3북
  const DX = [0, 0, 1, -1], DY = [1, -1, 0, 0], DN = ['동', '서', '남', '북'];

  SIMS['Main_1726_로봇'] = {
    summary: `0(궤도)과 1(막힘)로 된 공장 격자에서 로봇은 "보는 방향으로 1~3칸 전진(Go k)"과 "왼쪽/오른쪽으로 90° 회전(Turn)" 명령만 할 수 있습니다. 출발 위치·방향에서 도착 위치·방향까지 필요한 최소 명령 수를 구합니다.`,
    idea: `상태를 (행, 열, 방향)으로 잡고 명령 하나를 간선 하나로 보는 BFS입니다. 한 상태에서 같은 방향으로 1, 2, 3칸 전진(중간에 막히면 그 너머는 못 감)과 좌우 회전 두 가지를 다음 상태로 넣고, 도착 상태를 처음 만들 때의 명령 수가 최소입니다.`,
    input: `${R} ${C}\n${MAP.map(r => r.join(' ')).join('\n')}\n${START[0] + 1} ${START[1] + 1} 1\n${END[0] + 1} ${END[1] + 1} 3`,
    output: '6',
    inputNote: `4×5 공장, (1, 1)에서 동쪽을 보고 출발해 (4, 5)에서 남쪽을 보고 끝나야 합니다.`,
    ranges: [[31, 71]],
    legend: [['cur', '이번 명령 수로 도달한 방향'], ['vis', '이전에 도달한 방향'], ['path', '최소 명령 경로'], ['wall', '궤도 없음']],
    gen() {
      const vis = Array.from({ length: R }, () => Array.from({ length: C }, () => Array(4).fill(-1)));
      const par = {}; const key = (x, y, d) => `${x},${y},${d}`;
      const st = { vis, layer: 0, path: [], cmds: [] };
      const rec = recorder();
      const vars = () => [['명령 수', st.layer], ['명령', st.cmds.join(' → ') || '-']];
      vis[START[0]][START[1]][START[2]] = 0;
      rec.push(37, `(${START[0] + 1}, ${START[1] + 1})에서 ${DN[START[2]]}쪽을 보고 시작합니다. 화살표는 그 칸에서 바라본 적이 있는 방향입니다.`, st, vars());
      let q = [[...START, 0]], found = null;
      while (q.length && !found) {
        const next = [];
        for (const [x, y, d, c] of q) {
          for (let i = 1; i < 4; i++) {
            const nx = x + DX[d] * i, ny = y + DY[d] * i;
            if (nx < 0 || ny < 0 || nx >= R || ny >= C || MAP[nx][ny] === 1) break;
            if (vis[nx][ny][d] >= 0) continue;
            vis[nx][ny][d] = c + 1; par[key(nx, ny, d)] = [key(x, y, d), `Go ${i}`];
            if (nx === END[0] && ny === END[1] && d === END[2]) { found = key(nx, ny, d); break; }
            next.push([nx, ny, d, c + 1]);
          }
          if (found) break;
          for (const [nd, nm] of [[d < 2 ? 2 : 0, d === 0 || d === 3 ? '오른쪽' : '왼쪽'], [d < 2 ? 3 : 1, d === 0 || d === 3 ? '왼쪽' : '오른쪽']]) {
            if (vis[x][y][nd] >= 0) continue;
            vis[x][y][nd] = c + 1; par[key(x, y, nd)] = [key(x, y, d), `Turn ${nm}`];
            if (x === END[0] && y === END[1] && nd === END[2]) { found = key(x, y, nd); break; }
            next.push([x, y, nd, c + 1]);
          }
          if (found) break;
        }
        st.layer++;
        if (!found) rec.push(49, `명령 ${st.layer}번으로 갈 수 있는 새 상태 ${next.length}개를 큐에 넣었습니다 (전진 1~3칸 또는 회전).`, st, vars());
        q = next;
      }
      const path = []; let k = found; const cmds = [];
      while (k) { path.unshift(k.split(',').map(Number)); const p = par[k]; if (!p) break; cmds.unshift(p[1]); k = p[0]; }
      st.path = path; st.cmds = cmds;
      rec.push(48, `명령 ${st.layer}번째에 (${END[0] + 1}, ${END[1] + 1})에서 ${DN[END[2]]}쪽을 보는 상태에 처음 도달했습니다. 최소 명령 수는 ${st.layer}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 64, O = 6;
      let o = '';
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const x = O + j * S, y = O + i * S, onPath = s.path.some(([a, b]) => a === i && b === j);
        o += `<g class="ac ${MAP[i][j] ? 'wall' : onPath ? 'pathsoft' : ''}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7"/></g>`;
        if (MAP[i][j]) continue;
        const cx = x + S / 2, cy = y + S / 2;
        for (let d = 0; d < 4; d++) {
          const v = s.vis[i][j][d]; if (v < 0) continue;
          const onP = s.path.some(([a, b, dd]) => a === i && b === j && dd === d);
          const cls = onP ? 'arrow path' : v === s.layer && !s.path.length ? 'arrow cur' : 'arrow vis';
          const ox = DY[d] * 17, oy = DX[d] * 17, px = -DX[d] * 7, py = DY[d] * 7;
          o += `<path class="${cls}" d="M${cx + ox + DY[d] * 9},${cy + oy + DX[d] * 9} L${cx + ox + px},${cy + oy + py} L${cx + ox - px},${cy + oy - py} Z"/>`;
        }
        if (i === START[0] && j === START[1]) o += `<text class="cn" x="${cx}" y="${cy + 4}" text-anchor="middle">출발</text>`;
        if (i === END[0] && j === END[1]) o += `<text class="cn" x="${cx}" y="${cy + 4}" text-anchor="middle">도착</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S} ${O * 2 + R * S}" style="max-width:${(O * 2 + C * S) * 1.25}px" role="img" aria-label="공장 격자와 로봇 방향">${o}</svg>`;
    },
  };
}
