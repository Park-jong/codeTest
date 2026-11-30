// ───────── 사라지는 발판 ─────────
{
  const B0 = [[1, 1, 1], [1, 1, 0]], A0 = [0, 0], BL0 = [0, 2], MX = 1e6;
  const P = ([r, c]) => `(${r},${c})`;
  const res = v => v > 0 ? `A 승 · ${MX - v}번` : `B 승 · ${MX + v}번`;

  SIMS['Solution_사라지는발판'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/92345',
    summary: `A와 B가 번갈아 상하좌우로 한 칸씩 움직이고, 떠난 발판은 사라집니다. 움직일 곳이 없거나 서 있던 발판이 사라지면 집니다. 이길 수 있는 쪽은 최대한 빨리, 지는 쪽은 최대한 오래 버틸 때 두 캐릭터의 총 이동 횟수를 구합니다.`,
    idea: `모든 수를 DFS로 따라가는 미니맥스입니다. 결과를 A가 이기면 MAX - 깊이, B가 이기면 -MAX + 깊이로 나타내면, A는 이 값을 가장 크게(빨리 이기거나 오래 버팀), B는 가장 작게 고르기만 하면 됩니다. 마지막에 MAX - |값|이 총 이동 횟수입니다.`,
    call: `new Solution_사라지는발판().solution(new int[][]{${B0.map(r => `{${r.join(', ')}}`).join(', ')}}, new int[]{${A0.join(', ')}}, new int[]{${BL0.join(', ')}})`,
    input: `board = [${B0.map(r => `[${r.join(', ')}]`).join(', ')}]\naloc = [${A0.join(', ')}]\nbloc = [${BL0.join(', ')}]`,
    output: '3',
    inputNote: `발판 5개짜리 작은 판입니다. A는 (0,0), B는 (0,2)에서 시작합니다. A가 첫 수를 잘못 두면 지고, 잘 두면 3번 만에 이깁니다.`,
    ranges: [[8, 68]],
    legend: [['path', '지금 보는 상태'], ['done', '결과가 정해진 상태'], ['front', '결과를 기다리는 상태'], ['wall', '발판 없음']],
    gen() {
      const B = B0.map(r => [...r]), a = [...A0], b = [...BL0], dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];
      const nodes = [], st = { nodes, cur: -1, B: B.map(r => [...r]), a: [...a], b: [...b] };
      const rec = recorder();
      const snap = id => { st.cur = id; st.B = B.map(r => [...r]); st.a = [...a]; st.b = [...b]; };
      const vars = d => [['깊이', d], ['차례', d % 2 === 0 ? 'A' : 'B']];
      const g = (d, parent, mv) => {
        const id = nodes.length, f = d % 2 === 0, loc = f ? a : b, who = f ? 'A' : 'B';
        nodes.push({ parent, d, mv, val: null }); snap(id);
        rec.push(17, mv ? `${mv}. 이제 ${who} 차례입니다.` : `A는 ${P(a)}, B는 ${P(b)}에서 시작하고 A 차례입니다.`, st, vars(d));
        const fin = (v, line, why) => { nodes[id].val = v; snap(id); rec.push(line, `${why} → ${res(v)}.`, st, vars(d)); return v; };
        if (!B[loc[0]][loc[1]]) return fin(f ? -MX + d : MX - d, f ? 25 : 27, `${who}가 서 있던 발판이 방금 사라져 ${who}가 집니다`);
        let best = f ? -MX : MX;
        for (let i = 0; i < 4; i++) {
          const nx = dx[i] + loc[0], ny = dy[i] + loc[1];
          if (nx < 0 || ny < 0 || nx >= B.length || ny >= B[0].length || !B[nx][ny]) continue;
          const from = [...loc];
          B[loc[0]][loc[1]] = 0; loc[0] = nx; loc[1] = ny;
          const r = g(d + 1, id, `${who}가 ${P(from)}에서 ${P(loc)}로 이동`);
          loc[0] -= dx[i]; loc[1] -= dy[i]; B[loc[0]][loc[1]] = 1;
          best = f ? Math.max(best, r) : Math.min(best, r);
        }
        if (best === (f ? -MX : MX)) return fin(f ? -MX + d : MX - d, f ? 45 : 64, `${who}가 움직일 칸이 없어 집니다`);
        const kids = nodes.map((n, k) => n.parent === id ? k : -1).filter(k => k >= 0);
        return fin(best, f ? 47 : 66, kids.length > 1 ? `${who}는 ${kids.map(k => res(nodes[k].val)).join(', ')} 중 ${who}에게 가장 좋은 쪽을 고릅니다` : `${who}의 수는 하나뿐입니다`);
      };
      const v = g(0, -1, null);
      st.cur = -1;
      rec.push(11, `최종 값 ${res(v)}. MAX - |값| = ${MX - Math.abs(v)}이 반환값이고, 실제 실행 결과와 같습니다.`, st, [['결과', res(v)]]);
      // 트리 배치: 잎을 왼쪽부터 놓고 부모는 자식들의 가운데
      const kids = id => nodes.map((n, k) => n.parent === id ? k : -1).filter(k => k >= 0);
      let leaf = 0; const X = [];
      const place = id => { const ks = kids(id); if (!ks.length) X[id] = leaf++; else { ks.forEach(place); X[id] = (X[ks[0]] + X[ks[ks.length - 1]]) / 2; } };
      place(0);
      rec.frames.forEach(fr => fr.s.X = X);
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 44, O = 10;
      let o = '';
      for (let r = 0; r < B0.length; r++) for (let c = 0; c < B0[0].length; c++) {
        const isA = s.a[0] === r && s.a[1] === c, isB = s.b[0] === r && s.b[1] === c;
        o += `<g class="ac ${s.B[r][c] ? '' : 'wall'}"><rect x="${O + c * S + 1.5}" y="${O + 30 + r * S + 1.5}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${O + c * S + S / 2}" y="${O + 30 + r * S + S / 2 + 5}" text-anchor="middle">${isA && isB ? 'AB' : isA ? 'A' : isB ? 'B' : ''}</text></g>`;
      }
      o += `<text class="cap" x="${O}" y="${O + 16}">${s.cur >= 0 ? '이 상태의 판' : '시작 판'}</text>`;
      const TX = 190, DX = 110, DY = 64, cx = k => TX + s.X[k] * DX, cy = k => 40 + s.nodes[k].d * DY;
      s.nodes.forEach((n, k) => { if (n.parent >= 0) o += `<g class="ae ${n.val != null ? 'tree' : ''}"><line x1="${cx(n.parent)}" y1="${cy(n.parent) + 16}" x2="${cx(k)}" y2="${cy(k) - 16}"/></g>`; });
      s.nodes.forEach((n, k) => {
        o += `<g class="an ${k === s.cur ? 'goal' : n.val != null ? 'done' : 'front'}"><circle cx="${cx(k)}" cy="${cy(k)}" r="16"/><text x="${cx(k)}" y="${cy(k) + 5}" text-anchor="middle" style="font-size:12px">${n.d % 2 === 0 ? 'A' : 'B'}</text></g>`;
        if (n.val != null) o += `<text class="cn" x="${cx(k) + 22}" y="${cy(k) + 5}" style="${n.val > 0 ? 'fill:var(--accent-ink)' : 'fill:var(--bad)'}">${res(n.val)}</text>`;
      });
      const W = TX + (Math.max(...s.X) + 1) * DX, H = 40 + (Math.max(...s.nodes.map(n => n.d)) + 1) * DY;
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(W, 520)} ${Math.max(H, 150)}" role="img" aria-label="게임 트리">${o}</svg>`;
    },
  };
}
