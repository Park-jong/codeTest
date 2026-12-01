// ───────── 6086 최대 유량 ─────────
{
  const PIPES = [['A', 'B', 3], ['A', 'C', 4], ['B', 'C', 2], ['B', 'Z', 2], ['C', 'D', 3], ['D', 'Z', 4]];
  const NODES = ['A', 'B', 'C', 'Z', 'D'];
  const POS = { A: [50, 150], B: [200, 60], C: [200, 240], D: [340, 240], Z: [450, 150] };

  SIMS['Main_6086_최대유량'] = {
    summary: `알파벳 이름의 지점들을 잇는 양방향 파이프마다 흐를 수 있는 양이 정해져 있을 때, A에서 Z로 흘려보낼 수 있는 최대 유량을 구합니다. 같은 두 지점 사이 파이프가 여러 개면 용량을 합칩니다.`,
    idea: `에드몬드-카프 방식입니다. BFS로 A에서 Z까지 남은 용량이 있는 경로를 찾고, 경로에서 가장 작은 남은 용량만큼 흘린 뒤 역방향 용량을 늘립니다. 경로가 더 없을 때까지 흘린 양의 합이 최대 유량입니다.`,
    input: `${PIPES.length}\n${PIPES.map(p => p.join(' ')).join('\n')}`,
    output: '5',
    inputNote: `Z로 들어오는 파이프는 B–Z(2)와 D–Z(4)이지만, D로 가는 길이 C–D(3) 하나뿐이라 D–Z는 3만 쓸 수 있어 2 + 3 = 5가 최대입니다.`,
    ranges: [[41, 73]],
    legend: [['try', '이번 증가 경로'], ['tree', '물이 흐르는 파이프 (흐름/용량)']],
    gen() {
      const n = NODES.length, idx = Object.fromEntries(NODES.map((v, k) => [v, k]));
      const pipe = Array.from({ length: n }, () => Array(n).fill(0));
      PIPES.forEach(([a, b, c]) => { pipe[idx[a]][idx[b]] += c; pipe[idx[b]][idx[a]] += c; });
      const st = { pipe: pipe.map(r => r.slice()), cur: null };
      const rec = recorder();
      let result = 0;
      const vars = () => [['result', result]];
      rec.push(43, `A에서 Z까지 남은 용량이 있는 경로를 BFS로 찾습니다.`, st, vars());
      const s = idx.A, t = idx.Z;
      for (;;) {
        const par = Array(n).fill(-1), q = [s];
        while (q.length) { const c = q.shift(); for (let i = 0; i < n; i++) if (pipe[c][i] > 0 && par[i] === -1) { par[i] = c; q.push(i); } }
        if (par[t] === -1) break;
        let fl = Infinity; for (let v = t; v !== s; v = par[v]) fl = Math.min(fl, pipe[par[v]][v]);
        const path = []; for (let v = t; v !== s; v = par[v]) { pipe[par[v]][v] -= fl; pipe[v][par[v]] += fl; path.push(NODES[v]); }
        path.push('A'); path.reverse(); result += fl;
        st.pipe = pipe.map(r => r.slice()); st.cur = path;
        rec.push(70, `경로 ${path.join(' → ')}에서 가장 작은 남은 용량 ${fl}만큼 흘립니다. 지금까지 ${result}.`, st, vars());
      }
      st.cur = null;
      rec.push(60, `더 흘릴 경로가 없어 최대 유량은 ${result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, idx = Object.fromEntries(NODES.map((v, k) => [v, k])), pos = NODES.map(v => POS[v]);
      const onCur = (a, b) => s.cur && s.cur.some((c, k) => k && ((s.cur[k - 1] === a && c === b) || (s.cur[k - 1] === b && c === a)));
      return graphSvg(pos, PIPES.map(([a, b, c]) => { const used = Math.abs(s.pipe[idx[b]][idx[a]] - s.pipe[idx[a]][idx[b]]) / 2; return { u: idx[a], v: idx[b], w: `${used}/${c}`, cls: onCur(a, b) ? 'try' : used ? 'tree' : '' }; }),
        i => ({ label: NODES[i], cls: NODES[i] === 'A' || NODES[i] === 'Z' ? 'root' : 'done' }), 300).replace(/width="22"/g, 'width="34"').replace(/x="(\d+(?:\.\d+)?)" y="(\d+(?:\.\d+)?)" width="34"/g, (m, x, y) => `x="${Number(x) - 6}" y="${y}" width="34"`);
    },
  };
}
