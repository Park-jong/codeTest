// ───────── 27498 연애 혁명 ─────────
{
  const N = 6;
  const LOVES = [[1, 2, 5, 1], [2, 3, 4, 0], [1, 3, 8, 0], [3, 4, 7, 0], [4, 5, 3, 1], [5, 6, 9, 0], [4, 6, 2, 0], [2, 5, 6, 0], [1, 6, 1, 0]];
  const POS = [[90, 70], [250, 22], [410, 80], [420, 195], [250, 262], [80, 185]];

  SIMS['Main_27498_연애혁명'] = {
    summary: `학생 N명 사이에 애정도가 있는 사랑 관계 M개가 있고, 그중 일부는 이미 성사되었습니다. 성사된 관계는 남기면서, 사랑 관계가 어떤 고리(K각 관계)도 이루지 않도록 일부를 포기시킬 때, 포기한 애정도 합의 최솟값을 구합니다.`,
    idea: `고리가 없게 남기는 것은 신장 트리(모두 연결되어 있으므로)를 고르는 것이고, 포기하는 애정도를 최소로 하려면 남기는 애정도를 최대로 해야 합니다. 그래서 크루스칼을 거꾸로, 큰 것부터 돌립니다. 단, 성사된 관계는 반드시 남겨야 하므로 정렬할 때 맨 앞에 둡니다. 유니온 파인드로 이미 이어진 두 학생 사이의 관계는 버리고, 답은 전체 합 - 남긴 합입니다.`,
    input: `${N} ${LOVES.length}\n${LOVES.map(l => l.join(' ')).join('\n')}`,
    output: '13',
    inputNote: `학생 6명, 관계 9개이고 ♥ 표시한 두 관계(1-2, 4-5)가 이미 성사되었습니다. 이 둘을 먼저 넣고 애정도가 큰 관계부터 고리가 생기지 않게 남깁니다. 성사 여부를 무시하면 4-5 대신 2-5(6)를 남겨 10만 포기하면 되지만, 4-5를 꼭 남겨야 해서 답이 더 커집니다.`,
    ranges: [[28, 57], [59, 74]],
    legend: [['tree', '남긴 관계'], ['skip', '고리가 생겨 포기한 관계'], ['cur', '지금 보는 관계의 두 학생']],
    gen() {
      const set = Array.from({ length: N }, (_, i) => i);
      const find = n => set[n] === n ? n : (set[n] = find(set[n]));
      const loves = LOVES.map(([a, b, c, d], i) => ({ a: a - 1, b: b - 1, c, d, i })).sort((x, y) => x.d === y.d ? y.c - x.c : y.d - x.d);
      const total = LOVES.reduce((s, l) => s + l[2], 0);
      const rec = recorder();
      let sum = 0;
      const st = { kept: [], cut: [], cur: -1 };
      const vars = () => [['남긴 합', sum], ['전체 합', total]];
      rec.push(34, `성사된 관계를 맨 앞에, 나머지는 애정도가 큰 순서로 정렬했습니다: ${loves.map(l => `${l.a + 1}-${l.b + 1}(${l.c}${l.d ? '♥' : ''})`).join(', ')}. 전체 애정도 합은 ${total}입니다.`, st, vars());
      for (const l of loves) {
        const ra = find(l.a), rb = find(l.b);
        const ok = ra !== rb;
        if (ok) { set[rb] = ra; sum += l.c; st.kept = [...st.kept, l.i]; } else st.cut = [...st.cut, l.i];
        st.cur = l.i;
        rec.push(ok ? 53 : 63, ok
          ? `${l.a + 1}-${l.b + 1}(애정도 ${l.c}${l.d ? ', 성사됨' : ''}): 두 학생이 아직 이어져 있지 않아 남깁니다. 남긴 합이 ${J(sum, '이/가')} 됩니다.`
          : `${l.a + 1}-${l.b + 1}(애정도 ${l.c}): 두 학생은 이미 남긴 관계로 이어져 있어, 남기면 고리가 생깁니다. 포기시킵니다.`, st, vars());
      }
      st.cur = -1;
      rec.push(56, `남긴 관계는 ${st.kept.length}개(N - 1)이고 합은 ${sum}입니다. 포기한 애정도 합은 ${total} - ${sum} = ${total - sum}이며, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const curL = s.cur >= 0 ? LOVES[s.cur] : null;
      const edges = LOVES.map(([a, b, c, d], i) => ({ u: a - 1, v: b - 1, w: `${c}${d ? '♥' : ''}`, cls: s.kept.includes(i) ? 'tree' : s.cut.includes(i) ? 'skip' : '' }));
      return graphSvg(POS, edges, i => ({ label: i + 1, cls: curL && (curL[0] - 1 === i || curL[1] - 1 === i) ? 'cur' : '' }), 290);
    },
  };
}
