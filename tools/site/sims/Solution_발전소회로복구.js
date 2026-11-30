// ───────── 발전소 회로 복구 ─────────
{
  const H = 2, GRID = ['@...', '.#..', '....'], PANELS = [[1, 3, 4], [2, 1, 3], [1, 1, 3]], SEQS = [[3, 2]];
  const n = GRID.length, m = GRID[0].length, k = PANELS.length;
  const setTxt = bit => `{${[...Array(k).keys()].filter(i => bit & (1 << i)).map(i => i + 1).join(', ')}}`;

  SIMS['Solution_발전소회로복구'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/468375',
    summary: `여러 층이 같은 격자 구조이고, 다른 층으로는 엘리베이터 칸에서만 (층 차이)초에 갈 수 있습니다. 1번 패널 위치에서 출발해, 안전 순서([a, b] = a를 b보다 먼저)를 지키며 패널 k개를 모두 켜는 최소 시간을 구합니다.`,
    idea: `먼저 패널 사이의 이동 시간을 표로 만듭니다. 같은 층이면 BFS, 다른 층이면 (엘리베이터까지 + 층 차이 + 엘리베이터에서). 그다음 dp[지금 위치][켠 패널 집합] = 남은 패널을 모두 켜는 최소 시간으로 두고, 선행 패널이 모두 켜진 패널만 골라 가는 비트마스크 DP를 메모이제이션으로 풉니다.`,
    call: `new Solution_발전소회로복구().solution(${H}, new String[]{${GRID.map(g => `"${g}"`).join(', ')}}, new int[][]{${PANELS.map(p => `{${p.join(', ')}}`).join(', ')}}, new int[][]{${SEQS.map(p => `{${p.join(', ')}}`).join(', ')}})`,
    input: `h = ${H}\ngrid = [${GRID.map(g => `"${g}"`).join(', ')}]\npanels = [${PANELS.map(p => `[${p.join(', ')}]`).join(', ')}]\nseqs = [${SEQS.map(p => `[${p.join(', ')}]`).join(', ')}]`,
    output: '8',
    inputNote: `2층짜리 3×4 격자에 패널 3개가 있습니다. 2번 패널(2층)은 3번 패널을 켠 뒤에만 켤 수 있습니다.`,
    ranges: [[25, 46]],
    legend: [['path', '지금 위치한 패널'], ['cur', '켜진 패널'], ['fresh', '아직 꺼진 패널'], ['wall', '폐쇄 구역']],
    gen() {
      const dx = [0, 0, 1, -1], dy = [1, -1, 0, 0];
      const bfs = (sx, sy) => { const t = Array.from({ length: n }, () => Array(m).fill(Infinity)); t[sx][sy] = 0; const q = [[sx, sy]]; while (q.length) { const [x, y] = q.shift(); for (let i = 0; i < 4; i++) { const nx = x + dx[i], ny = y + dy[i]; if (nx < 0 || nx >= n || ny < 0 || ny >= m || t[nx][ny] !== Infinity || GRID[nx][ny] === '#') continue; t[nx][ny] = t[x][y] + 1; q.push([nx, ny]); } } return t; };
      let ex = 0, ey = 0; GRID.forEach((r, i) => { const j = r.indexOf('@'); if (j >= 0) { ex = i; ey = j; } });
      const fromE = bfs(ex, ey), pos = PANELS.map(([, r, c]) => [r - 1, c - 1]);
      const T = Array.from({ length: k }, () => Array(k).fill(0)), how = [];
      for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
        if (PANELS[i][0] === PANELS[j][0]) { T[i][j] = T[j][i] = bfs(...pos[i])[pos[j][0]][pos[j][1]]; how.push(`${i + 1}↔${j + 1}: 같은 층이라 BFS로 ${T[i][j]}초`); }
        else { const a = fromE[pos[i][0]][pos[i][1]], b = fromE[pos[j][0]][pos[j][1]], d = Math.abs(PANELS[i][0] - PANELS[j][0]); T[i][j] = T[j][i] = a + b + d; how.push(`${i + 1}↔${j + 1}: 엘리베이터까지 ${a} + 층 ${d} + 엘리베이터에서 ${b} = ${T[i][j]}초`); }
      }
      const prev = Array(k).fill(0); SEQS.forEach(([a, b]) => { prev[b - 1] |= 1 << (a - 1); });
      const dp = new Map(), st = { T, cur: 0, bit: 0, memo: [], tab: false };
      const rec = recorder();
      const vars = () => [['위치', `${st.cur + 1}번 패널`], ['켠 패널', setTxt(st.bit)]];
      st.tab = true;
      rec.push(25, `패널 사이 이동 시간을 먼저 구합니다. ${how.join('. ')}.`, st, vars());
      const find = (cur, bit) => {
        if (bit === (1 << k) - 1) return 0;
        const key = `${cur},${bit}`;
        if (dp.has(key)) { Object.assign(st, { cur, bit }); rec.push(39, `${cur + 1}번 위치·${setTxt(bit)} 상태는 이미 계산해서 dp 값 ${dp.get(key)}을 그대로 씁니다.`, st, vars()); return dp.get(key); }
        let best = Infinity; const opts = [];
        for (let i = 0; i < k; i++) {
          const c = 1 << i;
          if (bit & c || (bit & prev[i]) !== prev[i]) continue;
          const v = find(i, c | bit) + T[i][cur];
          opts.push(`${i + 1}번으로 ${T[i][cur]} + ${v - T[i][cur]} = ${v}`); best = Math.min(best, v);
        }
        dp.set(key, best); st.memo.push([cur, bit, best]); Object.assign(st, { cur, bit });
        const blocked = [...Array(k).keys()].filter(i => !(bit & (1 << i)) && (bit & prev[i]) !== prev[i]).map(i => i + 1);
        rec.push(45, `${cur + 1}번 위치, 켠 패널 ${setTxt(bit)}: ${opts.join(', ')}${blocked.length ? ` (${blocked.join(', ')}번은 선행 패널이 아직 꺼져 있어 못 감)` : ''}. dp = ${best}.`, st, vars());
        return best;
      };
      const ans = find(0, 0);
      Object.assign(st, { cur: 0, bit: 0 });
      rec.push(31, `출발 상태 dp[1번][{}] = ${ans}이 반환값이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 34, FW = m * S + 20;
      let o = '';
      for (let fl = 1; fl <= H; fl++) {
        const X0 = 8 + (fl - 1) * FW, Y0 = 24;
        o += `<text class="cap" x="${X0}" y="16">${fl}층</text>`;
        for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) {
          const ch = GRID[r][c], p = PANELS.findIndex(([pf, pr, pc]) => pf === fl && pr === r + 1 && pc === c + 1);
          const cls = ch === '#' ? 'wall' : p >= 0 ? (p === s.cur ? 'path' : s.bit & (1 << p) ? 'cur' : 'front') : '';
          o += `<g class="ac ${cls === 'front' ? 'fresh' : cls}"><rect x="${X0 + c * S + 1.5}" y="${Y0 + r * S + 1.5}" width="${S - 3}" height="${S - 3}" rx="5"/><text x="${X0 + c * S + S / 2}" y="${Y0 + r * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${ch === '@' ? '@' : p >= 0 ? p + 1 : ''}</text></g>`;
        }
      }
      const TX = 8 + H * FW + 10, CW = 34;
      o += `<text class="cap" x="${TX}" y="16">이동 시간</text>`;
      for (let i = 0; i < k; i++) {
        o += `<text class="cn" x="${TX + 22 + i * CW + CW / 2}" y="38" text-anchor="middle">${i + 1}</text><text class="cn" x="${TX + 8}" y="${58 + i * 24}" text-anchor="middle">${i + 1}</text>`;
        for (let j = 0; j < k; j++) o += `<text class="cap" x="${TX + 22 + j * CW + CW / 2}" y="${58 + i * 24}" text-anchor="middle" style="font-size:14px">${s.T[i][j]}</text>`;
      }
      const MY = 24 + n * S + 30;
      o += `<text class="cap" x="8" y="${MY}">계산한 dp (위치, 켠 패널 → 남은 최소 시간)</text>`;
      s.memo.forEach(([c, b, v], q) => { o += `<text class="cn" x="${8 + (q % 3) * 190}" y="${MY + 22 + Math.floor(q / 3) * 20}"${c === s.cur && b === s.bit ? ' style="font-weight:700;fill:var(--accent-ink)"' : ''}>${c + 1}번, ${setTxt(b)} → ${v}</text>`; });
      const H2 = MY + 30 + Math.ceil(Math.max(1, s.memo.length) / 3) * 20;
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(TX + 22 + k * CW + 8, 580)} ${H2}" role="img" aria-label="층별 격자와 dp">${o}</svg>`;
    },
  };
}
