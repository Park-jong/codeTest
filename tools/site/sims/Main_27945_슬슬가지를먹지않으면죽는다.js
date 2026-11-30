// ───────── 27945 슬슬 가지를 먹지 않으면 죽는다 ─────────
{
  const N = 5, ED = [[1, 2, 1], [2, 3, 2], [3, 4, 3], [1, 3, 4], [4, 5, 5], [2, 5, 6]];
  const POS = Array.from({ length: N }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [250 + 110 * Math.cos(a), 140 + 110 * Math.sin(a)]; });

  SIMS['Main_27945_슬슬가지를먹지않으면죽는다'] = {
    summary: `학원 N개 사이의 길마다 정확히 t일에만 여는 노점이 있습니다(t는 모두 다름). 모든 학원을 잇도록 길 N−1개를 고르고, 1일차부터 매일 고른 길의 노점에서 먹어야 할 때, 쓰러지는 날 d의 최댓값을 구합니다.`,
    idea: `1일, 2일, 3일 … 노점이 연속으로 이어지는 길들을 최대한 많이 골라야 합니다. 여는 날 순서로 길을 보며(크루스칼처럼) 유니온 파인드로 두 학원을 잇되, 그날이 지금 필요한 날짜가 아니거나 이미 이어진 두 학원을 잇는 길(사이클)이면 거기서 끊깁니다. 끊긴 날이 쓰러지는 날입니다. 나머지 길은 아무렇게나 골라 신장 트리를 완성하면 됩니다.`,
    input: `${N} ${ED.length}\n${ED.map(e => e.join(' ')).join('\n')}`,
    output: '4',
    inputNote: `학원 5개, 길 6개. 4일차에 여는 길(1–3)은 이미 이어진 두 학원을 다시 잇습니다.`,
    ranges: [[30, 62]],
    legend: [['tree', '고른 길 (먹은 날)'], ['try', '지금 보는 길'], ['skip', '고를 수 없는 길']],
    gen() {
      const par = Array.from({ length: N + 1 }, (_, i) => i), find = a => par[a] === a ? a : (par[a] = find(par[a]));
      const st = { pick: [], cur: -1, bad: -1, day: 1, sets: '' };
      const rec = recorder();
      const groups = () => { const g = {}; for (let i = 1; i <= N; i++) (g[find(i)] = g[find(i)] || []).push(i); return Object.values(g).map(x => '{' + x.join(',') + '}').join(' '); };
      const vars = () => [['지금 필요한 날', st.day], ['연결된 학원', groups()]];
      rec.push(32, '1일차부터 시작합니다. 길을 여는 날 순서로 봅니다.', st, vars());
      const order = ED.map((e, k) => k).sort((a, b) => ED[a][2] - ED[b][2]);
      for (const k of order) {
        const [u, v, t] = ED[k]; st.cur = k;
        const ru = find(u), rv = find(v);
        if (ru === rv) { st.bad = k; rec.push(37, `${t}일에 여는 ${u}–${v} 길: 두 학원은 이미 이어져 있어 고르면 사이클이 됩니다. ${st.day}일차에 먹을 곳이 없어 쓰러집니다.`, st, vars()); break; }
        par[rv] = ru;
        if (t !== st.day) { st.bad = k; rec.push(38, `${t}일에 여는 길이라 ${st.day}일차에는 먹을 곳이 없습니다.`, st, vars()); break; }
        st.pick.push(k); st.day++;
        rec.push(39, `${t}일에 여는 ${u}–${v} 길을 고릅니다. ${t}일차를 버텼고, 이제 ${st.day}일차 노점이 필요합니다.`, st, vars());
      }
      st.cur = -1;
      rec.push(41, `쓰러지는 날의 최댓값은 ${st.day}일차입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, ED.map(([u, v, t], k) => ({ u: u - 1, v: v - 1, w: `${t}일`, cls: k === s.bad ? 'skip try' : k === s.cur ? 'try' : s.pick.includes(k) ? 'tree' : '' })), i => ({ label: i + 1, cls: s.pick.some(k => ED[k][0] === i + 1 || ED[k][1] === i + 1) ? 'front' : '' }), 280)
        .replace(/width="22" height="20"/g, 'width="32" height="20" transform="translate(-5 0)"');
    },
  };
}
