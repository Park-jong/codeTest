// ───────── 5427 불 ─────────
{
  const MAP = ['##.####', '#......', '#.##.##', '#*..@.#', '#######'], H = MAP.length, W = MAP[0].length;

  SIMS['Main_5427_불'] = {
    summary: `불은 매초 상하좌우 빈칸으로 번지고, 상근이는 매초 한 칸씩 움직입니다. 불이 붙었거나 이번에 붙을 칸으로는 갈 수 없을 때, 건물 밖으로 나가는 가장 빠른 시간을 구합니다(테스트 케이스 여러 개).`,
    idea: `상근이의 BFS를 한 단계(초)씩 진행하되, 새 단계의 첫 칸을 꺼낼 때마다 불 큐를 한 단계 먼저 번지게 합니다. 그러면 상근이가 움직이려는 순간 이미 불이 붙은 칸과 곧 붙을 칸이 모두 '*'로 표시되어 있습니다. 격자 밖으로 한 칸 나가면 그 시간이 답입니다.`,
    input: `1\n${W} ${H}\n${MAP.join('\n')}`,
    output: '5',
    inputNote: `출구는 위쪽 (0,2)와 오른쪽 (1,6) 두 곳입니다. 왼쪽 길은 불이 먼저 막고, 오른쪽 출구로 4칸 이동한 뒤 밖으로 나가 5초가 걸립니다.`,
    ranges: [[16, 18], [44, 91]],
    legend: [['trybad2', '불'], ['cur', '지금 꺼낸 칸'], ['fresh', '이번에 큐에 넣은 칸'], ['vis', '이미 지나간 칸']],
    gen() {
      const m = MAP.map(r => [...r]), dh = [1, -1, 0, 0], dw = [0, 0, -1, 1];
      let s; const fire = [];
      for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) { if (m[i][j] === '@') s = [i, j, 0]; if (m[i][j] === '*') fire.push([i, j, 0]); }
      const q = [s], vis = new Set([`${s[0]},${s[1]}`]);
      const st = { m: m.map(r => r.join('')), vis: [[s[0], s[1]]], cur: null, fresh: [], out: null };
      const rec = recorder();
      let level = -1;
      const vars = () => [['level', level], ['큐', q.map(p => `(${p[0]},${p[1]})`).join(' ') || '비어 있음']];
      rec.push(56, `상근이는 (${s[0]},${s[1]}), 불은 (${fire.map(f => f.join(',').replace(/,0$/, '')).join(') (')})에서 시작합니다.`, st, vars());
      while (q.length) {
        const p = q.shift();
        if (p[2] > level) {
          level++;
          const burned = [];
          while (fire.length && fire[0][2] === level) {
            const f = fire.shift();
            for (let k = 0; k < 4; k++) { const nh = f[0] + dh[k], nw = f[1] + dw[k]; if (nh < 0 || nw < 0 || nh >= H || nw >= W || m[nh][nw] === '*' || m[nh][nw] === '#') continue; m[nh][nw] = '*'; fire.push([nh, nw, level + 1]); burned.push(`(${nh},${nw})`); }
          }
          st.m = m.map(r => r.join('')); st.cur = null; st.fresh = [];
          rec.push(87, `${level}초 단계를 시작하기 전에 불을 한 칸 번지게 합니다: ${burned.join(' ') || '더 번질 곳 없음'}.`, st, vars());
        }
        st.cur = [p[0], p[1]]; st.fresh = [];
        for (let k = 0; k < 4; k++) {
          const nh = p[0] + dh[k], nw = p[1] + dw[k];
          if (nh < 0 || nw < 0 || nh >= H || nw >= W) { st.out = [nh, nw]; rec.push(68, `(${p[0]},${p[1]})에서 한 칸 더 가면 건물 밖입니다. ${level} + 1 = ${level + 1}초에 탈출합니다.`, st, vars()); rec.push(18, `출력 ${level + 1}이 실제 실행 결과와 같습니다.`, st, vars()); return rec.frames; }
          if (vis.has(`${nh},${nw}`) || m[nh][nw] === '*' || m[nh][nw] === '#') continue;
          q.push([nh, nw, level + 1]); vis.add(`${nh},${nw}`); st.vis.push([nh, nw]); st.fresh.push([nh, nw]);
        }
        rec.push(71, `(${p[0]},${p[1]})를 꺼냅니다(${p[2]}초). ${st.fresh.length ? `불도 벽도 아닌 ${st.fresh.map(c => `(${c})`).join(' ')}을 ${level + 1}초 칸으로 넣습니다.` : '갈 수 있는 이웃이 없습니다.'}`, st, vars());
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s, has = (arr, i, j) => arr.some(c => c[0] === i && c[1] === j);
      return gridSvg(H, W, k => {
        const i = Math.floor(k / W), j = k % W, ch = s.m[i][j];
        if (ch === '#') return { cls: 'wall' };
        if (s.cur && s.cur[0] === i && s.cur[1] === j) return { cls: 'cur', t: '@' };
        if (ch === '*') return { cls: 'trybad2', t: '*' };
        if (has(s.fresh, i, j)) return { cls: 'fresh' };
        if (has(s.vis, i, j)) return { cls: 'vis' };
        return {};
      });
    },
  };
}
