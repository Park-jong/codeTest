// ───────── 2317 결혼식 ─────────
{
  const LIONS = [50, 30, 60, 40], PEOPLE = [20, 45, 70, 35], N = LIONS.length + PEOPLE.length, K = LIONS.length;

  SIMS['Main_2317_결혼식'] = {
    summary: `N명이 한 줄로 서는 기차놀이에서 인접한 두 사람의 키 차이 합을 최소로 만들려고 합니다. 그중 K명인 사자 가족은 주어진 서열 순서를 지켜야 하고, 나머지 사람들은 아무 데나 설 수 있습니다. 키 차이 합의 최솟값을 구합니다.`,
    idea: `사자들은 순서가 고정이므로 그들끼리의 키 차이 합은 반드시 듭니다. 나머지 사람들은 키 순서대로 늘어세워 어딘가에 끼우면, 사자들의 키 범위 안에 있는 사람은 오르내리는 구간 사이에 끼워 비용 없이 넣을 수 있습니다. 문제는 사자보다 더 작은 최솟값과 더 큰 최댓값뿐입니다. 최솟값까지 내려갔다 오는 비용은 두 사자 사이에 끼우면 2 × (둘 중 작은 키 - 최솟값), 맨 앞이나 맨 뒤에 붙이면 (그 사자 키 - 최솟값)이고, 최댓값도 똑같이 계산해 가장 싼 곳을 고릅니다.`,
    input: `${N} ${K}\n${LIONS.join('\n')}\n${PEOPLE.join('\n')}`,
    output: '110',
    inputNote: `사자 4마리(50, 30, 60, 40)와 다른 사람 4명(20, 45, 70, 35)입니다. 45와 35는 사자 키 범위(30~60) 안이라 공짜로 끼울 수 있고, 20과 70을 어디에 둘지만 정하면 됩니다.`,
    ranges: [[39, 87]],
    legend: [['cur', '사자 (순서 고정)'], ['path', '가장 싸게 끼우는 위치']],
    gen() {
      const lionMin = Math.min(...LIONS), lionMax = Math.max(...LIONS), min = Math.min(...PEOPLE), max = Math.max(...PEOPLE);
      const rec = recorder();
      let sum = 0;
      const st = { phase: 0, pick: null, cand: '' };
      const vars = () => [['subSum', sum]];
      for (let i = 1; i < K; i++) sum += Math.abs(LIONS[i] - LIONS[i - 1]);
      rec.push(57, `사자들은 순서가 정해져 있어 그들끼리의 차이 ${LIONS.slice(1).map((v, i) => `|${LIONS[i]} - ${v}|`).join(' + ')} = ${sum}은 반드시 듭니다. 다른 사람 중 사자 키 범위(${lionMin}~${lionMax}) 안의 사람은 사이에 끼워 넣어도 합이 늘지 않습니다.`, st, vars());
      const pick = (val, isMin) => {
        const cands = [];
        for (let i = 1; i < K; i++) cands.push({ at: i - 0.5, cost: isMin ? 2 * (Math.min(LIONS[i], LIONS[i - 1]) - val) : 2 * (val - Math.max(LIONS[i], LIONS[i - 1])), name: `${LIONS[i - 1]}과 ${LIONS[i]} 사이` });
        cands.push({ at: K - 0.5, cost: Math.abs(LIONS[K - 1] - val), name: '맨 뒤' });
        cands.push({ at: -0.5, cost: Math.abs(LIONS[0] - val), name: '맨 앞' });
        let best = cands[0];
        cands.forEach(c => { if (c.cost < best.cost) best = c; });
        return { cands, best };
      };
      if (min < lionMin) {
        const r = pick(min, true);
        sum += r.best.cost;
        Object.assign(st, { phase: 1, pick: { val: min, at: r.best.at } });
        rec.push(59, `가장 작은 사람 ${min}은 사자보다 작습니다. 끼울 위치별 비용: ${r.cands.map(c => `${c.name} ${c.cost}`).join(', ')}. 가장 싼 ${r.best.name}(${r.best.cost})에 넣습니다.`.replace(/(\d+)과 /g, (m, d) => J(d, '과/와') + ' '), st, vars());
      } else {
        rec.push(48, `가장 작은 사람 ${min}도 사자 키 범위 안이라 추가 비용이 없습니다.`, st, vars());
      }
      if (max > lionMax) {
        const r = pick(max, false);
        sum += r.best.cost;
        Object.assign(st, { phase: 2, pick2: { val: max, at: r.best.at } });
        rec.push(62, `가장 큰 사람 ${max}은 사자보다 큽니다. 끼울 위치별 비용: ${r.cands.map(c => `${c.name} ${c.cost}`).join(', ')}. 가장 싼 ${r.best.name}(${r.best.cost})에 넣습니다.`.replace(/(\d+)과 /g, (m, d) => J(d, '과/와') + ' '), st, vars());
      } else {
        rec.push(51, `가장 큰 사람 ${max}도 사자 키 범위 안이라 추가 비용이 없습니다.`, st, vars());
      }
      rec.push(64, `키 차이 합의 최솟값은 ${sum}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X0 = 70, GX = 90, Y = v => 230 - (v - 10) * 3, R = 16;
      const min = Math.min(...PEOPLE), max = Math.max(...PEOPLE);
      let o = '';
      [[min, '다른 사람 최솟값'], [max, '다른 사람 최댓값']].forEach(([v, t]) => { o += `<line x1="20" y1="${Y(v)}" x2="${X0 + K * GX}" y2="${Y(v)}" style="stroke:var(--hi);stroke-dasharray:5 4"/><text class="cn" x="${X0 + K * GX + 10}" y="${v === min ? Y(v) + 16 : Y(v) - 6}" text-anchor="end">${t} ${v}</text>`; });
      const pts = LIONS.map((v, i) => [X0 + i * GX, Y(v)]);
      // 끼운 사람을 포함한 실제 줄
      const line = LIONS.map((v, i) => ({ x: i, v }));
      [s.pick, s.pick2].forEach(p => { if (p) line.push({ x: p.at, v: p.val }); });
      line.sort((a, b) => a.x - b.x);
      o += `<polyline points="${line.map(p => `${X0 + p.x * GX},${Y(p.v)}`).join(' ')}" style="fill:none;stroke:var(--accent);stroke-width:2.5"/>`;
      pts.forEach(([x, y], i) => { o += `<g class="ac cur"><rect x="${x - R}" y="${y - R}" width="${2 * R}" height="${2 * R}" rx="${R}"/><text x="${x}" y="${y + 5}" text-anchor="middle" style="font-size:13px">${LIONS[i]}</text></g><text class="cn" x="${x}" y="${Y(10) + 18}" text-anchor="middle">사자 ${i + 1}</text>`; });
      [s.pick, s.pick2].forEach(p => { if (p) { const x = X0 + p.at * GX, y = Y(p.val); o += `<g class="ac path"><rect x="${x - R}" y="${y - R}" width="${2 * R}" height="${2 * R}" rx="${R}"/><text x="${x}" y="${y + 5}" text-anchor="middle" style="font-size:13px">${p.val}</text></g>`; } });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + K * GX + 20} ${Y(10) + 26}" role="img" aria-label="키 그래프">${o}</svg>`;
    },
  };
}
