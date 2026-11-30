// ───────── 22352 항체 인식 ─────────
{
  const BEFORE = [[1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 1, 2, 3, 4], [5, 5, 5, 4, 4]];
  const AFTER = [[1, 1, 7, 7, 3], [1, 7, 7, 3, 3], [1, 1, 7, 3, 4], [5, 5, 5, 4, 4]];
  const R = BEFORE.length, C = BEFORE[0].length, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  SIMS['Main_22352_항체인식'] = {
    summary: `격자의 각 칸에 데이터 값이 있습니다. 백신을 놓으면 한 칸에서 시작한 항체가 같은 값을 가진 상하좌우 칸으로 끝까지 퍼지고, 퍼진 칸들은 모두 같은 새 값으로 바뀝니다. 백신 전후 격자가 주어질 때 이 백신이었을 수 있는지(YES/NO) 판단합니다.`,
    idea: `항체가 퍼지는 범위는 "백신 전 격자에서 값이 같은 칸끼리 이어진 덩어리" 하나입니다. 먼저 BFS로 덩어리마다 번호를 붙입니다(makeSet). 그다음 값이 달라진 첫 칸에서 그 덩어리 전체가 같은 새 값으로 바뀌었는지 BFS로 확인하고(isNormal), 값이 달라진 나머지 칸이 모두 같은 덩어리에 속하는지 봅니다. 하나라도 어긋나면 NO입니다.`,
    input: `${R} ${C}\n${BEFORE.map(r => r.join(' ')).join('\n')}\n${AFTER.map(r => r.join(' ')).join('\n')}`,
    output: 'YES',
    inputNote: `4×5 격자. 백신 후에는 값 2인 덩어리 전체가 7로 바뀌었습니다.`,
    ranges: [[39, 60]],
    legend: [['cur', '지금 번호를 붙이는 덩어리'], ['vis', '번호를 붙인 칸 (모서리 숫자 = 덩어리 번호)'], ['dep', '값이 달라진 칸'], ['path', '확인을 마친 칸']],
    gen() {
      const set = Array.from({ length: R }, () => Array(C).fill(0));
      const st = { set, cur: [], checked: [], diffAt: null, phase: 'label', result: null, idx: 0 };
      const rec = recorder();
      const vars = () => [['덩어리 수', st.idx], ['결과', st.result ?? '-']];
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        if (set[i][j]) continue;
        const idx = ++st.idx, q = [[i, j]], cells = [[i, j]]; set[i][j] = idx;
        while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= R || ny >= C || set[nx][ny] || BEFORE[nx][ny] !== BEFORE[x][y]) continue; set[nx][ny] = idx; q.push([nx, ny]); cells.push([nx, ny]); } }
        st.cur = cells;
        rec.push(46, `(${i + 1}, ${j + 1})에서 BFS로 값 ${BEFORE[i][j]}인 칸들을 이어 ${idx}번 덩어리로 묶습니다 (${cells.length}칸).`, st, vars());
      }
      st.cur = []; st.phase = 'check';
      let beforeSet = -1;
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        if (BEFORE[i][j] === AFTER[i][j]) continue;
        st.diffAt = [i, j];
        if (beforeSet === -1) {
          const comp = []; for (let x = 0; x < R; x++) for (let y = 0; y < C; y++) if (set[x][y] === set[i][j]) comp.push([x, y]);
          const ok = comp.every(([x, y]) => AFTER[x][y] === AFTER[i][j]);
          st.checked = comp;
          rec.push(54, `처음으로 값이 달라진 칸은 (${i + 1}, ${j + 1})입니다(${BEFORE[i][j]} → ${AFTER[i][j]}). 이 칸이 속한 ${set[i][j]}번 덩어리 ${comp.length}칸이 모두 ${AFTER[i][j]}로 바뀌었는지 BFS로 확인합니다: ${ok ? '모두 맞습니다.' : '아닌 칸이 있어 NO입니다.'}`, st, vars());
          if (!ok) { st.result = 'NO'; return rec.frames; }
          beforeSet = set[i][j];
        } else if (beforeSet !== set[i][j]) {
          st.result = 'NO'; rec.push(56, `(${i + 1}, ${j + 1})도 값이 달라졌는데 다른 덩어리라 한 번의 백신으로는 불가능합니다. NO`, st, vars()); return rec.frames;
        } else {
          rec.push(56, `(${i + 1}, ${j + 1})도 값이 달라졌지만 같은 ${beforeSet}번 덩어리라 괜찮습니다.`, st, vars());
        }
      }
      st.diffAt = null; st.result = 'YES';
      rec.push(60, '값이 달라진 칸이 모두 한 덩어리였고 그 덩어리가 통째로 같은 값으로 바뀌었습니다. YES — 실제 실행 결과와 같습니다.', st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 44, G = 40, X2 = C * S + G + 8;
      let o = `<text class="cap" x="4" y="16">백신 전 (덩어리 번호)</text><text class="cap" x="${X2}" y="16">백신 후</text>`;
      const has = (arr, i, j) => arr.some(([x, y]) => x === i && y === j);
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const x = 4 + j * S, y = 26 + i * S, diff = BEFORE[i][j] !== AFTER[i][j];
        const c1 = has(s.cur, i, j) ? 'cur' : s.set[i][j] ? (s.phase === 'check' && has(s.checked, i, j) ? 'path' : 'vis') : 'blank';
        o += `<g class="ac ${c1}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${x + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle">${BEFORE[i][j]}</text>${s.set[i][j] ? `<text class="cn" x="${x + 7}" y="${y + 14}">${s.set[i][j]}</text>` : ''}</g>`;
        const isCur = s.diffAt && s.diffAt[0] === i && s.diffAt[1] === j;
        const c2 = s.phase === 'check' && diff ? (has(s.checked, i, j) && !isCur ? 'path' : 'dep') : diff ? 'dep' : '';
        o += `<g class="ac ${c2}${isCur ? ' focus' : ''}"><rect x="${X2 + j * S + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X2 + j * S + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle">${AFTER[i][j]}</text></g>`;
      }
      o += `<text class="cap" x="${C * S + G / 2 + 4}" y="${26 + R * S / 2 + 6}" text-anchor="middle">→</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X2 + C * S + 4} ${26 + R * S + 6}" role="img" aria-label="백신 전후 격자">${o}</svg>`;
    },
  };
}
