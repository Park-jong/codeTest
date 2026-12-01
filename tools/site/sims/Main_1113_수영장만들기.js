// ───────── 1113 수영장 만들기 ─────────
{
  const MAP = ['333333', '312313', '311323', '333313', '333323'], N = MAP.length, M = MAP[0].length;

  SIMS['Main_1113_수영장만들기'] = {
    summary: `칸마다 높이(1~9)가 적힌 땅에 물을 부어 수영장을 만듭니다. 물은 더 낮은 쪽으로 흐르고, 땅 바깥으로 이어지면 모두 흘러 나갑니다. 가둘 수 있는 물의 양(칸마다 채워진 높이의 합)을 구합니다.`,
    idea: `물 높이를 1부터 9까지 올려 가며, 그 높이보다 낮은 칸에서 BFS로 "그 높이보다 낮은 칸들"이 이어진 구역을 찾습니다. 구역이 가장자리에 닿거나 이미 물이 새는 칸에 닿으면 물이 빠지는 곳으로 표시하고, 아니면 구역 전체를 그 높이까지 채우며 채운 양을 더합니다.`,
    input: `${N} ${M}\n${MAP.join('\n')}`,
    output: '9',
    inputNote: `왼쪽 웅덩이는 높이 3까지 물이 찹니다. 오른쪽 웅덩이는 아래 가장자리 칸이 높이 2라서 2까지만 차고, 3이 되면 물이 넘쳐 나갑니다.`,
    ranges: [[34, 85]],
    legend: [['cur', '이번에 채운 구역'], ['trybad2', '이번 높이에서 물이 새는 칸'], ['vis', '물이 찬 칸 (아래 숫자 = 물 깊이)']],
    gen() {
      const area = MAP.map(r => [...r].map(Number)), bad = MAP.map(r => [...r].map(() => false));
      const st = { area: area.map(r => r.slice()), cur: [], bad: [], h: 0 };
      const rec = recorder();
      let sum = 0;
      const vars = () => [['물 높이', st.h || '-'], ['sum', sum]];
      rec.push(35, `물 높이를 1부터 올려 가며 가장자리가 아닌 칸 중 그 높이보다 낮은 칸을 찾습니다.`, st, vars());
      const D = [[0, 1], [0, -1], [1, 0], [-1, 0]];
      for (let h = 1; h < 10; h++) {
      const leaks = [];
      for (let i = 1; i < N - 1; i++) for (let j = 1; j < M - 1; j++) {
        if (area[i][j] >= h || bad[i][j]) continue;
        const seen = new Set([i * M + j]), q = [[i, j]], cells = [[i, j]];
        let leak = null;
        out: while (q.length) {
          const [x, y] = q.shift();
          for (const [dx, dy] of D) {
            const nx = x + dx, ny = y + dy;
            if (seen.has(nx * M + ny)) continue;
            if (area[nx][ny] < h) {
              if (nx === 0 || nx === N - 1 || ny === 0 || ny === M - 1 || bad[nx][ny]) { leak = [nx, ny]; break out; }
              seen.add(nx * M + ny); q.push([nx, ny]); cells.push([nx, ny]);
            }
          }
        }
        st.h = h;
        if (leak) { bad[i][j] = true; leaks.push([i, j, leak]); continue; }
        let add = 0;
        cells.forEach(([x, y]) => { add += h - area[x][y]; area[x][y] = h; });
        sum += add;
        Object.assign(st, { area: area.map(r => r.slice()), cur: cells, bad: [] });
        rec.push(47, `높이 ${h}: (${i + 1}, ${j + 1})에서 이어진 낮은 칸 ${cells.length}개가 더 높은 벽에 둘러싸여 있습니다. 모두 높이 ${h}까지 채워 물 ${add}만큼을 더합니다.`, st, vars());
      }
      if (leaks.length) {
        const edge = leaks.filter(([, , [x, y]]) => x === 0 || x === N - 1 || y === 0 || y === M - 1).map(([i, j]) => `(${i + 1}, ${j + 1})`);
        Object.assign(st, { h, area: area.map(r => r.slice()), cur: [], bad: leaks.map(([i, j]) => [i, j]) });
        rec.push(74, `높이 ${h}: 낮은 칸 ${leaks.length}개에서 물이 빠집니다. ${edge.join(', ')}에서 시작한 BFS는 가장자리에 닿았고${leaks.length > edge.length ? ', 나머지는 이미 물이 새는 칸과 이어져 있습니다' : ''}. 이 칸들은 물이 새는 칸으로 표시해 다음 높이부터 건너뜁니다.`, st, vars());
      }
      }
      Object.assign(st, { cur: [], bad: [], h: 9 });
      rec.push(53, `높이 5부터는 남은 칸이 모두 물이 새는 칸이라 더 채울 곳이 없습니다. 높이 9까지 확인을 마쳤습니다. 가둔 물의 양은 ${sum}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(N, M, k => {
        const r = Math.floor(k / M), c = k % M, v = s.area[r][c], w = v - +MAP[r][c];
        const on = a => a.some(([x, y]) => x === r && y === c);
        return { cls: on(s.cur) ? 'cur' : on(s.bad) ? 'trybad2' : w > 0 ? 'vis' : '', t: v, sub: w > 0 ? `물 ${w}` : null };
      });
    },
  };
}
