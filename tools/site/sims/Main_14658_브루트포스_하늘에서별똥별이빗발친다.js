// ───────── 14658 하늘에서 별똥별이 빗발친다 ─────────
{
  const W = 12, H = 10, L = 4, PTS = [[1, 2], [3, 3], [4, 6], [2, 5], [6, 7], [7, 4], [9, 8], [8, 9], [5, 1]];

  SIMS['Main_14658_브루트포스_하늘에서별똥별이빗발친다'] = {
    summary: `N×M 구역에 별똥별 K개가 떨어질 위치가 주어집니다. 한 변이 L인 정사각형 트램펄린을 축에 평행하게 하나 놓으면 그 안(테두리 포함)에 떨어지는 별똥별을 튕겨 낼 수 있습니다. 가장 많이 튕겨 내도록 놓았을 때 지구에 떨어지는 별똥별 수를 구합니다.`,
    idea: `최적의 정사각형은 왼쪽 변이 어떤 별똥별의 x에, 아래 변이 어떤 별똥별의 y에 닿도록 옮길 수 있습니다. 그래서 별똥별을 x로 정렬해 각 별똥별을 왼쪽 변으로 삼고, x가 [x, x + L]인 별똥별만 골라 y 순으로 꺼내며 큐로 "y 폭이 L 이하인 구간"을 유지합니다. 큐 크기의 최댓값이 튕겨 낼 수 있는 최대 개수이고, K에서 빼면 답입니다.`,
    input: `${W} ${H} ${L} ${PTS.length}\n${PTS.map(p => p.join(' ')).join('\n')}`,
    output: '5',
    inputNote: `12×10 구역, 트램펄린 한 변 4, 별똥별 9개입니다.`,
    ranges: [[21, 45]],
    legend: [['vis', '왼쪽 변이 정해진 세로 띠 (x 범위)'], ['path', '그 띠에서 가장 많이 담는 정사각형'], ['cur', '정사각형에 담긴 별똥별']],
    gen() {
      const p = PTS.map(([x, y]) => ({ x, y })).sort((a, b) => a.x - b.x);
      let maxSize = 0, best = null;
      const rec = recorder();
      const st = { strip: null, sq: null, inside: [], best: null };
      const vars = () => [['maxSize', maxSize]];
      rec.push(21, `별똥별 ${PTS.length}개를 x 좌표 순으로 정렬했습니다.`, st, vars());
      for (let i = 0; i < p.length; i++) {
        const sx = p[i].x, ex = sx + L;
        const col = []; for (let j = i; j < p.length && p[j].x <= ex; j++) col.push(p[j]);
        col.sort((a, b) => a.y - b.y);
        const q = []; let bestHere = null;
        for (const c of col) {
          while (q.length && q[0].y + L < c.y) q.shift();
          q.push(c);
          if (!bestHere || q.length > bestHere.n) bestHere = { n: q.length, y: q[0].y, pts: q.slice() };
        }
        const improved = bestHere.n > maxSize;
        maxSize = Math.max(maxSize, bestHere.n);
        if (improved) best = { x: sx, y: bestHere.y, pts: bestHere.pts.map(o => [o.x, o.y]) };
        Object.assign(st, { strip: [sx, ex], sq: [sx, bestHere.y], inside: bestHere.pts.map(o => [o.x, o.y]), best: null });
        rec.push(41, `왼쪽 변 x = ${sx}: x가 ${sx} ~ ${ex}인 별똥별 ${col.length}개를 y 순으로 보며 y 폭 ${L} 이하 구간을 큐로 유지합니다. 가장 많을 때 ${bestHere.n}개(y ${bestHere.y} ~ ${bestHere.y + L})${improved ? `로 maxSize를 갱신합니다` : `라 maxSize ${maxSize}보다 크지 않습니다`}.`, st, vars());
      }
      Object.assign(st, { strip: null, sq: [best.x, best.y], inside: best.pts });
      rec.push(45, `최대 ${maxSize}개를 튕겨 낼 수 있으므로 떨어지는 별똥별은 ${PTS.length} - ${maxSize} = ${PTS.length - maxSize}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 34, OX = 30, OY = 14, X = x => OX + x * U, Y = y => OY + (H - y) * U;
      let o = '';
      for (let x = 0; x <= W; x++) o += `<line x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="${Y(H)}" style="stroke:var(--grid);stroke-width:1"/><text class="cn" x="${X(x)}" y="${Y(0) + 16}" text-anchor="middle">${x}</text>`;
      for (let y = 0; y <= H; y++) o += `<line x1="${X(0)}" y1="${Y(y)}" x2="${X(W)}" y2="${Y(y)}" style="stroke:var(--grid);stroke-width:1"/><text class="cn" x="${X(0) - 8}" y="${Y(y) + 4}" text-anchor="end">${y}</text>`;
      if (s.strip) o += `<rect x="${X(s.strip[0])}" y="${Y(H)}" width="${(Math.min(s.strip[1], W) - s.strip[0]) * U}" height="${H * U}" style="fill:var(--accent-wash);opacity:.7"/>`;
      if (s.sq) { const w = Math.min(s.sq[0] + L, W) - s.sq[0], top = Math.min(s.sq[1] + L, H); o += `<rect x="${X(s.sq[0])}" y="${Y(top)}" width="${w * U}" height="${(top - s.sq[1]) * U}" rx="4" style="fill:var(--hi-wash);stroke:var(--hi);stroke-width:3;opacity:.9"/>`; }
      PTS.forEach(([x, y]) => { const inn = s.inside.some(([a, b]) => a === x && b === y); o += `<g class="an ${inn ? 'cur' : ''}"><circle cx="${X(x)}" cy="${Y(y)}" r="9"/></g>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${X(W) + 16} ${Y(0) + 24}" role="img" aria-label="별똥별 좌표">${o}</svg>`;
    },
  };
}
