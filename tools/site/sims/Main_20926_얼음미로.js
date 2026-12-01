// ───────── 20926 얼음 미로 ─────────
{
  const MAP = ['2RR343', 'E23225', '5R2T5R', 'R41254', '31H315'], H = MAP.length, W = MAP[0].length;
  const dw = [1, -1, 0, 0], dh = [0, 0, 1, -1], DN = ['오른쪽', '왼쪽', '아래', '위'];

  SIMS['Main_20926_얼음미로'] = {
    summary: `빙판 미로에서 테라(T)는 한 방향으로 움직이면 바위(R) 앞에서 멈출 때까지 미끄러집니다. 구멍(H)이나 미로 밖으로 나가면 실패이고, 출구(E)에 닿으면 바로 탈출합니다. 빙판마다 미끌 시간(0~9)이 있어 지나간 칸(출발 칸, 출구 칸 제외)의 시간을 더할 때, 탈출하는 최단 시간을 구합니다.`,
    idea: `멈출 수 있는 칸을 정점, "한 방향으로 끝까지 미끄러지기"를 간선(가중치 = 지나간 칸의 미끌 시간 합)으로 보는 다익스트라입니다. 우선순위 큐에서 가장 빠른 위치를 꺼내 네 방향으로 미끄러뜨려 보고, 바위 앞에서 멈추거나 출구에 닿으면 그 위치를 큐에 넣습니다. 구멍·바깥으로 빠지는 방향은 버립니다. 출구를 처음 꺼낼 때의 시간이 답입니다.`,
    input: `${W} ${H}\n${MAP.join('\n')}`,
    output: '7',
    inputNote: `6×5 미로입니다. 테라에서 출구로 곧장 미끄러지는 방향은 없어서, 바위 앞에서 몇 번 멈췄다가 출구로 들어가야 합니다.`,
    ranges: [[32, 33], [38, 87]],
    legend: [['cur', '지금 꺼낸 위치'], ['fresh', '이번에 큐에 넣은 멈춤 위치'], ['vis', '꺼낸 적 있는 위치 (아래 = 시간)'], ['wall', '바위'], ['dead', '구멍'], ['path', '출구']],
    gen() {
      let sh = 0, sw = 0;
      MAP.forEach((r, i) => [...r].forEach((c, j) => { if (c === 'T') { sh = i; sw = j; } }));
      const slide = (h, w, t, d) => {
        while (true) {
          const nw = w + dw[d], nh = h + dh[d];
          if (nw < 0 || nh < 0 || nw >= W || nh >= H) return { fail: '미로 밖으로 떨어집니다' };
          const c = MAP[nh][nw];
          if (c >= '0' && c <= '9') t += +c;
          else if (c === 'E') return { h: nh, w: nw, t };
          else if (c === 'R') return { h, w, t };
          else if (c === 'H') return { fail: '구멍에 빠집니다' };
          w = nw; h = nh;
        }
      };
      const vis = MAP.map(r => [...r].map(() => false)), best = MAP.map(r => [...r].map(() => null));
      vis[sh][sw] = true;
      let pq = [{ h: sh, w: sw, t: 0 }];
      const rec = recorder();
      const st = { cur: null, pushed: [], best: best.map(r => r.slice()) };
      const vars = () => [['꺼낸 위치', st.cur ? `(${st.cur[0] + 1}, ${st.cur[1] + 1})` : '-'], ['시간', st.t ?? 0], ['큐', st.q || '-']];
      const qs = () => pq.slice().sort((a, b) => a.t - b.t).map(p => `(${p.h + 1},${p.w + 1}):${p.t}`).join(' ') || '비어 있음';
      st.q = qs();
      rec.push(40, `테라의 위치 ${J(`(${sh + 1}, ${sw + 1})`, '을/를')} 시간 0으로 우선순위 큐에 넣습니다.`, st, vars());
      let ans = -1;
      while (pq.length) {
        pq.sort((a, b) => a.t - b.t);
        const c = pq.shift();
        if (MAP[c.h][c.w] === 'E') {
          Object.assign(st, { cur: [c.h, c.w], pushed: [], t: c.t, q: qs() });
          rec.push(46, `큐에서 출구 ${J(`(${c.h + 1}, ${c.w + 1})`, '을/를')} 꺼냈습니다(시간 ${c.t}). 다익스트라라 이 시간이 최단입니다.`, st, vars());
          ans = c.t; break;
        }
        vis[c.h][c.w] = true;
        if (best[c.h][c.w] == null) best[c.h][c.w] = c.t;
        const notes = [], pushed = [];
        for (let d = 0; d < 4; d++) {
          const r = slide(c.h, c.w, c.t, d);
          if (r.fail) { notes.push(`${DN[d]}: ${r.fail}`); continue; }
          if (r.h === c.h && r.w === c.w) { notes.push(`${DN[d]}: 바로 바위라 못 움직입니다`); continue; }
          if (vis[r.h][r.w]) { notes.push(`${DN[d]}: ${J(`(${r.h + 1}, ${r.w + 1})`, '은/는')} 이미 꺼낸 위치입니다`); continue; }
          pq.push(r); pushed.push([r.h, r.w]);
          notes.push(`${DN[d]}: ${MAP[r.h][r.w] === 'E' ? '출구' : `(${r.h + 1}, ${r.w + 1})`}에서 멈춤, 시간 ${r.t}`);
        }
        Object.assign(st, { cur: [c.h, c.w], pushed, best: best.map(r => r.slice()), t: c.t, q: qs() });
        rec.push(58, `큐에서 가장 빠른 ${J(`(${c.h + 1}, ${c.w + 1})`, '을/를')} 꺼내(시간 ${c.t}) 네 방향으로 미끄러집니다. ${notes.join(' / ')}.`, st, vars());
      }
      Object.assign(st, { pushed: [] });
      rec.push(33, ans < 0 ? `출구에 닿을 수 없어 -1입니다.` : `최단 탈출 시간은 ${ans}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(H, W, k => {
        const r = Math.floor(k / W), c = k % W, ch = MAP[r][c];
        const is = p => p && p[0] === r && p[1] === c;
        const on = a => a.some(([x, y]) => x === r && y === c);
        let cls = ch === 'R' ? 'wall' : ch === 'H' ? 'dead' : ch === 'E' ? 'path' : '';
        if (is(s.cur)) cls = 'cur'; else if (on(s.pushed)) cls = 'fresh'; else if (s.best[r][c] != null && ch !== 'E') cls = 'vis';
        return { cls, t: ch, sub: s.best[r][c] != null ? `t${s.best[r][c]}` : null };
      });
    },
  };
}
