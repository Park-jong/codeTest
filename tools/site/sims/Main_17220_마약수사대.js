// ───────── 17220 마약수사대 ─────────
{
  const N = 9;
  const EDGES = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['C', 'F'], ['F', 'G'], ['H', 'G'], ['G', 'I']];
  const CATCH = ['B', 'C'];
  const POS = [[60, 150], [170, 70], [170, 230], [290, 90], [410, 60], [290, 240], [400, 200], [470, 130], [470, 260]];
  const id = c => c.charCodeAt(0) - 65;

  SIMS['Main_17220_마약수사대'] = {
    summary: `마약 공급책 N명 사이의 공급 관계(A → B)가 주어집니다. 경찰이 몇 명을 검거하면 그들이 공급하던 관계가 끊기고, 공급원이 모두 끊긴 사람도 더 이상 공급받지 못합니다. 검거 후에도 여전히 마약을 공급받는 공급책의 수를 구합니다(원산지는 공급받는 사람이 아님).`,
    idea: `사람마다 자신에게 공급하는 사람 수(prevCount)를 셉니다. 검거하면 그 사람의 모든 공급 관계를 끊어 받는 사람들의 prevCount를 1씩 줄이고, 0이 된 사람은 더 이상 공급받지 못하니 그 사람의 공급도 연쇄적으로 끊습니다. 끝으로 prevCount가 남아 있고 검거되지 않은 사람을 셉니다.`,
    input: `${N} ${EDGES.length}\n${EDGES.map(e => e.join(' ')).join('\n')}\n${CATCH.length} ${CATCH.join(' ')}`,
    output: '2',
    inputNote: `원산지는 A와 H입니다. B, C를 검거하면 D, E, F는 공급이 끊기지만, G는 H에게서도 받고 있어 G와 I는 계속 공급받습니다.`,
    ranges: [[20, 77]],
    legend: [['root', '원산지 (공급받지 않음)'], ['curn', '검거된 공급책'], ['front', '공급이 끊긴 공급책'], ['done', '여전히 공급받는 공급책'], ['gone', '끊긴 공급 관계']],
    gen() {
      const next = Array.from({ length: N }, () => []), prev = Array(N).fill(0);
      EDGES.forEach(([a, b]) => { next[id(a)].push(id(b)); prev[id(b)]++; });
      const roots = [...Array(N).keys()].filter(i => prev[i] === 0);
      const dead = Array(N).fill(false), caught = Array(N).fill(false), cut = [];
      const rec = recorder();
      const st = {};
      const snap = () => Object.assign(st, { prev: prev.slice(), dead: dead.slice(), caught: caught.slice(), cut: cut.slice(), roots });
      const vars = () => [['prevCount', prev.map((p, i) => `${String.fromCharCode(65 + i)}${p}`).join(' ')]];
      snap();
      rec.push(23, `공급 관계를 그래프로 만들고 사람마다 공급받는 관계 수(prevCount)를 셉니다. 원산지는 ${roots.map(i => String.fromCharCode(65 + i)).join(', ')}입니다.`, st, vars());
      const dec = (p, log) => {
        if (dead[p]) return;
        prev[p]--;
        if (prev[p] === 0) { log.cut.push(String.fromCharCode(65 + p)); dead[p] = true; for (const nx of next[p]) { cut.push([p, nx]); dec(nx, log); } }
        else log.keep.push(`${String.fromCharCode(65 + p)}(남은 공급원 ${prev[p]}명)`);
      };
      for (const c of CATCH) {
        const p = id(c);
        caught[p] = true; dead[p] = true;
        const log = { cut: [], keep: [] };
        for (const nx of next[p]) { cut.push([p, nx]); dec(nx, log); }
        snap();
        rec.push(51, `${c}를 검거해 ${c}의 공급 관계 ${next[p].length}개를 끊습니다.${log.cut.length ? ` ${J(log.cut.join(', '), '은/는')} 공급원이 모두 끊겨, 그들이 하던 공급도 연쇄적으로 끊습니다.` : ''}${log.keep.length ? ` ${J(log.keep.join(', '), '은/는')} 아직 다른 곳에서 공급받습니다.` : ''}`, st, vars());
      }
      const cnt = [...Array(N).keys()].filter(i => prev[i] > 0 && !caught[i]).length;
      snap();
      rec.push(30, `prevCount가 남아 있고 검거되지 않은 사람은 ${[...Array(N).keys()].filter(i => prev[i] > 0 && !caught[i]).map(i => String.fromCharCode(65 + i)).join(', ')}로 ${cnt}명입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const edges = EDGES.map(([a, b]) => ({ u: id(a), v: id(b), dir: true, cls: s.cut.some(([x, y]) => x === id(a) && y === id(b)) ? 'gone' : '' }));
      return graphSvg(POS, edges, i => ({ label: String.fromCharCode(65 + i), cls: s.caught[i] ? 'curn' : s.roots.includes(i) ? 'root' : s.dead[i] || s.prev[i] === 0 ? 'front' : 'done' }), 300);
    },
  };
}
