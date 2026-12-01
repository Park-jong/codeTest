// ───────── 1525 퍼즐 ─────────
{
  const START = '412053786', GOAL = '123456780';
  const dx = [1, 0, -1, 0], dy = [0, 1, 0, -1];

  SIMS['Main_1525_퍼즐'] = {
    summary: `3×3 표에 1~8과 빈칸(0)이 있습니다. 빈칸과 상하좌우로 이웃한 수를 바꾸는 것을 한 번 이동으로 칠 때, 1 2 3 / 4 5 6 / 7 8 0 상태로 만드는 최소 이동 횟수를 구합니다. 만들 수 없으면 -1입니다.`,
    idea: `표 전체를 "120453786" 같은 문자열 하나로 보고, 상태를 정점으로 하는 BFS를 돌립니다. 빈칸 위치에서 네 방향으로 바꾼 문자열이 다음 상태이고, 이미 본 상태는 HashSet으로 거릅니다. 상태는 최대 9! = 362,880개라 충분히 빠르고, BFS라 목표 상태를 처음 만났을 때의 이동 횟수가 최소입니다.`,
    input: START.match(/.../g).map(r => r.split('').join(' ')).join('\n'),
    output: '5',
    inputNote: `빈칸이 가운데 왼쪽에 있고 4, 1, 2, 3, 6이 한 칸씩 밀려 있는 상태입니다. BFS가 이동 횟수별로 상태를 넓혀 가다가 목표 상태를 만납니다.`,
    ranges: [[35, 63]],
    legend: [['cur', '빈칸'], ['path', '찾은 최단 이동 순서'], ['vis', '이번 거리에서 새로 만난 상태']],
    gen() {
      const used = new Set([START]), par = new Map([[START, null]]);
      const rec = recorder();
      let q = [START], found = null, move = 0;
      const st = { boards: [START], more: 0, mode: 'level', total: 1 };
      const vars = () => [['이동 횟수', st.lv ?? 0], ['본 상태 수', used.size]];
      st.lv = 0;
      rec.push(39, `시작 상태를 HashSet에 넣고 큐에서 BFS를 시작합니다.`, st, vars());
      while (q.length && !found) {
        move++;
        const next = [];
        outer: for (const cur of q) {
          const z = cur.indexOf('0'), x = Math.floor(z / 3), y = z % 3;
          for (let i = 0; i < 4; i++) {
            const nx = x + dx[i], ny = y + dy[i];
            if (nx < 0 || ny < 0 || nx > 2 || ny > 2) continue;
            const a = cur.split(''), m = nx * 3 + ny;
            [a[z], a[m]] = [a[m], a[z]];
            const s = a.join('');
            if (used.has(s)) continue;
            par.set(s, cur);
            if (s === GOAL) { found = s; break outer; }
            used.add(s); next.push(s);
          }
        }
        q = next;
        if (!found) {
          Object.assign(st, { boards: next.slice(0, 8), more: Math.max(0, next.length - 8), lv: move, mode: 'level' });
          rec.push(57, `이동 ${move}번으로 처음 만나는 상태가 ${next.length}개입니다. 모두 HashSet에 넣고 큐에 넣습니다.`, st, vars());
        }
      }
      const path = [];
      for (let s = found; s; s = par.get(s)) path.unshift(s);
      Object.assign(st, { boards: path, more: 0, lv: move, mode: 'path' });
      rec.push(55, `이동 ${move}번째에 목표 상태 123456780을 만났습니다. 거꾸로 따라가면 위와 같은 순서이고, 답은 ${move}이며 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 26, BW = 3 * C + 14, cols = 4;
      let o = '';
      s.boards.forEach((b, k) => {
        const bx = 8 + (k % cols) * (BW + 14), by = 10 + Math.floor(k / cols) * (BW + 22);
        for (let i = 0; i < 9; i++) {
          const ch = b[i], x = bx + (i % 3) * C, y = by + Math.floor(i / 3) * C;
          const cls = ch === '0' ? 'cur' : s.mode === 'path' ? 'path' : 'vis';
          o += `<g class="ac ${cls}"><rect x="${x + 1}" y="${y + 1}" width="${C - 2}" height="${C - 2}" rx="4"/><text x="${x + C / 2}" y="${y + C / 2 + 5}" text-anchor="middle" style="font-size:14px">${ch === '0' ? '' : ch}</text></g>`;
        }
        if (s.mode === 'path') o += `<text class="cn" x="${bx + 1.5 * C}" y="${by + 3 * C + 14}" text-anchor="middle">${k}번째</text>`;
        if (s.mode === 'path' && k < s.boards.length - 1 && (k % cols) < cols - 1) o += `<text x="${bx + 3 * C + 7}" y="${by + 1.5 * C + 5}" text-anchor="middle">→</text>`;
      });
      if (s.more) o += `<text class="cn" x="8" y="${10 + 2 * (BW + 22) + 4}">외 ${s.more}개</text>`;
      const rows = Math.max(1, Math.ceil(s.boards.length / cols));
      return `<svg class="anim-svg" viewBox="0 0 ${16 + cols * (BW + 14)} ${Math.max(2, rows) * (BW + 22) + 20}" role="img" aria-label="퍼즐 상태들">${o}</svg>`;
    },
  };
}
