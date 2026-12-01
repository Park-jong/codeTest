// ───────── 1570 오세준 ─────────
{
  const N = 5, SX = 1, SY = 1, MX = 5, MY = 4, X = MX - SX, Y = MY - SY;

  SIMS['Main_1570_오세준'] = {
    summary: `로봇은 U(위로 한 칸)와 R(오른쪽으로 한 칸)로 된 N글자 명령을 처음부터 끝까지 실행하고, 끝나면 다시 처음부터 반복합니다. 로봇이 지뢰 칸을 밟게 되는 N글자 명령 중 사전순으로 가장 앞서는 것을 구합니다(없으면 -1).`,
    idea: `명령에 U가 u개, R이 r = N - u개 있다고 정하면, 한 바퀴에 (r, u)만큼 갑니다. 거리 (X, Y)를 k바퀴 + 나머지로 나눠 보면, 나머지 조각을 명령의 앞부분에 담을 수 있는 경우는 세 가지(바퀴 수가 같거나, 한쪽이 딱 한 바퀴 더 많고 나머지가 0)뿐입니다. 경우마다 R을 최대한 앞에 둔 명령을 만들고, u = 1 ~ N-1 중 사전순으로 가장 앞선 것을 고릅니다.`,
    input: `${N} ${SX} ${SY} ${MX} ${MY}`,
    output: 'RRUUU',
    inputNote: `지뢰까지 오른쪽으로 ${X}칸, 위로 ${Y}칸입니다. U가 2개인 경우와 3개인 경우에 명령이 하나씩 나와서 둘 중 사전순으로 앞선 것을 고릅니다.`,
    ranges: [[21, 68]],
    legend: [['cur', '출발'], ['trybad2', '지뢰'], ['path', '명령대로 지나간 칸 (숫자 = 몇 번째 이동)']],
    gen() {
      const st = { cmd: null, best: '' };
      const rec = recorder();
      const vars = () => [['u (U 개수)', st.u ?? '-'], ['r (R 개수)', st.u ? N - st.u : '-'], ['result', st.best || '-']];
      rec.push(23, `지뢰까지 오른쪽 ${X}칸, 위 ${Y}칸입니다. 둘 다 0보다 크니 U와 R이 모두 필요합니다.`, st, vars());
      let best = '';
      for (let u = 1, r = N - 1; u < N; u++, r--) {
        const a = Math.floor(X / r), b = Math.floor(Y / u), ra = X % r, rb = Y % u;
        let cmd = null, why, line = 44;
        if (a === b) { cmd = 'R'.repeat(ra) + 'U'.repeat(rb) + 'R'.repeat(r - ra) + 'U'.repeat(u - rb); why = `R 기준 ${a}바퀴 + ${ra}칸, U 기준 ${b}바퀴 + ${rb}칸으로 바퀴 수가 같습니다. 남은 조각을 앞에 두고 R을 먼저 쓰면 ${cmd}가 됩니다`; line = 46; }
        else if (a + 1 === b && rb === 0) { cmd = 'R'.repeat(ra) + 'U'.repeat(u) + 'R'.repeat(r - ra); why = `U가 딱 한 바퀴 더 필요하고 나머지가 0입니다 → ${cmd}`; line = 49; }
        else if (b + 1 === a && ra === 0) { cmd = 'R'.repeat(r) + 'U'.repeat(u); why = `R이 딱 한 바퀴 더 필요하고(${a}바퀴) 나머지가 0이라, 마지막 바퀴는 R을 다 쓴 직후 지뢰에 닿습니다 → ${cmd}`; line = 52; }
        else why = `R 기준 ${a}바퀴 + ${ra}칸, U 기준 ${b}바퀴 + ${rb}칸이라 바퀴 수를 맞출 수 없습니다`;
        const prev = best;
        if (cmd && (!best || cmd < best)) best = cmd;
        Object.assign(st, { u, cmd, best });
        rec.push(line, `U ${u}개, R ${r}개: ${why}.${cmd ? (prev ? (best === cmd ? ` 지금까지의 ${prev}보다 사전순으로 앞서 바꿉니다.` : ` 지금까지의 ${prev}가 사전순으로 더 앞섭니다.`) : ' 첫 후보입니다.') : ''}`, st, vars());
      }
      Object.assign(st, { u: null, cmd: best });
      rec.push(58, best ? `사전순으로 가장 앞선 명령 ${best}가 답이고, 실제 실행 결과와 같습니다.` : '가능한 명령이 없어 -1입니다.', st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, step = {};
      if (s.cmd) { let x = 0, y = 0, k = 0; while ((x !== X || y !== Y) && x <= X && y <= Y && k < 100) { const c = s.cmd[k % N]; if (c === 'R') x++; else y++; k++; if (x <= X && y <= Y) step[`${x},${y}`] = k; } }
      return gridSvg(Y + 1, X + 1, i => {
        const x = i % (X + 1), y = Y - Math.floor(i / (X + 1)), k = step[`${x},${y}`];
        if (x === 0 && y === 0) return { cls: 'cur', t: 'S' };
        if (x === X && y === Y) return { cls: k ? 'path' : 'trybad2', t: k ? k : '지뢰', corner: k ? '지뢰' : null };
        return { cls: k ? 'path' : '', t: k || '' };
      });
    },
  };
}
