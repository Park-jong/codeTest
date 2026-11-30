// ───────── 32955 이상한 격자 ─────────
{
  const CA = 1, CB = 2, CC = 3, CD = 1, PTS = [[0, 1], [2, 4], [5, 0], [6, 3]];

  SIMS['Main_32955_이상한격자'] = {
    summary: `격자에서 x가 줄어드는 쪽으로 한 칸 가면 A, 늘어나는 쪽은 B, y가 줄어드는 쪽은 C, 늘어나는 쪽은 D만큼 체력이 듭니다. 흩어진 N명이 한 점에 모일 때 체력 합의 최솟값을 구합니다.`,
    idea: `가로 이동과 세로 이동은 서로 영향을 주지 않으므로 x좌표와 y좌표를 따로 풉니다. 한 축에서 모이는 위치 t를 가장 왼쪽부터 오른쪽으로 한 칸씩 옮기면, t보다 오른쪽 사람들의 비용은 (그 수 × A)만큼 줄고 왼쪽 사람들의 비용은 (그 수 × B)만큼 늡니다. 정렬해 두고 포인터로 그 수를 세면서 비용의 최솟값을 찾고, 두 축의 최솟값을 더합니다.`,
    input: `${PTS.length} ${CA} ${CB} ${CC} ${CD}\n${PTS.map(p => p.join(' ')).join('\n')}`,
    output: '19',
    inputNote: `4명, A=1·B=2·C=3·D=1. x 방향은 왼쪽으로 가는 게 싸고, y 방향은 위(+)로 가는 게 쌉니다.`,
    ranges: [[29, 53]],
    legend: [['cur', '지금 보는 모임 위치 t'], ['vis', '계산한 비용'], ['path', '최소 비용']],
    gen() {
      const axes = [{ name: 'x', vals: PTS.map(p => p[0]).sort((a, b) => a - b), dec: CA, inc: CB, cost: {}, best: null }, { name: 'y', vals: PTS.map(p => p[1]).sort((a, b) => a - b), dec: CC, inc: CD, cost: {}, best: null }];
      const st = { axes, ax: 0, t: null, done: false };
      const rec = recorder();
      const vars = calc => [['x 최소', axes[0].best ?? '-'], ['y 최소', axes[1].best ?? '-'], ['계산', calc || '-']];
      rec.push(30, `x좌표(${axes[0].vals.join(', ')})와 y좌표(${axes[1].vals.join(', ')})를 각각 정렬해 따로 계산합니다.`, st, vars());
      axes.forEach((a, ai) => {
        st.ax = ai;
        for (let t = a.vals[0]; t <= a.vals.at(-1); t++) {
          const hi = a.vals.filter(v => v > t), lo = a.vals.filter(v => v < t);
          const c = hi.reduce((s, v) => s + (v - t) * a.dec, 0) + lo.reduce((s, v) => s + (t - v) * a.inc, 0);
          a.cost[t] = c; st.t = t; const better = a.best == null || c < a.best; if (better) a.best = c;
          rec.push(50, `${a.name} = ${t}에 모이면: 더 큰 쪽 ${hi.length}명은 줄어드는 방향(칸당 ${a.dec}), 더 작은 쪽 ${lo.length}명은 늘어나는 방향(칸당 ${a.inc})으로 와서 ${c}.${better ? ' 지금까지 최소.' : ''}`, st, vars(`${hi.map(v => `(${v}−${t})×${a.dec}`).concat(lo.map(v => `(${t}−${v})×${a.inc}`)).join(' + ') || '0'} = ${c}`));
        }
      });
      st.t = null; st.done = true;
      rec.push(34, `x 방향 최소 ${axes[0].best} + y 방향 최소 ${axes[1].best} = ${axes[0].best + axes[1].best}. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 46, X0 = 60;
      let o = '';
      s.axes.forEach((a, ai) => {
        const y0 = 10 + ai * 190, lo = a.vals[0], hi = a.vals.at(-1), maxC = Math.max(...Object.values(a.cost), 1), active = ai === s.ax && !s.done;
        o += `<text class="cap${active || s.done ? '' : ' faded'}" x="6" y="${y0 + 16}">${a.name}축</text><text class="cn" x="6" y="${y0 + 32}">− 방향 ${a.dec} · + 방향 ${a.inc}</text>`;
        for (let t = lo; t <= hi; t++) {
          const x = X0 + (t - lo) * U, c = a.cost[t];
          if (c != null) {
            const h = Math.max(3, c / Math.max(maxC, 24) * 66), isMin = c === a.best && (s.done || ai < s.ax || (active && t <= s.t));
            o += `<g class="ac ${t === s.t && active ? 'cur' : isMin && (s.done || ai < s.ax) ? 'path' : 'vis'}"><rect x="${x + 8}" y="${y0 + 120 - h}" width="${U - 16}" height="${h}" rx="4"/></g><text class="cn" x="${x + U / 2}" y="${y0 + 116 - h}" text-anchor="middle">${c}</text>`;
          }
          o += `<text class="cn" x="${x + U / 2}" y="${y0 + 170}" text-anchor="middle">${t}</text>`;
        }
        o += `<line class="gridl" x1="${X0}" y1="${y0 + 128}" x2="${X0 + (hi - lo + 1) * U}" y2="${y0 + 128}"/>`;
        a.vals.forEach((v, k) => { const dup = a.vals.slice(0, k).filter(w => w === v).length; o += `<circle class="sensor" cx="${X0 + (v - lo) * U + U / 2}" cy="${y0 + 142 + dup * 12}" r="6"/>`; });
        if (active && s.t != null) o += `<text class="mk strong" x="${X0 + (s.t - lo) * U + U / 2}" y="${y0 + 186}" text-anchor="middle">▲ t</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + 8 * U} 392" role="img" aria-label="축별 모임 비용">${o}</svg>`;
    },
  };
}
