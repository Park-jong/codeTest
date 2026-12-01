// ───────── 7511 소셜 네트워킹 어플리케이션 ─────────
{
  const N = 7, FR = [[0, 1], [2, 3], [1, 4], [3, 5], [4, 0]], Q = [[0, 4], [1, 2], [2, 5], [6, 3]];
  const POS = [[70, 80], [190, 60], [300, 200], [420, 140], [130, 200], [420, 260], [250, 280]];

  SIMS['Main_7511_소셜네트워킹어플리케이션'] = {
    summary: `사용자 n명(0 ~ n-1)과 친구 관계 k개가 주어집니다. 친구의 친구를 따라 이어지면 서로 연결된 것으로 볼 때, 질문 m개마다 두 사용자가 연결되어 있으면 1, 아니면 0을 출력합니다. 시나리오가 여러 개이고 시나리오마다 "Scenario 번호:"를 먼저 출력합니다.`,
    idea: `친구 관계마다 두 사람을 유니온 파인드로 같은 집합에 합칩니다. 질문에서는 두 사람의 대표(findSet)가 같은지만 보면 됩니다. 경로 압축 덕분에 질문 하나가 거의 O(1)입니다.`,
    input: `1\n${N}\n${FR.length}\n${FR.map(f => f.join(' ')).join('\n')}\n${Q.length}\n${Q.map(q => q.join(' ')).join('\n')}`,
    output: 'Scenario 1:\n1\n0\n1\n0',
    inputNote: `시나리오 1개, 사용자 7명입니다. 친구 관계로 {0, 1, 4}, {2, 3, 5}, {6} 세 무리가 생깁니다.`,
    ranges: [[13, 57]],
    legend: [['tree', '친구 관계'], ['curn', '지금 보는 두 사람']],
    gen() {
      const set = Array.from({ length: N }, (_, i) => i);
      const find = x => set[x] === x ? x : (set[x] = find(set[x]));
      const root = x => { while (set[x] !== x) x = set[x]; return x; };
      const rec = recorder(), out = [];
      const st = { shown: 0, hl: [], badge: [] };
      const vars = () => [['출력', listText(out, 6)]];
      const snap = (line, msg, hl = []) => { Object.assign(st, { hl, badge: Array.from({ length: N }, (_, i) => root(i)) }); rec.push(line, msg, st, vars()); };
      snap(17, `사용자 ${N}명이 각자 자기 집합으로 시작합니다. 배지는 대표 번호입니다.`);
      FR.forEach(([a, b], k) => {
        const ra = find(a), rb = find(b); st.shown = k + 1;
        if (ra !== rb) set[rb] = set[ra];
        snap(22, `${a}번과 ${b}번이 친구입니다. ${ra === rb ? '이미 같은 집합이라 그대로 둡니다.' : `${b}번 쪽 대표 ${J(rb, '을/를')} ${a}번 쪽 대표 ${ra} 아래로 합칩니다.`}`, [a, b]);
      });
      for (const [a, b] of Q) {
        const r = find(a) === find(b) ? 1 : 0; out.push(r);
        snap(29, `질문 ${a}, ${b}: 대표가 ${find(a)}, ${J(find(b), '으로')}${r ? ' 같아 1' : ' 달라 0'}을 출력합니다.`, [a, b]);
      }
      snap(35, `"Scenario 1:" 뒤에 ${out.join(', ')}${J(out[out.length - 1], '을/를').slice(-1)} 한 줄씩 출력하고, 실제 실행 결과와 같습니다.`);
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, FR.slice(0, s.shown).map(([a, b]) => ({ u: a, v: b, cls: 'tree' })), i => ({ label: i, cls: s.hl.includes(i) ? 'curn' : '', badge: s.badge[i] }), 310);
    },
  };
}
