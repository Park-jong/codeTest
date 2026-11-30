// ───────── 32936 타임머신 ─────────
{
  const N = 6, A = 3, B = 4, CC = 5, ED = [[1, 2], [2, 3], [3, 5], [5, 6], [4, 6]];
  const POS = [[40, 120], [150, 60], [265, 60], [300, 230], [380, 60], [470, 150]];

  SIMS['Main_32936_타임머신'] = {
    summary: `간선마다 1의 시간이 걸리는 방향 그래프에서, a번 정점의 타임머신을 타면 b번 정점으로 가면서 시간이 c만큼 되돌아갑니다(횟수 제한 없음). 1번에서 N번까지 도착 시간의 최솟값을 구하고, 갈 수 없으면 x, 무한히 작게 만들 수 있으면 -inf를 출력합니다.`,
    idea: `타임머신을 쓰는지만 다르므로 BFS 두 번이면 됩니다: 1번에서의 거리 d1과 b번에서의 거리 dB. 타임머신 없이 가는 시간은 d1[N], 한 번 쓰면 d1[a] − c + dB[N]입니다. 그런데 b에서 a로 c보다 짧게 돌아올 수 있으면(dB[a] < c) 타임머신을 탈 때마다 시간이 줄어드는 순환이 생기므로, 거기서 N에 갈 수만 있으면 -inf입니다.`,
    input: `${N} ${ED.length} ${A} ${B} ${CC}\n${ED.map(e => e.join(' ')).join('\n')}`,
    output: '-2',
    inputNote: `정점 6개, 간선 5개. 3번 정점의 타임머신은 4번으로 가며 시간을 5 되돌립니다.`,
    ranges: [[33, 59]],
    legend: [['done', 'BFS로 거리를 구한 정점'], ['curn', 'BFS 시작점'], ['try', '타임머신'], ['tree', '가장 빠른 경로']],
    gen() {
      const adj = Array.from({ length: N + 1 }, () => []); ED.forEach(([u, v]) => adj[u].push(v));
      const bfs = s => { const d = Array(N + 1).fill(Infinity); d[s] = 0; const q = [s], layers = [[s]]; while (q.length) { const u = q.shift(); for (const v of adj[u]) if (d[v] === Infinity) { d[v] = d[u] + 1; q.push(v); (layers[d[v]] = layers[d[v]] || []).push(v); } } return { d, layers }; };
      const one = bfs(1), fromB = bfs(B);
      const st = { d: Array(N + 1).fill(Infinity), src: 1, which: 'd1', path: [], tm: false, ans: null };
      const rec = recorder();
      const show = v => v === Infinity ? '∞' : v;
      const vars = () => [['d1 (1번에서)', one.d.slice(1).map(show).join(' ')], ['dB (b번에서)', st.which === 'dB' || st.ans != null ? fromB.d.slice(1).map(show).join(' ') : '-'], ['답', st.ans ?? '-']];
      one.layers.forEach((layer, k) => { layer.forEach(v => { st.d[v] = k; }); rec.push(k ? 56 : 45, k ? `1번에서 거리 ${k}인 정점: ${layer.join(', ')}` : '1번 정점에서 BFS를 시작합니다 (d1).', st, vars()); });
      st.d = Array(N + 1).fill(Infinity); st.src = B; st.which = 'dB';
      fromB.layers.forEach((layer, k) => { layer.forEach(v => { st.d[v] = k; }); rec.push(k ? 56 : 45, k ? `${B}번에서 거리 ${k}인 정점: ${layer.join(', ')}` : `타임머신이 도착하는 ${B}번 정점에서 BFS를 한 번 더 합니다 (dB).`, st, vars()); });
      st.tm = true;
      rec.push(37, `${B}번에서 ${A}번(타임머신)으로 ${fromB.d[A] === Infinity ? '돌아올 수 없으므로' : `${fromB.d[A]}만에 돌아올 수 있지만 c = ${CC} 이상이라`} 시간이 끝없이 줄어드는 순환은 없습니다.`, st, vars());
      const direct = one.d[N], viaTM = one.d[A] - CC + fromB.d[N];
      st.ans = Math.min(direct, viaTM); st.path = viaTM < direct ? [[1, 2], [2, 3], [4, 6]] : [];
      rec.push(38, `그냥 가면 d1[${N}] = ${direct}, 타임머신을 쓰면 d1[${A}] − ${CC} + dB[${N}] = ${one.d[A]} − ${CC} + ${fromB.d[N]} = ${viaTM}. 더 작은 ${st.ans}가 답이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const onP = (u, v) => s.path.some(([a, b]) => a === u && b === v);
      let svg = graphSvg(POS, ED.map(([u, v]) => ({ u: u - 1, v: v - 1, dir: true, cls: onP(u, v) ? 'tree' : '' })), i => ({ label: i + 1, cls: [s.d[i + 1] < Infinity ? 'done' : '', i + 1 === s.src ? 'curn' : ''].join(' '), badge: s.d[i + 1] < Infinity ? s.d[i + 1] : null }), 300);
      const [x1, y1] = POS[A - 1], [x2, y2] = POS[B - 1];
      const tmLine = `<g class="ae ${s.tm || s.path.length ? 'try' : ''}"><path d="M${x1 + 6},${y1 + 20} Q${x1 + 60},${(y1 + y2) / 2} ${x2 - 4},${y2 - 22}" fill="none" stroke-dasharray="7 5" marker-end="url(#aarr)"/><text class="w" x="${(x1 + x2) / 2 + 48}" y="${(y1 + y2) / 2 + 4}" text-anchor="middle">타임머신 −${CC}</text></g>`;
      return svg.replace('</defs>', '</defs>' + tmLine);
    },
  };
}
