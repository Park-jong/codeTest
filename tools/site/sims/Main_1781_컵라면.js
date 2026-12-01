// ───────── 1781 컵라면 ─────────
{
  const PROBS = [[2, 5], [1, 8], [3, 3], [1, 6], [3, 7], [2, 4]], N = PROBS.length; // [데드라인, 컵라면]

  SIMS['Main_1781_컵라면'] = {
    summary: `문제마다 데드라인과 풀면 받는 컵라면 수가 있고, 한 문제를 푸는 데 단위 시간 1이 걸립니다. 데드라인 안에 푼 문제의 컵라면 합이 최대가 되도록 할 때 그 최댓값을 구합니다.`,
    idea: `컵라면이 많은 문제부터 보면서, 데드라인 이하의 빈 시간 중 가장 늦은 칸에 넣습니다. 늦은 칸을 쓰면 앞쪽 칸을 데드라인이 이른 문제에 남겨 둘 수 있기 때문입니다. "t 이하에서 가장 늦은 빈 칸"은 유니온 파인드로 찾고, 칸을 쓰면 그 칸을 바로 앞 칸과 이어 둡니다. 0번 칸에 닿으면 빈 칸이 없는 것입니다.`,
    input: `${N}\n${PROBS.map(p => p.join(' ')).join('\n')}`,
    output: '20',
    inputNote: `데드라인 1인 문제가 두 개(컵라면 8, 6)라 둘 중 하나만 풀 수 있습니다. 컵라면 순서로 칸을 채우면 8, 7, 5를 받습니다.`,
    ranges: [[25, 54]],
    legend: [['cur', '지금 보는 문제'], ['path', '이번에 채운 칸'], ['vis', '채운 칸'], ['trybad2', '빈 칸이 없어 버린 문제']],
    gen() {
      const order = PROBS.map(([d, c], k) => ({ d, c, k })).sort((a, b) => b.c - a.c);
      const set = Array.from({ length: N + 1 }, (_, i) => i), slot = Array(N + 1).fill(null);
      const find = a => set[a] === a ? a : (set[a] = find(set[a]));
      const st = { order, cur: -1, slot, set, filled: -1, fail: [] };
      const rec = recorder();
      let result = 0;
      const vars = () => [['result', result], ['set', set.join(' ')]];
      rec.push(26, `컵라면이 많은 순서로 정렬하면 ${order.map(p => `${p.k + 1}번(${p.c}개, 마감 ${p.d})`).join(', ')}입니다.`, st, vars());
      order.forEach((p, q) => {
        st.cur = q;
        const r = find(p.d);
        if (r === 0) { st.fail.push(q); st.filled = -1; rec.push(51, `${p.k + 1}번(마감 ${p.d}): ${p.d} 이하의 빈 칸을 따라가면 0이라 남은 칸이 없습니다. 이 문제는 버립니다.`, st, vars()); return; }
        slot[r] = p.k; set[r] = find(r - 1); result += p.c; st.filled = r;
        rec.push(31, `${p.k + 1}번(마감 ${p.d}): ${p.d} 이하에서 가장 늦은 빈 칸 ${r}에 넣고 컵라면 ${p.c}개를 받습니다. ${J(`칸 ${r}`, "은/는")} 이제 ${J(set[r], "을/를")} 가리킵니다.`, st, vars());
      });
      st.cur = -1; st.filled = -1;
      rec.push(34, `받을 수 있는 컵라면은 최대 ${result}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 64, X0 = 70;
      let o = `<text class="cap" x="4" y="16">정렬한 문제</text>`;
      s.order.forEach((p, q) => {
        const cls = q === s.cur ? (s.fail.includes(q) ? 'trybad2' : 'cur') : s.fail.includes(q) ? 'trybad2' : q < s.cur || s.cur < 0 && s.slot.includes(p.k) ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${4 + q * 76}" y="26" width="70" height="44" rx="7"/><text x="${39 + q * 76}" y="44" text-anchor="middle" style="font-size:13px">${p.k + 1}번 · ${p.c}개</text><text x="${39 + q * 76}" y="62" text-anchor="middle" style="font-size:12px">마감 ${p.d}</text></g>`;
      });
      o += `<text class="cap" x="4" y="104">시간 칸</text>`;
      for (let t = 0; t <= N; t++) {
        const x = X0 + t * S - S, k = s.slot[t];
        if (t === 0) { o += `<g class="ac blank"><rect x="${X0 - S + 4}" y="116" width="${S - 8}" height="44" rx="7"/><text x="${X0 - S / 2}" y="143" text-anchor="middle" style="font-size:13px">0</text></g>`; continue; }
        o += `<g class="ac ${t === s.filled ? 'path' : k != null ? 'vis' : ''}"><rect x="${x + 4}" y="116" width="${S - 8}" height="44" rx="7"/><text x="${x + S / 2}" y="143" text-anchor="middle" style="font-size:13px">${k != null ? `${k + 1}번` : ''}</text></g>`;
        o += `<text class="cn" x="${x + S / 2}" y="176" text-anchor="middle">${t}${s.set[t] !== t ? ` → ${s.set[t]}` : ''}</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(4 + N * 76, X0 + N * S)} 186" role="img" aria-label="문제와 시간 칸">${o}</svg>`;
    },
  };
}
