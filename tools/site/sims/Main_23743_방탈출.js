// ───────── 23743 방탈출 ─────────
{
  const N = 4, WARPS = [[1, 2, 3], [2, 3, 1], [3, 4, 5], [1, 4, 2]], EXIT = [4, 6, 2, 7];
  const POS = [[110, 70], [380, 70], [380, 240], [110, 240]];

  SIMS['Main_23743_방탈출'] = {
    summary: `방 N개마다 친구가 한 명씩 있습니다. 두 방을 잇는 워프(설치 시간 c)나 방에서 바로 나가는 비상탈출구(설치 시간 t)를 설치해, 모든 친구가 나갈 수 있게 하는 최소 총 설치 시간을 구합니다.`,
    idea: `처음에는 모든 방에 비상탈출구를 단다고 보고 합을 구합니다. 워프를 싼 것부터 보면서 두 방이 다른 묶음이면, 두 묶음의 탈출구 중 비싼 쪽을 떼고 워프를 다는 게 이득일 때만 합칩니다. 묶음마다 가장 싼 탈출구 시간을 유니온 파인드의 대표에 들고 다닙니다(가상의 "출구" 정점을 둔 최소 신장 트리와 같습니다).`,
    input: `${N} ${WARPS.length}\n${WARPS.map(w => w.join(' ')).join('\n')}\n${EXIT.join(' ')}`,
    output: '8',
    inputNote: `방 4개, 워프 4개. 비상탈출구 시간은 4, 6, 2, 7이라 처음 합은 19입니다. 탈출구는 3번 방에만 남기고 나머지는 워프로 이어 8이 됩니다.`,
    ranges: [[33, 81]],
    legend: [['try', '지금 보는 워프'], ['tree', '설치한 워프'], ['path', '비상탈출구를 남긴 방 (위 = 탈출구 시간)']],
    gen() {
      const par = Array.from({ length: N + 1 }, (_, i) => i), minE = [0, ...EXIT];
      const find = a => par[a] === a ? a : (par[a] = find(par[a]));
      const order = WARPS.map((w, k) => ({ a: w[0], b: w[1], c: w[2], k })).sort((x, y) => x.c - y.c);
      let sum = EXIT.reduce((x, y) => x + y, 0);
      const st = { cur: -1, used: [], skip: [], keep: [1, 2, 3, 4] };
      const keepers = () => [...new Set([...Array(N).keys()].map(i => find(i + 1)))].map(r => { const g = [...Array(N).keys()].map(i => i + 1).filter(i => find(i) === r); return g.reduce((x, y) => EXIT[y - 1] < EXIT[x - 1] ? y : x); });
      const rec = recorder();
      const vars = () => [['sum', sum]];
      rec.push(37, `먼저 모든 방에 비상탈출구를 단다고 하면 ${EXIT.join(' + ')} = ${sum}입니다. 워프를 설치 시간 순서로 정렬해 하나씩 봅니다.`, st, vars());
      order.forEach(w => {
        st.cur = w.k;
        const ra = find(w.a), rb = find(w.b);
        if (ra === rb) { st.skip.push(w.k); rec.push(41, `${w.a}–${w.b} 워프(${w.c}): 이미 같은 묶음이라 필요 없습니다.`, st, vars()); return; }
        const ea = minE[ra], eb = minE[rb];
        if (ea + eb >= Math.min(ea, eb) + w.c) {
          par[rb] = ra; minE[ra] = minE[rb] = Math.min(ea, eb); sum += Math.min(ea, eb) + w.c - (ea + eb);
          st.used.push(w.k); st.keep = keepers();
          rec.push(71, `${w.a}–${w.b} 워프(${w.c}): 탈출구 ${ea}, ${eb} 중 비싼 ${J(Math.max(ea, eb), "을/를")} 떼고 워프를 달면 ${ea + eb} → ${Math.min(ea, eb) + w.c}로 줄어 합칩니다. sum = ${sum}.`, st, vars());
        } else { st.skip.push(w.k); rec.push(73, `${w.a}–${w.b} 워프(${w.c}): 워프를 달면 ${Math.min(ea, eb) + w.c}로 지금 ${ea + eb}보다 비싸서 달지 않습니다.`, st, vars()); }
      });
      st.cur = -1;
      rec.push(44, `비상탈출구는 ${st.keep.join(', ')}번 방에만 남고, 최소 시간 ${sum}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, WARPS.map(([a, b, c], k) => ({ u: a - 1, v: b - 1, w: c, cls: k === s.cur ? 'try' : s.used.includes(k) ? 'tree' : s.skip.includes(k) ? 'skip' : '' })),
        i => ({ label: `${i + 1}`, cls: s.keep.includes(i + 1) ? 'goal' : 'done', badge: `${EXIT[i]}` }), 310);
    },
  };
}
