// ───────── 19598 최소 회의실 개수 ─────────
{
  const MEET = [[3, 6], [0, 5], [5, 9], [1, 3], [6, 8], [2, 7]], N = MEET.length;

  SIMS['Main_19598_최소회의실개수'] = {
    summary: `회의 N개의 시작 시각과 끝 시각이 주어집니다. 한 회의실에서는 한 번에 한 회의만 할 수 있고, 회의가 끝나는 시각에 바로 다음 회의를 시작할 수 있습니다. 모든 회의를 하는 데 필요한 회의실의 최소 개수를 구합니다.`,
    idea: `회의를 시작 시각 순으로 꺼내고, 진행 중인 회의들의 끝 시각을 최소 힙에 넣어 둡니다. 새 회의가 시작할 때 이미 끝난(끝 시각 ≤ 시작 시각) 회의를 힙에서 모두 빼고, 새 회의의 끝 시각을 넣습니다. 그때 힙의 크기가 동시에 쓰는 회의실 수이고, 그 최댓값이 답입니다.`,
    input: `${N}\n${MEET.map(m => m.join(' ')).join('\n')}`,
    output: '3',
    inputNote: `회의 6개입니다. 시작 순으로 보면 시각 2에 세 회의가 겹치고, 그 뒤로는 끝나는 회의와 시작하는 회의가 맞물려 세 개를 넘지 않습니다.`,
    ranges: [[24, 40]],
    legend: [['cur', '지금 시작하는 회의'], ['path', '진행 중인 회의 (힙에 있음)'], ['dead', '끝난 회의']],
    gen() {
      const order = MEET.map((m, i) => ({ s: m[0], e: m[1], i })).sort((a, b) => a.s - b.s);
      const rec = recorder();
      let heap = [], max = 0;
      const st = { cur: -1, active: [], ended: [], idx: [] };
      const vars = () => [['힙(끝 시각)', heap.length ? heap.map(h => h.e).sort((a, b) => a - b).join(', ') : '-'], ['maxRoomCount', max]];
      rec.push(25, `회의를 시작 시각 순으로 꺼냅니다: ${order.map(o => `[${o.s}, ${o.e}]`).join(' ')}.`, st, vars());
      const ended = [];
      for (const m of order) {
        heap.sort((a, b) => a.e - b.e);
        const out = [];
        while (heap.length && heap[0].e <= m.s) { const h = heap.shift(); out.push(h); ended.push(h.i); }
        heap.push(m);
        const improved = heap.length > max;
        max = Math.max(max, heap.length);
        Object.assign(st, { cur: m.i, active: heap.map(h => h.i), ended: ended.slice() });
        rec.push(38, `회의 [${m.s}, ${m.e}] 시작: ${out.length ? `끝 시각이 ${m.s} 이하인 ${J(out.map(h => `[${h.s}, ${h.e}]`).join(', '), '을/를')} 힙에서 빼고, ` : ''}끝 시각 ${m.e}을 넣습니다. 지금 회의실 ${heap.length}개를 씁니다.${improved ? ` 최댓값을 ${J(max, '으로/로')} 바꿉니다.` : ''}`.replace(`끝 시각 ${m.e}을`, `끝 시각 ${J(m.e, '을/를')}`), st, vars());
      }
      Object.assign(st, { cur: -1 });
      rec.push(31, `동시에 가장 많이 쓴 회의실 수는 ${max}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X0 = 70, U = 44, RH = 32, Y0 = 26, T = Math.max(...MEET.map(m => m[1]));
      let o = '';
      for (let t = 0; t <= T; t++) o += `<line x1="${X0 + t * U}" y1="${Y0 - 4}" x2="${X0 + t * U}" y2="${Y0 + N * RH}" style="stroke:var(--line);stroke-dasharray:2 4"/><text class="cn" x="${X0 + t * U}" y="${Y0 - 8}" text-anchor="middle">${t}</text>`;
      MEET.forEach(([a, b], i) => {
        const y = Y0 + i * RH;
        const cls = i === s.cur ? 'cur' : s.active.includes(i) ? 'path' : s.ended.includes(i) ? 'dead' : '';
        o += `<text class="cap" x="6" y="${y + RH / 2 + 3}" style="font-size:12px">회의 ${i + 1}</text>`;
        o += `<g class="ac ${cls}"><rect x="${X0 + a * U + 2}" y="${y + 4}" width="${(b - a) * U - 4}" height="${RH - 8}" rx="6"/><text x="${X0 + (a + b) / 2 * U}" y="${y + RH / 2 + 4}" text-anchor="middle" style="font-size:12px">${a}~${b}</text></g>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + T * U + 20} ${Y0 + N * RH + 8}" role="img" aria-label="회의 시간표">${o}</svg>`;
    },
  };
}
