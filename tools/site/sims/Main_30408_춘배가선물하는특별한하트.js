// ───────── 30408 춘배가 선물하는 특별한 하트 ─────────
{
  const NN = 45, M = 6;

  SIMS['Main_30408_춘배가선물하는특별한하트'] = {
    summary: `N그램 하트를 반으로 나누고(홀수면 ⌊A/2⌋와 ⌊A/2⌋+1) 둘 중 하나를 버리는 일을 반복합니다. 남은 하트를 정확히 M그램으로 만들 수 있는지 판단합니다(N ≤ 10¹⁸).`,
    idea: `한 번 나눌 때마다 무게가 절반이 되고, 같은 깊이에서 나올 수 있는 무게는 많아야 연속한 두 값뿐입니다. 그래서 BFS로 나올 수 있는 무게를 넓혀도 상태가 깊이마다 2개 정도라 O(log N)입니다. 이미 본 무게는 Set으로 거르고, M보다 작아진 무게는 다시 커질 수 없으니 버립니다.`,
    input: `${NN} ${M}`,
    output: 'YES',
    inputNote: `45그램에서 6그램을 만들 수 있는지 봅니다. 45 → 22·23 → 11·12 → 5·6처럼 깊이마다 이웃한 두 값만 나옵니다.`,
    ranges: [[18, 19], [22, 44]],
    legend: [['cur', '지금 꺼낸 무게'], ['vis', '큐에 넣은 무게'], ['dead', 'M보다 작아 버린 무게'], ['path', '목표 무게 M']],
    gen() {
      const seen = new Set([NN]);
      const nodes = [{ v: NN, d: 0, st: 'vis' }];
      const q = [NN];
      const depth = new Map([[NN, 0]]);
      const rec = recorder();
      const st = { nodes: nodes.map(n => ({ ...n })), cur: -1 };
      const vars = () => [['큐', q.join(', ') || '비어 있음']];
      rec.push(26, `${NN}그램을 큐에 넣고 BFS를 시작합니다.`, st, vars());
      let ok = false;
      while (q.length) {
        const cur = q.shift();
        if (cur === M) { Object.assign(st, { cur, nodes: nodes.map(n => ({ ...n, st: n.v === M ? 'path' : n.st })) }); rec.push(30, `큐에서 ${M}그램을 꺼냈습니다. 만들 수 있으므로 YES입니다.`, st, vars()); ok = true; break; }
        const n1 = cur >> 1, n2 = (cur >> 1) + cur % 2;
        const notes = [];
        for (const v of [n1, n2]) {
          if (seen.has(v)) { notes.push(`${v}은 이미 봤습니다`); continue; }
          if (v < M) { nodes.push({ v, d: depth.get(cur) + 1, st: 'dead' }); seen.add(v); notes.push(`${v}은 ${M}보다 작아 버립니다`); continue; }
          seen.add(v); q.push(v); depth.set(v, depth.get(cur) + 1); nodes.push({ v, d: depth.get(cur) + 1, st: 'vis' }); notes.push(`${v}을 큐에 넣습니다`);
        }
        Object.assign(st, { cur, nodes: nodes.map(n => ({ ...n })) });
        rec.push(34, `${cur}그램을 꺼내 ${cur % 2 ? `${J(n1, '과/와')} ${J(n2, '으로/로')}` : `${n1} 두 개로`} 나눕니다. ${[...new Set(notes)].join(', ')}.`.replace(/(\d+)(은|을|과) /g, (m, d, p) => `${J(d, p === '은' ? '은/는' : p === '을' ? '을/를' : '과/와')} `), st, vars());
      }
      if (!ok) rec.push(37, `큐가 비었습니다. ${M}그램을 만들 수 없어 NO입니다.`, st, vars());
      rec.push(19, `결과는 ${ok ? 'YES' : 'NO'}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, RH = 56, W = 70;
      const byD = {};
      s.nodes.forEach(n => { (byD[n.d] = byD[n.d] || []).push(n); });
      const D = Math.max(...s.nodes.map(n => n.d));
      let o = '';
      Object.entries(byD).forEach(([d, arr]) => {
        const y = 14 + d * RH;
        o += `<text class="cn" x="6" y="${y + 24}">${d}번 나눔</text>`;
        arr.forEach((n, k) => { const x = 90 + k * (W + 12); const cls = n.v === s.cur ? 'cur' : n.st; o += `<g class="ac ${cls}"><rect x="${x}" y="${y}" width="${W}" height="36" rx="8"/><text x="${x + W / 2}" y="${y + 24}" text-anchor="middle">${n.v}g</text></g>`; });
      });
      return `<svg class="anim-svg" viewBox="0 0 ${90 + 3 * (W + 12)} ${14 + (D + 1) * RH}" role="img" aria-label="나눌 수 있는 무게">${o}</svg>`;
    },
  };
}
