// ───────── 32069 가로등 ─────────
{
  const L = 10, A = [1, 4, 8], K = 8;

  SIMS['Main_32069_가로등'] = {
    summary: `수직선 위 0 ~ L 구간 도로에 가로등 N개가 있습니다. 위치 x의 어두운 정도는 가장 가까운 가로등까지의 거리입니다. 정수 위치 0, 1, …, L의 어두운 정도 중 작은 것부터 K개를 차례로 출력합니다.`,
    idea: `L이 매우 커서 모든 위치를 계산할 수 없지만, 필요한 건 작은 값 K개뿐입니다. 가로등 위치를 모두 어두운 정도 0으로 큐에 넣고 다중 시작점 BFS를 하면, 큐에서 나오는 순서가 곧 어두운 정도가 작은 순서입니다. 꺼낸 위치의 양옆을 정도 + 1로 넣고, 이미 꺼낸 위치는 HashSet으로 거르며 K개를 꺼내면 멈춥니다.`,
    input: `${L} ${N()} ${K}\n${A.join(' ')}`,
    output: '0\n0\n0\n1\n1\n1\n1\n1',
    inputNote: `도로 길이 10, 가로등은 1, 4, 8에 있고 작은 값 8개를 구합니다.`,
    ranges: [[19, 39]],
    legend: [['cur', '지금 꺼낸 위치'], ['vis', '어두운 정도가 정해진 위치'], ['front', '큐에 들어 있는 위치'], ['fresh', '가로등']],
    gen() {
      const set = new Set(), q = A.map(x => [x, 0]), dark = Array(L + 1).fill(null), out = [];
      const rec = recorder();
      const st = { dark: dark.slice(), cur: -1, q: [] };
      const vars = () => [['꺼낸 개수', out.length], ['출력', listText(out, 8)]];
      const snap = (line, msg) => { Object.assign(st, { dark: dark.slice(), q: q.map(x => x[0]) }); rec.push(line, msg, st, vars()); };
      snap(26, `가로등 위치 ${A.join(', ')}${J(A[A.length - 1], '을/를').slice(-1)} 어두운 정도 0으로 큐에 넣습니다.`);
      while (q.length && out.length < K) {
        const [i, d] = q.shift();
        if (set.has(i)) { st.cur = i; snap(31, `위치 ${J(i, '은/는')} 이미 꺼낸 적이 있어 건너뜁니다.`); continue; }
        const add = [];
        if (!set.has(i - 1) && i > 0) { q.push([i - 1, d + 1]); add.push(i - 1); }
        if (!set.has(i + 1) && i < L) { q.push([i + 1, d + 1]); add.push(i + 1); }
        out.push(d); set.add(i); dark[i] = d; st.cur = i;
        snap(34, `위치 ${i}의 어두운 정도 ${J(d, '을/를')} 출력합니다.${add.length ? ` 옆 칸 ${add.join(', ')}${J(add[add.length - 1], '을/를').slice(-1)} 정도 ${d + 1}로 큐에 넣습니다.` : ''}`);
      }
      st.cur = -1;
      snap(39, `${K}개를 꺼내 멈춥니다. 출력 ${out.join(' ')}${J(out[out.length - 1], '은/는').slice(-1)} 실제 실행 결과와 같습니다.`);
      return rec.frames;
    },
    draw(f) {
      const s = f.s, vals = s.dark.map(v => v ?? '');
      return arraySvg(vals, { caption: '칸 안 숫자 = 어두운 정도, 아래 = 위치', cls: i => i === s.cur ? 'cur' : s.dark[i] != null ? (A.includes(i) ? 'fresh' : 'vis') : s.q.includes(i) ? 'front' : A.includes(i) ? 'fresh' : '' });
    },
  };
  function N() { return A.length; }
}
