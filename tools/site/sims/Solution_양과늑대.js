// ───────── 양과 늑대 ─────────
{
  const INFO = [0, 1, 0, 1, 0, 1, 0], EDGES = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [5, 6]], n = INFO.length;
  const POS = [[250, 40], [160, 110], [340, 110], [160, 180], [340, 180], [160, 250], [160, 320]];
  const KIND = i => INFO[i] ? '늑대' : '양';
  const setTxt = bit => [...Array(n).keys()].filter(i => bit & (1 << i)).join(', ');

  SIMS['Solution_양과늑대'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/92343',
    summary: `이진 트리의 노드마다 양이나 늑대가 한 마리 있습니다. 루트에서 출발해 노드를 방문하면 그곳의 동물이 따라오는데, 늑대 수가 양 수 이상이 되면 양이 모두 잡아먹힙니다. 모을 수 있는 양의 최대 수를 구합니다.`,
    idea: `지금까지 방문한 노드 집합을 비트마스크로 나타냅니다. 집합에 부모가 들어 있고 자신은 아직 없는 노드라면 언제든 갈 수 있으므로, 그런 노드를 하나씩 더해 가며 DFS를 합니다. 늑대가 양 이상이 되면 멈추고, 이미 본 집합이면 다시 보지 않습니다.`,
    call: `new Solution_양과늑대().solution(new int[]{${INFO.join(', ')}}, new int[][]{${EDGES.map(e => `{${e.join(', ')}}`).join(', ')}})`,
    input: `info = [${INFO.join(', ')}]\nedges = [${EDGES.map(e => `[${e.join(', ')}]`).join(', ')}]`,
    output: '3',
    inputNote: `양은 0, 2, 4, 6번에 있습니다. 6번 양은 늑대 세 마리(1, 3, 5번) 밑에 있어서 데려올 수 없습니다.`,
    ranges: [[7, 32]],
    legend: [['done', '모은 노드'], ['path', '이번에 데려온 노드'], ['curn', '가 봤지만 버린 노드'], ['front', '다음에 갈 수 있는 노드']],
    gen() {
      const seen = new Set(), st = { bit: 1, cur: 0, bad: false, sheep: 1, wolf: 0 };
      const rec = recorder();
      let max = 0;
      const vars = () => [['방문 집합', `{${setTxt(st.bit)}}`], ['양 / 늑대', `${st.sheep} / ${st.wolf}`], ['max', max]];
      const f = (bit, sheep, wolf, cur) => {
        Object.assign(st, { bit, cur, sheep, wolf, bad: false });
        if (sheep <= wolf) { st.bad = true; rec.push(17, `${cur}번 늑대까지 가면 양 ${sheep}, 늑대 ${wolf}라 양이 잡아먹힙니다. 이 길은 버립니다.`, st, vars()); return; }
        if (seen.has(bit)) { st.bad = true; rec.push(17, `{${setTxt(bit)}} 집합은 이미 다른 순서로 와 본 적이 있어서 다시 보지 않습니다.`, st, vars()); return; }
        max = Math.max(max, sheep); seen.add(bit);
        rec.push(18, cur === 0 ? `루트 0번에서 양 1마리로 시작합니다.` : `${cur}번 ${KIND(cur)}를 데려와 양 ${sheep}, 늑대 ${wolf}입니다. max = ${max}.`, st, vars());
        for (const [p, c] of EDGES) {
          if (bit & (1 << c) || !(bit & (1 << p))) continue;
          const nb = bit | (1 << c);
          INFO[c] === 0 ? f(nb, sheep + 1, wolf, c) : f(nb, sheep, wolf + 1, c);
        }
      };
      f(1, 1, 0, 0);
      Object.assign(st, { bit: 0, cur: -1, bad: false, sheep: 0, wolf: 0 });
      rec.push(13, `모든 경우를 확인했습니다. 양은 최대 ${max}마리이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, has = i => (s.bit & (1 << i)) !== 0;
      const front = i => !has(i) && EDGES.some(([p, c]) => c === i && has(p));
      const svg = graphSvg(POS, EDGES.map(([u, v]) => ({ u, v, cls: has(u) && has(v) && !(s.bad && v === s.cur) ? 'tree' : '' })), i => ({ label: `${i}`, cls: i === s.cur ? (s.bad ? 'cmp' : 'goal') : has(i) ? 'done' : front(i) ? 'front' : '' }), 350);
      const side = POS.map(([x, y], i) => `<text class="cap" x="${x + 28}" y="${y + 5}" style="font-size:13px${INFO[i] ? ';fill:var(--bad)' : ''}">${KIND(i)}</text>`).join('');
      return svg.replace('</svg>', `${side}</svg>`);
    },
  };
}
