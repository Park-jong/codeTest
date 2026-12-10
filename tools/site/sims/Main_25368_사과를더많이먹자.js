// ───────── 25368 사과를 더 많이 먹자 ─────────
{
  const X = -1, MAP = [[X, X, X, X, X], [1, 1, 0, 0, 1], [X, X, X, 0, X], [X, X, X, 1, X], [X, X, X, X, X]];
  const S1 = [1, 2], S2 = [2, 3];
  const P = (x, y) => `(${x},${y})`;
  const sign = v => v > 0 ? `+${v}` : String(v);

  SIMS['Main_25368_사과를더많이먹자'] = {
    summary: `5×5 보드에 사과(1), 빈칸(0), 장애물(-1)이 있고 두 학생이 서로 다른 빈칸에 섭니다. 첫 번째 학생부터 번갈아 상하좌우로 한 칸씩 움직이고, 사과 칸에 가면 사과를 먹으며, 떠난 칸은 장애물이 됩니다. 움직일 칸이 없으면 차례를 넘기고, 둘 다 못 움직이면 끝납니다. 둘 다 (내 사과 - 상대 사과)를 최대로 하도록 둘 때, 첫 번째 학생이 더 많이 먹으면 1, 아니면 0을 출력합니다.`,
    idea: `보드가 작아 모든 수를 재귀로 따라가는 미니맥스로 풉니다. 값은 (첫 번째 학생 사과 - 두 번째 학생 사과)로 하나만 두고, 첫 번째 학생 차례에는 자식 값 중 최댓값, 두 번째 학생 차례에는 최솟값을 고릅니다. 갈 곳이 없으면 canMove를 끄고 상대에게 넘기며, 둘 다 꺼지면 그때의 점수 차를 돌려줍니다. 시작 상태의 값이 양수면 1입니다.`,
    input: `${MAP.map(r => r.join(' ')).join('\n')}\n${[...S1, ...S2].join(' ')}`,
    output: '1',
    inputNote: `장애물로 길을 좁혀 게임 트리가 작은 보드입니다. 첫 번째 학생은 ${P(...S1)}, 두 번째 학생은 ${P(...S2)}에서 시작합니다. 첫 수로 오른쪽 ${P(1, 3)}에 가면 비기고, 왼쪽 ${P(1, 1)}에 가야 이깁니다.`,
    ranges: [[23, 74]],
    legend: [['path', '방금 값이 정해진 상태'], ['done', '값이 정해진 상태'], ['front', '자식 결과를 기다리는 상태'], ['cur', '학생 위치'], ['pathsoft', '남은 사과'], ['dead', '지나가서 장애물이 된 칸'], ['wall', '장애물']],
    gen() {
      const vis = MAP.map(r => r.map(() => false));
      const pl = [{ x: S1[0], y: S1[1], s: 0, c: true }, { x: S2[0], y: S2[1], s: 0, c: true }];
      vis[S1[0]][S1[1]] = vis[S2[0]][S2[1]] = true;
      const dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];
      const nodes = [], rec = recorder();
      const st = { nodes, cur: -1 };
      const snap = id => Object.assign(st, { cur: id, vis: vis.map(r => r.slice()), p: pl.map(q => [q.x, q.y]), sc: pl.map(q => q.s) });
      const vars = () => [['사과', `1번 ${st.sc[0]}개, 2번 ${st.sc[1]}개`], ['차례', st.cur >= 0 ? `${nodes[st.cur].who}번 학생` : '-']];
      const play = (flag, parent, label) => {
        const id = nodes.length, who = flag ? 2 : 1, me = pl[who - 1];
        nodes.push({ parent, d: parent < 0 ? 0 : nodes[parent].d + 1, who, label, val: null });
        if (!pl[0].c && !pl[1].c) {
          const v = pl[0].s - pl[1].s; nodes[id].val = v; snap(id);
          rec.push(41, `두 학생 모두 움직일 수 없어 끝납니다. 사과 차이는 ${pl[0].s} - ${pl[1].s} = ${sign(v)}입니다.`, st, vars());
          return v;
        }
        let r = flag ? Infinity : -Infinity, moved = false;
        const opts = [];
        for (let i = 0; i < 4; i++) {
          const nx = me.x + dx[i], ny = me.y + dy[i];
          if (nx < 0 || ny < 0 || nx >= 5 || ny >= 5 || vis[nx][ny] || MAP[nx][ny] === -1) continue;
          moved = true;
          me.x = nx; me.y = ny; me.s += MAP[nx][ny]; vis[nx][ny] = true;
          const v = play(!flag, id, `${who}번 → ${P(nx, ny)}${MAP[nx][ny] ? ' 사과' : ''}`);
          opts.push(`${P(nx, ny)} ${sign(v)}`);
          r = flag ? Math.min(v, r) : Math.max(v, r);
          me.x -= dx[i]; me.y -= dy[i]; me.s -= MAP[nx][ny]; vis[nx][ny] = false;
        }
        if (!moved) {
          const c = me.c; me.c = false;
          const v = play(!flag, id, `${who}번 패스`);
          r = flag ? Math.min(v, r) : Math.max(v, r);
          me.c = c;
          nodes[id].val = r; snap(id);
          rec.push(74, `${who}번 학생은 갈 칸이 없어 차례를 넘깁니다. 넘긴 뒤의 값 ${J(sign(r), '이/가')} 이 상태의 값입니다.`, st, vars());
          return r;
        }
        nodes[id].val = r; snap(id);
        rec.push(74, `${who}번 학생 차례: ${opts.join(', ')}${opts.length > 1 ? ` 중 ${who === 1 ? '가장 큰' : '가장 작은'} ${J(sign(r), '을/를')} 고릅니다.` : `. 갈 수 있는 칸이 하나뿐이라 ${sign(r)}입니다.`}`, st, vars());
        return r;
      };
      snap(-1);
      rec.push(23, `첫 번째 학생 ${P(...S1)}, 두 번째 학생 ${P(...S2)}에서 시작합니다. 첫 번째 학생 차례부터 모든 수를 끝까지 따라갑니다.`, st, vars());
      const v = play(false, -1, '시작');
      st.cur = 0; snap(0);
      rec.push(25, `시작 상태의 값이 ${sign(v)}로 0보다 ${v > 0 ? '커서 1' : '크지 않아 0'}을 출력합니다. 실제 실행 결과와 같습니다.`, st, vars());
      // 트리 배치: 잎을 왼쪽부터 놓고 부모는 자식들의 가운데
      const kids = id => nodes.map((n, k) => n.parent === id ? k : -1).filter(k => k >= 0);
      let leaf = 0; const Xs = [];
      const place = id => { const ks = kids(id); if (!ks.length) Xs[id] = leaf++; else { ks.forEach(place); Xs[id] = (Xs[ks[0]] + Xs[ks[ks.length - 1]]) / 2; } };
      place(0);
      rec.frames.forEach(fr => { fr.s.X = Xs; fr.s.shown = fr.s.nodes.length; });
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 36, O = 10;
      let o = `<text class="cap" x="${O}" y="${O + 14}">${s.cur > 0 ? '이 상태의 보드' : '시작 보드'}</text>`;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
        const who = s.p[0][0] === r && s.p[0][1] === c ? '1' : s.p[1][0] === r && s.p[1][1] === c ? '2' : '';
        const cls = who ? 'cur' : MAP[r][c] === -1 ? 'wall' : s.vis[r][c] ? 'dead' : MAP[r][c] === 1 ? 'pathsoft' : '';
        o += `<g class="ac ${cls}"><rect x="${O + c * S + 1.5}" y="${O + 24 + r * S + 1.5}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${O + c * S + S / 2}" y="${O + 24 + r * S + S / 2 + 5}" text-anchor="middle" style="font-size:13px">${who || (MAP[r][c] === 1 && !s.vis[r][c] ? '사과' : '')}</text></g>`;
      }
      const TX = 240, DX = 150, DY = 58, n = s.nodes, cx = k => TX + s.X[k] * DX, cy = k => 30 + n[k].d * DY;
      n.forEach((d, k) => { if (d.parent >= 0) o += `<g class="ae ${d.val != null ? 'tree' : ''}"><line x1="${cx(d.parent)}" y1="${cy(d.parent) + 15}" x2="${cx(k)}" y2="${cy(k) - 15}"/></g>`; });
      n.forEach((d, k) => {
        o += `<g class="an ${k === s.cur ? 'goal' : d.val != null ? 'done' : 'front'}"><circle cx="${cx(k)}" cy="${cy(k)}" r="15"/><text x="${cx(k)}" y="${cy(k) + 5}" text-anchor="middle" style="font-size:12px">${d.val != null ? sign(d.val) : ''}</text></g>`;
        o += `<text class="cn" x="${cx(k) + 20}" y="${cy(k) + 4}">${d.label}</text>`;
      });
      const W = TX + (Math.max(...s.X) + 1) * DX, H = 30 + (Math.max(...n.map(d => d.d)) + 1) * DY;
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(W, 520)} ${Math.max(H, 220)}" role="img" aria-label="보드와 게임 트리">${o}</svg>`;
    },
  };
}
