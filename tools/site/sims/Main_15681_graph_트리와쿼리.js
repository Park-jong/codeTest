// ───────── 15681 트리와 쿼리 ─────────
{
  const N = 8, R = 3, EDGES = [[3, 1], [3, 5], [1, 2], [1, 4], [5, 6], [6, 7], [6, 8]], Q = [3, 1, 6, 8];
  const POS = [[150, 120], [90, 200], [250, 40], [210, 200], [350, 120], [350, 200], [300, 255], [400, 255]];

  SIMS['Main_15681_graph_트리와쿼리'] = {
    summary: `정점 N개짜리 트리와 루트 R이 주어집니다. 쿼리마다 정점 U가 주어지면, U를 루트로 하는 서브트리에 속한 정점의 수를 출력합니다.`,
    idea: `루트에서 DFS를 한 번 하며 부모를 정하고, 자식 쪽 재귀가 끝날 때마다 그 자식의 서브트리 크기를 자기 크기에 더합니다(처음 크기는 자기 자신 1). 그러면 모든 정점의 서브트리 크기가 미리 구해져 쿼리마다 O(1)로 답할 수 있습니다.`,
    input: `${N} ${R} ${Q.length}\n${EDGES.map(e => e.join(' ')).join('\n')}\n${Q.join('\n')}`,
    output: '8\n3\n3\n1',
    inputNote: `정점 8개, 루트는 3번입니다. 3, 1, 6, 8번의 서브트리 크기를 묻습니다.`,
    ranges: [[25, 73]],
    legend: [['root', '루트'], ['done', '서브트리 크기가 확정된 정점 (배지)'], ['curn', '방금 확정된 정점'], ['tree', '부모 → 자식 간선']],
    gen() {
      const link = Array.from({ length: N + 1 }, () => []);
      EDGES.forEach(([a, b]) => { link[a].push(b); link[b].push(a); });
      const cnt = Array(N + 1).fill(1), par = Array(N + 1).fill(-1), done = Array(N + 1).fill(false);
      const rec = recorder();
      const st = { cnt: [], done: [], par: [], cur: -1, hl: [] };
      const vars = () => [['출력', st.out ? st.out.join(' ') : '-']];
      const snap = (line, msg, cur = -1, hl = []) => { Object.assign(st, { cnt: cnt.slice(), done: done.slice(), par: par.slice(), cur, hl }); rec.push(line, msg, st, vars()); };
      snap(27, `루트 ${R}번에서 DFS를 시작합니다. 모든 정점의 크기는 처음에 1(자기 자신)입니다.`);
      const go = (v, p) => {
        par[v] = p;
        const ch = [];
        for (const n of link[v]) if (n !== p) { ch.push(n); go(n, v); cnt[v] += cnt[n]; }
        done[v] = true;
        snap(p < 0 ? 59 : 70, ch.length ? `${v}번의 자식 ${ch.join(', ')}번 서브트리가 모두 끝났습니다. 크기 1 + ${ch.map(c => cnt[c]).join(' + ')} = ${cnt[v]}.` : `${v}번은 자식이 없는 리프라 크기 1로 끝납니다.`, v, ch);
      };
      go(R, -1);
      st.out = Q.map(q => cnt[q]);
      snap(31, `쿼리 ${Q.join(', ')}번에 미리 구한 크기 ${st.out.join(', ')}${J(st.out[st.out.length - 1], '을/를').slice(-1)} 출력합니다. 실제 실행 결과와 같습니다.`, -1, Q);
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, EDGES.map(([a, b]) => { const [p, c] = s.par[b] === a ? [a, b] : [b, a]; return { u: p - 1, v: c - 1, dir: s.par[c] === p, cls: s.par[c] === p ? 'tree' : '' }; }),
        i => { const v = i + 1; return { label: v, cls: [v === R ? 'root' : '', s.done[v] ? 'done' : '', v === s.cur || (f.line === 31 && s.hl.includes(v)) ? 'curn' : ''].join(' '), badge: s.done[v] ? s.cnt[v] : null }; }, 310);
    },
  };
}
