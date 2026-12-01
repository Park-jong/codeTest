// ───────── 31477 양갈래 구하기 ─────────
{
  const N = 7, VINES = [[1, 2, 5], [1, 3, 2], [2, 4, 1], [2, 5, 3], [3, 6, 4], [4, 7, 2]];
  const POS = [[250, 40], [150, 110], [370, 110], [90, 190], [210, 190], [370, 190], [90, 270]];

  SIMS['Main_31477_양갈래구하기'] = {
    summary: `방들이 덩굴로 이어진 트리이고, 양갈래는 1번 방에 있습니다. 독은 1번을 뺀 잎(덩굴이 하나뿐인 방)에서 퍼질 때, 독이 1번 방까지 오지 못하도록 덩굴을 자르는 두께 합의 최솟값을 구합니다.`,
    idea: `1번을 루트로 두면, 어떤 방의 아래쪽(자식 쪽)에서 오는 독을 막는 최소 비용은 "그 방과 부모를 잇는 덩굴 하나를 자르기"와 "자식들을 막는 비용의 합" 중 작은 값입니다(잎은 덩굴을 자를 수밖에 없습니다). 잎부터 위로 올라가며 이 값을 구하고, 루트의 자식 값들을 더하면 답입니다.`,
    input: `${N}\n${VINES.map(v => v.join(' ')).join('\n')}`,
    output: '6',
    inputNote: `잎은 5, 6, 7번 방입니다. 4번은 아래 덩굴(2)보다 위 덩굴(1)을 자르는 게 싸고, 3번도 위 덩굴(2)이 아래(4)보다 쌉니다.`,
    ranges: [[28, 83]],
    legend: [['cur', '지금 계산하는 방'], ['done', '계산을 마친 방 (위 = 막는 최소 비용)'], ['try', '자르기로 한 덩굴']],
    gen() {
      const adj = Array.from({ length: N + 1 }, () => []);
      VINES.forEach(([a, b, v]) => { adj[a].push([b, v]); adj[b].push([a, v]); });
      const par = Array(N + 1).fill(0), up = Array(N + 1).fill(0), kids = Array.from({ length: N + 1 }, () => []);
      const q0 = [1], seen = new Set([1]);
      while (q0.length) { const u = q0.shift(); for (const [v, w] of adj[u]) if (!seen.has(v)) { seen.add(v); par[v] = u; up[v] = w; kids[u].push(v); q0.push(v); } }
      const cost = Array(N + 1).fill(null), cnt = kids.map(k => k.length), sum = Array(N + 1).fill(0), cut = [];
      const st = { cost: cost.slice(), cur: 0, cut: [] };
      const rec = recorder();
      const vars = () => [['1번 방까지 오는 비용 합', sum[1]]];
      rec.push(48, `1번을 루트로 부모와 자식을 정합니다. 잎 ${[...Array(N).keys()].map(i => i + 1).filter(i => i > 1 && !kids[i].length).join(', ')}번부터 위로 올라갑니다.`, st, vars());
      const q = [...Array(N).keys()].map(i => i + 1).filter(i => i > 1 && !cnt[i]);
      while (q.length) {
        const u = q.shift(); if (u === 1) break;
        const useKids = sum[u] > 0 && sum[u] < up[u];
        cost[u] = useKids ? sum[u] : up[u];
        if (useKids) { /* 자식 쪽에서 이미 자름 */ } else { const ks = []; const stack = [u]; while (stack.length) { const x = stack.pop(); kids[x].forEach(c => { ks.push(c); stack.push(c); }); } for (let i = cut.length - 1; i >= 0; i--) if (ks.includes(cut[i])) cut.splice(i, 1); cut.push(u); }
        sum[par[u]] += cost[u];
        st.cost = cost.slice(); st.cur = u; st.cut = cut.slice();
        rec.push(76, kids[u].length ? `${u}번 방: 위 덩굴 ${up[u]} vs 자식들을 막는 합 ${sum[u]} → ${useKids ? '자식 쪽에서 막는 게' : '위 덩굴을 자르는 게'} 싸서 ${cost[u]}.` : `${u}번 방(잎): 위 덩굴 ${J(up[u], "을/를")} 자를 수밖에 없습니다.`, st, vars());
        if (--cnt[par[u]] === 0) q.push(par[u]);
      }
      st.cur = 0;
      rec.push(82, `1번 방의 자식들을 막는 비용을 더하면 ${sum[1]}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, VINES.map(([a, b, v]) => ({ u: a - 1, v: b - 1, w: v, cls: s.cut.includes(b) ? 'try' : '' })),
        i => ({ label: `${i + 1}`, cls: i === 0 ? 'root' : i + 1 === s.cur ? 'cur' : s.cost[i + 1] != null ? 'done' : 'front', badge: s.cost[i + 1] != null ? `${s.cost[i + 1]}` : null }), 300);
    },
  };
}
