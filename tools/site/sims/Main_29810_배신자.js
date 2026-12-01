// ───────── 29810 배신자 ─────────
{
  const N = 8, BET = 3;
  const LINKS = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 3], [3, 6], [6, 7], [7, 8], [8, 6]];
  const POS = [[60, 70], [150, 150], [260, 150], [330, 60], [400, 140], [300, 210], [410, 275], [190, 275]];

  SIMS['Main_29810_배신자'] = {
    summary: `친구 관계로 이어진 사람들이 한 파를 이룹니다. 배신자는 자기가 속한 파를 자기를 중심으로 쪼개고, 배신자를 포함한 고리가 생기면 그 파에서 쫓겨납니다. 친구 관계와 배신자가 주어질 때 가장 큰 파의 인원수를 구합니다.`,
    idea: `배신자를 뺀 친구 관계로만 유니온 파인드를 돌리면 쪼개진 파들이 나옵니다. 배신자와 잇는 관계는 합치지 않고, 상대가 속한 파에 "배신자와 이어진 관계 수"만 셉니다. 그 수가 정확히 1이면 배신자가 그 파에 들어가 인원이 1 늘고, 2 이상이면 고리가 생겨 쫓겨나므로 그대로입니다. 파마다 크기를 비교해 최댓값을 구합니다.`,
    input: `${N} ${LINKS.length}\n${LINKS.map(l => l.join(' ')).join('\n')}\n${BET}`,
    output: '4',
    inputNote: `배신자는 3번입니다. 3번을 빼면 {1, 2}, {4, 5}, {6, 7, 8} 세 파가 남고, 4·5번 쪽은 3번과 두 번 이어져 고리가 생깁니다.`,
    ranges: [[25, 95]],
    legend: [['root', '배신자'], ['tree', '합친 친구 관계'], ['try', '배신자와 잇는 관계 (파에 개수만 기록)'], ['done', '지금 보는 파']],
    gen() {
      const set = Array.from({ length: N }, (_, i) => i), size = Array(N).fill(1), inc = Array(N).fill(0);
      const find = x => set[x] === x ? x : (set[x] = find(set[x]));
      const bet = BET - 1;
      const merged = [], betEdges = [];
      const rec = recorder();
      const st = {};
      const snap = (o) => Object.assign(st, { merged: merged.slice(), betEdges: betEdges.slice(), group: [], roots: [...Array(N).keys()].map(find) }, o);
      const vars = () => [['가장 큰 파', st.max ?? '-']];
      snap({});
      rec.push(25, `배신자 ${BET}번을 빼고 친구 관계를 하나씩 합칩니다. 배신자와 잇는 관계는 상대의 파에 개수만 셉니다.`, st, vars());
      LINKS.forEach(([a1, b1], k) => {
        const a = a1 - 1, b = b1 - 1, ra = find(a), rb = find(b);
        let msg;
        if (a === bet || b === bet) { const o = a === bet ? rb : ra; inc[o]++; betEdges.push(k); msg = `${a1}-${b1}: 배신자와의 관계라 합치지 않고, ${(a === bet ? b : a) + 1}번이 속한 파의 배신자 관계 수를 ${J(inc[o], '으로/로')} 늘립니다.`; }
        else if (ra === rb) msg = `${a1}-${b1}: 이미 같은 파입니다.`;
        else { set[rb] = ra; size[ra] += size[rb]; inc[ra] += inc[rb]; merged.push(k); msg = `${a1}-${b1}: 두 파를 합칩니다(크기 ${size[ra]}).`; }
        snap({});
        rec.push(a === bet || b === bet ? 48 : 58, msg, st, vars());
      });
      let max = 0;
      const seen = new Set();
      for (let i = 0; i < N; i++) {
        const r = find(i);
        if (seen.has(r)) continue;
        seen.add(r);
        let s = size[r];
        if (i === bet) { max = Math.max(max, s); continue; }
        const plus = inc[r] === 1;
        if (plus) s++;
        max = Math.max(max, s);
        const group = [...Array(N).keys()].filter(j => find(j) === r && j !== bet);
        snap({ group, max });
        rec.push(plus ? 90 : 92, `파 {${group.map(j => j + 1).join(', ')}}: 배신자와 이어진 관계가 ${inc[r]}개라 ${inc[r] === 0 ? '배신자와 상관없이' : plus ? '배신자도 이 파에 들어가' : '고리가 생겨 배신자는 쫓겨나고'} 인원은 ${s}명입니다.`, st, vars());
      }
      snap({ max });
      rec.push(28, `가장 큰 파의 인원은 ${max}명이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const edges = LINKS.map(([a, b], k) => ({ u: a - 1, v: b - 1, cls: s.merged.includes(k) ? 'tree' : s.betEdges.includes(k) ? 'try' : '' }));
      return graphSvg(POS, edges, i => ({ label: i + 1, cls: i === BET - 1 ? 'root' : s.group.includes(i) ? 'done' : '' }), 300);
    },
  };
}
