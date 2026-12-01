// ───────── 1905 상자 쌓기 ─────────
{
  const LX = 8, LY = 6, BOXES = [[4, 3, 2, 0, 0], [3, 2, 4, 5, 0], [5, 2, 1, 2, 2], [2, 2, 2, 4, 1], [3, 3, 1, 0, 3]], N = BOXES.length;

  SIMS['Main_1905_상자쌓기'] = {
    summary: `창고 바닥의 정해진 위치(px, py)에 가로 lx, 세로 ly, 높이 lz인 상자를 들어온 순서대로 쌓습니다(회전 불가). 모두 쌓았을 때 가장 높은 곳의 높이를 구합니다.`,
    idea: `새 상자는 바닥 넓이가 겹치는 이전 상자들 중 가장 높은 윗면 위에 놓입니다. 그래서 상자마다 앞의 모든 상자와 바닥 사각형이 겹치는지(동서남북 경계 비교) 확인하고, 겹치는 상자의 윗면 높이 중 최댓값에 자기 높이를 더해 윗면 높이로 저장합니다. 그 값들의 최댓값이 답입니다.`,
    input: `${LX} ${LY} ${N}\n${BOXES.map(b => b.join(' ')).join('\n')}`,
    output: '6',
    inputNote: `위에서 내려다본 창고(8×6)에 상자 5개를 쌓습니다. 4번 상자는 2번, 3번 상자에 함께 걸쳐서 둘 중 높은 2번 상자 위에 놓입니다.`,
    ranges: [[32, 53]],
    legend: [['cur', '지금 쌓는 상자'], ['path', '겹치는 상자 중 가장 높은 것'], ['fresh', '겹치는 다른 상자'], ['vis', '이미 쌓은 상자']],
    gen() {
      const boxes = BOXES.map(([lx, ly, lz, px, py]) => ({ w: px, s: py, e: px + lx - 1, n: py + ly - 1, h: lz }));
      const rec = recorder();
      let max = 0;
      const st = { k: -1, tops: [], over: [], best: -1 };
      const vars = () => [['상자', st.k < 0 ? '-' : `${st.k + 1}번`], ['maxHeight', max]];
      rec.push(33, `위에서 내려다본 창고입니다. 상자를 들어온 순서대로 쌓으며, 칸 숫자는 그 위치에서 가장 위에 있는 상자의 윗면 높이입니다.`, st, vars());
      const tops = [];
      boxes.forEach((b, i) => {
        let prev = 0, best = -1;
        const over = [];
        for (let j = 0; j < i; j++) {
          const c = boxes[j];
          if (c.e < b.w || c.w > b.e || c.n < b.s || c.s > b.n) continue;
          over.push(j);
          if (c.h > prev) { prev = c.h; best = j; }
        }
        const lz = b.h;
        b.h += prev;
        max = Math.max(max, b.h);
        tops.push(b.h);
        Object.assign(st, { k: i, tops: tops.slice(), over, best });
        rec.push(42, `${i + 1}번 상자(높이 ${lz}): ${over.length ? `바닥이 ${over.map(j => `${j + 1}번(윗면 ${boxes[j].h})`).join(', ')} 상자와 겹쳐 가장 높은 ${best + 1}번 위에 놓입니다` : '겹치는 상자가 없어 바닥에 놓입니다'}. 윗면 높이는 ${prev} + ${lz} = ${b.h}입니다.`, st, vars());
      });
      Object.assign(st, { k: -1, over: [], best: -1 });
      rec.push(45, `모든 상자를 쌓았습니다. 가장 높은 곳은 ${max}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      // 칸마다 가장 위에 있는(나중에 쌓인) 상자 번호
      return gridSvg(LY, LX, k => {
        const row = Math.floor(k / LX), x = k % LX, y = LY - 1 - row;
        let top = -1;
        for (let i = 0; i < s.tops.length; i++) { const [lx, ly, , px, py] = BOXES[i]; if (x >= px && x < px + lx && y >= py && y < py + ly) top = i; }
        if (top < 0) return { cls: '', t: '' };
        const cls = top === s.k ? 'cur' : top === s.best ? 'path' : s.over.includes(top) ? 'fresh' : 'vis';
        return { cls, t: s.tops[top], corner: `${top + 1}번` };
      });
    },
  };
}
