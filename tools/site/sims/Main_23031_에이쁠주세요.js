// ───────── 23031 으어어… 에이쁠 주세요.. ─────────
{
  const MAP = ['OOOOO', 'OOOZO', 'SOOOO', 'OOOOO', 'OZOOO'], N = MAP.length, A = 'FFLFFFRF';
  const ARROW = ['↓', '→', '↑', '←'];

  SIMS['Main_23031_에이쁠주세요'] = {
    summary: `N×N 층의 왼쪽 위에서 아래를 보고 선 아리가 F(전진)·L(왼쪽으로 돌기)·R(오른쪽으로 돌기) 명령대로 움직입니다. 좀비들은 아리가 한 번 움직일 때마다 보는 방향(처음엔 아래)으로 한 칸 가고, 벽에 막히면 그 자리에서 뒤돌아섭니다. 스위치 칸에 가면 주변 3×3에 불이 켜지는데, 불 꺼진 칸에서 좀비와 같은 칸에 있으면 아리가 기절합니다. 끝까지 기절하지 않는지 판단합니다.`,
    idea: `문제에 적힌 순서를 그대로 따라 하는 구현 문제입니다. 명령마다 ① 아리를 움직이고 ② 스위치 칸이면 불을 켜고 ③ 같은 칸에 좀비가 있는지 확인한 뒤 ④ 좀비를 모두 움직이고 ⑤ 한 번 더 확인합니다. 칸마다 좀비 수를 세어 두면 확인이 바로 됩니다.`,
    input: `${N}\n${A}\n${MAP.join('\n')}`,
    output: 'Aaaaaah!',
    inputNote: `제약(N ≥ 10)보다 작은 5×5 지도입니다. 4번째 명령에서는 좀비와 만나지만 불이 켜진 칸이라 괜찮고, 6번째 명령 뒤에는 불 꺼진 칸에서 좀비와 만나 기절합니다.`,
    ranges: [[40, 99]],
    legend: [['cur', '아리 (화살표 = 보는 방향)'], ['pathsoft', '불이 켜진 칸'], ['dead', '기절한 칸']],
    gen() {
      const lit = MAP.map(r => [...r].map(c => c === 'S')), zs = [];
      MAP.forEach((r, i) => [...r].forEach((c, j) => { if (c === 'Z') zs.push({ x: i, y: j, dx: 1 }); }));
      const ari = { x: 0, y: 0, d: 0 }, dx = [1, 0, -1, 0], dy = [0, 1, 0, -1];
      const st = { lit: [], zs: [], ari: {}, dead: false, step: 0 };
      const snap = () => { st.lit = lit.map(r => r.slice()); st.zs = zs.map(z => ({ ...z })); st.ari = { ...ari }; };
      const rec = recorder();
      const vars = () => [['명령', st.step ? `${st.step}번째 ${A[st.step - 1]}` : '-'], ['아리', `(${st.ari.x + 1}, ${st.ari.y + 1})`]];
      const meet = () => zs.some(z => z.x === ari.x && z.y === ari.y);
      snap();
      rec.push(42, `아리는 (1, 1)에서 아래를 보고 출발합니다. 좀비 ${zs.length}마리도 모두 아래를 봅니다.`, st, vars());
      for (let i = 0; i < A.length; i++) {
        const c = A[i]; st.step = i + 1;
        let act;
        if (c === 'F') { const nx = ari.x + dx[ari.d], ny = ari.y + dy[ari.d]; if (nx >= 0 && nx < N && ny >= 0 && ny < N) { ari.x = nx; ari.y = ny; act = `${J(`(${nx + 1}, ${ny + 1})`, "으로/로")} 한 칸 전진합니다`; } else act = '벽에 막혀 제자리입니다'; }
        else { ari.d = (ari.d + (c === 'L' ? 1 : 3)) % 4; act = `${c === 'L' ? '왼쪽' : '오른쪽'}으로 돌아 ${ARROW[ari.d]} 방향을 봅니다`; }
        let light = '';
        if (MAP[ari.x][ari.y] === "S") { const before0 = JSON.stringify(lit); for (let a = ari.x - 1; a <= ari.x + 1; a++) for (let b = ari.y - 1; b <= ari.y + 1; b++) if (a >= 0 && a < N && b >= 0 && b < N) lit[a][b] = true; light = before0 === JSON.stringify(lit) ? " 스위치 칸이지만 불은 이미 켜져 있습니다." : " 스위치 칸이라 주변 3×3에 불을 켭니다."; }
        if (meet() && !lit[ari.x][ari.y]) { st.dead = true; snap(); rec.push(50, `${i + 1}번째 명령 ${c}: ${act}.${light} 불 꺼진 칸에 좀비가 있어 기절합니다 → Aaaaaah!`, st, vars()); return rec.frames; }
        const before = meet();
        if (before) { snap(); rec.push(49, `${i + 1}번째 명령 ${c}: ${act}.${light} 이 칸에 좀비가 있지만 불이 켜진 칸이라 기절하지 않습니다.`, st, vars()); }
        zs.forEach(z => { const nx = z.x + z.dx; if (nx < 0 || nx >= N) z.dx = -z.dx; else z.x = nx; });
        snap();
        if (meet() && !lit[ari.x][ari.y]) { st.dead = true; snap(); rec.push(54, `${i + 1}번째 명령 ${c}: ${act}.${light} 그 뒤 좀비들이 움직였는데, 불 꺼진 이 칸으로 좀비가 들어와 기절합니다 → Aaaaaah! 실제 실행 결과와 같습니다.`, st, vars()); return rec.frames; }
        const safe = !before && meet() ? ' 좀비와 같은 칸이 됐지만 불이 켜진 칸이라 기절하지 않습니다.' : '';
        rec.push(52, before ? `이어서 좀비들이 한 칸씩 움직입니다.${safe}` : `${i + 1}번째 명령 ${c}: ${act}.${light}${safe} 좀비들이 한 칸씩 움직입니다(벽에 닿은 좀비는 뒤돌아섭니다).`, st, vars());
      }
      rec.push(57, `모든 명령을 기절 없이 마쳤습니다 → Phew...`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(N, N, i => {
        const r = Math.floor(i / N), c = i % N, here = s.ari.x === r && s.ari.y === c;
        const zc = s.zs.filter(z => z.x === r && z.y === c);
        const zt = zc.length ? `Z${zc[0].dx > 0 ? '↓' : '↑'}` : '';
        return { cls: here ? (s.dead ? 'dead' : 'cur') : s.lit[r][c] ? 'pathsoft' : '', t: here ? ARROW[s.ari.d] + (zc.length ? 'Z' : '') : zt, corner: MAP[r][c] === 'S' ? 'S' : null };
      });
    },
  };
}
