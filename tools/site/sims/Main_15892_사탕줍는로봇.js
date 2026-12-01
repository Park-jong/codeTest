// ───────── 15892 사탕 줍는 로봇 ─────────
{
  const N = 5, HALLS = [[1, 2, 4], [1, 3, 3], [2, 3, 2], [2, 4, 3], [3, 4, 1], [3, 5, 2], [4, 5, 4]];
  const POS = [[50, 150], [200, 50], [200, 250], [350, 80], [450, 220]];

  SIMS['Main_15892_사탕줍는로봇'] = {
    summary: `방과 양방향 복도로 된 집에서, 복도마다 사탕이 몇 개씩 있습니다. 로봇은 복도를 지날 때 사탕을 하나씩 주우며 사탕이 남은 복도만 지날 수 있을 때, 1번 방에서 n번 방까지 보낼 수 있는 로봇의 최대 수를 구합니다.`,
    idea: `복도의 사탕 수가 그 복도를 지날 수 있는 로봇 수, 즉 용량인 최대 유량 문제입니다(양방향이라 두 방향 모두 용량 c). BFS로 증가 경로를 찾아 경로에서 가장 작은 남은 용량만큼 로봇을 보내고, 역방향 용량을 늘리는 것을 경로가 없을 때까지 반복합니다.`,
    input: `${N} ${HALLS.length}\n${HALLS.map(h => h.join(' ')).join('\n')}`,
    output: '6',
    inputNote: `n번(5번) 방으로 들어오는 복도의 사탕은 3–5에 2개, 4–5에 4개라 많아야 6대입니다. 증가 경로 세 개로 6대를 다 보냅니다.`,
    ranges: [[34, 73]],
    legend: [['try', '이번 증가 경로'], ['tree', '로봇이 지나는 복도 (보낸 수/사탕)']],
    gen() {
      const flow = Array.from({ length: N }, () => Array(N).fill(0));
      HALLS.forEach(([a, b, c]) => { flow[a - 1][b - 1] += c; flow[b - 1][a - 1] += c; });
      const st = { flow: flow.map(r => r.slice()), cur: null };
      const rec = recorder();
      let result = 0;
      const vars = () => [['보낸 로봇', result]];
      rec.push(36, `복도의 사탕 수를 양방향 용량으로 두고 1번에서 ${N}번까지 증가 경로를 찾습니다.`, st, vars());
      for (;;) {
        const par = Array(N).fill(-1), q = [0];
        while (q.length) { const c = q.shift(); for (let i = 0; i < N; i++) if (flow[c][i] > 0 && par[i] === -1 && i !== 0) { par[i] = c; q.push(i); } if (par[N - 1] !== -1) break; }
        if (par[N - 1] === -1) break;
        let min = Infinity; for (let i = N - 1; i !== 0; i = par[i]) min = Math.min(min, flow[par[i]][i]);
        const path = []; for (let i = N - 1; i !== 0; i = par[i]) { flow[par[i]][i] -= min; flow[i][par[i]] += min; path.push(i + 1); }
        path.push(1); path.reverse(); result += min;
        st.flow = flow.map(r => r.slice()); st.cur = path;
        rec.push(51, `증가 경로 ${path.join(' → ')}의 가장 작은 남은 사탕은 ${min}개라 로봇 ${min}대를 보냅니다. 지금까지 ${result}대.`, st, vars());
      }
      st.cur = null;
      rec.push(40, `더 보낼 경로가 없습니다. 최대 ${result}대이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, onCur = (a, b) => s.cur && s.cur.some((c, k) => k && ((s.cur[k - 1] === a && c === b) || (s.cur[k - 1] === b && c === a)));
      return graphSvg(POS, HALLS.map(([a, b, c]) => { const used = Math.abs(s.flow[b - 1][a - 1] - s.flow[a - 1][b - 1]) / 2; return { u: a - 1, v: b - 1, w: `${used}/${c}`, cls: onCur(a, b) ? 'try' : used ? 'tree' : '' }; }),
        i => ({ label: `${i + 1}`, cls: i === 0 || i === N - 1 ? 'root' : 'done' }), 300).replace(/width="22"/g, 'width="34"').replace(/x="(\d+(?:\.\d+)?)" y="(\d+(?:\.\d+)?)" width="34"/g, (m, x, y) => `x="${Number(x) - 6}" y="${y}" width="34"`);
    },
  };
}
