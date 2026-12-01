// ───────── 14503 로봇 청소기 ─────────
{
  const ROOM = [[1, 1, 1, 1, 1, 1], [1, 0, 0, 0, 0, 1], [1, 0, 1, 0, 0, 1], [1, 0, 0, 0, 1, 1], [1, 0, 0, 0, 0, 1], [1, 1, 1, 1, 1, 1]];
  const N = ROOM.length, M = ROOM[0].length, R0 = 3, C0 = 3, D0 = 0;
  const dr = [-1, 0, 1, 0], dc = [0, 1, 0, -1], DN = ['북', '동', '남', '서'], AR = ['↑', '→', '↓', '←'];

  SIMS['Main_14503_로봇청소기'] = {
    summary: `벽(1)과 빈칸(0)으로 된 방에서 로봇 청소기가 정해진 규칙으로 움직입니다. 지금 칸이 더럽다면 청소하고, 주변 4칸에 청소할 칸이 없으면 바라보는 방향을 유지한 채 한 칸 후진(뒤가 벽이면 멈춤), 청소할 칸이 있으면 반시계 방향으로 90도 돌고 앞 칸이 청소 안 된 빈칸이면 전진합니다. 멈출 때까지 청소한 칸 수를 구합니다.`,
    idea: `규칙을 그대로 시뮬레이션합니다. 청소한 칸은 2로 바꿔 빈칸(0)과 구분하고, 후진할 때는 벽(1)만 막히고 청소한 칸은 지나갈 수 있습니다. 방향은 북·동·남·서를 0~3으로 두고, 반시계 회전은 (d + 3) % 4입니다.`,
    input: `${N} ${M}\n${R0} ${C0} ${D0}\n${ROOM.map(r => r.join(' ')).join('\n')}`,
    output: '14',
    inputNote: `6×6 방에서 (3, 3)에 북쪽을 보고 시작합니다. 안쪽 빈칸 15곳 중 몇 곳을 청소하고 멈추는지 봅니다.`,
    ranges: [[39, 95]],
    legend: [['cur', '청소기 위치 (화살표 = 방향)'], ['path', '청소한 칸 (왼쪽 위 = 순서)'], ['wall', '벽']],
    gen() {
      const room = ROOM.map(r => r.slice()), order = ROOM.map(r => r.map(() => 0));
      let r = R0, c = C0, d = D0, cnt = 0, turns = 0, pending = '';
      const rec = recorder();
      const st = {};
      const snap = () => Object.assign(st, { room: room.map(x => x.slice()), order: order.map(x => x.slice()), r, c, d });
      const vars = () => [['청소한 칸', cnt], ['방향', DN[d]]];
      snap();
      rec.push(39, `청소기가 (${r}, ${c})에서 ${DN[d]}쪽을 보고 시작합니다.`, st, vars());
      while (true) {
        let msg = '';
        if (room[r][c] === 0) { room[r][c] = 2; cnt++; order[r][c] = cnt; msg = `${J(`(${r}, ${c})`, '을/를')} 청소합니다(${cnt}번째). `; }
        const can = [0, 1, 2, 3].some(i => { const nr = r + dr[i], nc = c + dc[i]; return nr >= 0 && nc >= 0 && nr < N && nc < M && room[nr][nc] === 0; });
        if (!can) {
          const br = r - dr[d], bc = c - dc[d];
          if (br >= 0 && bc >= 0 && br < N && bc < M && room[br][bc] !== 1) { r = br; c = bc; snap(); rec.push(80, `${pending}${msg}주변에 청소할 칸이 없어 ${DN[d]}쪽을 본 채 한 칸 후진해 (${r}, ${c})로 갑니다.`, st, vars()); turns = 0; pending = ''; continue; }
          snap(); rec.push(84, `${pending}${msg}주변에 청소할 칸이 없고 뒤가 벽이라 작동을 멈춥니다.`, st, vars());
          break;
        }
        d = (d + 3) % 4; turns++;
        const gr = r + dr[d], gc = c + dc[d];
        if (gr >= 0 && gc >= 0 && gr < N && gc < M && room[gr][gc] === 0) {
          r = gr; c = gc; snap();
          rec.push(92, `${pending}${msg}반시계로 ${turns}번 돌아 ${DN[d]}쪽 앞이 청소 안 된 빈칸이라 전진해 (${r}, ${c})로 갑니다.`, st, vars());
          turns = 0; pending = '';
        } else if (msg) pending = msg;
      }
      rec.push(44, `청소한 칸은 모두 ${cnt}칸이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(N, M, k => {
        const r = Math.floor(k / M), c = k % M;
        if (s.r === r && s.c === c) return { cls: 'cur', t: AR[s.d], corner: s.order[r][c] || null };
        if (s.room[r][c] === 1) return { cls: 'wall', t: '' };
        return { cls: s.room[r][c] === 2 ? 'path' : '', t: '', corner: s.order[r][c] || null };
      });
    },
  };
}
