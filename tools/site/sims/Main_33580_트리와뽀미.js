// ───────── 33580 트리와 뽀미 ─────────
{
  const N = 5, EDGES = [[1, 2], [2, 3], [3, 4], [3, 5]], CAT = [1, 4, 3, 5, 3], T = CAT.length;
  const POS = [[60, 170], [170, 170], [280, 170], [400, 100], [400, 240]];

  SIMS['Main_33580_트리와뽀미'] = {
    summary: `트리 모양 학교에서 고양이 뽀미가 시각 t마다 C_t번 장소에 나타납니다. 승찬이는 매 시각 인접한 장소로 옮기거나 머무를 수 있고 시작 위치는 마음대로 고를 때, 뽀미를 최대 몇 번 만날 수 있는지 구합니다.`,
    idea: `count[t][j] = 시각 t에 j번 장소에 있을 때 그때까지 만난 최대 횟수로 둡니다. 시각 t에 j에 있으려면 직전에 j나 그 이웃에 있었어야 하므로 그 중 최댓값을 가져오고, 뽀미가 나타난 장소에만 1을 더합니다. 마지막 시각의 최댓값이 답입니다.`,
    input: `${N} ${T}\n${EDGES.map(e => e.join(' ')).join('\n')}\n${CAT.join(' ')}`,
    output: '4',
    inputNote: `1-2-3이 한 줄로 이어지고 3에 4, 5가 붙은 트리입니다. 뽀미는 1, 4, 3, 5, 3번 장소에 나타나는데, 1과 4는 멀어서 둘 다 만날 수는 없습니다. 처음 한 번을 포기하고 4 → 3 → 5 → 3을 따라가면 네 번 만납니다.`,
    ranges: [[36, 52]],
    legend: [['path', '이번 시각 뽀미 위치'], ['done', '장소 (위 숫자 = 만난 최대 횟수)']],
    gen() {
      const adj = Array.from({ length: N + 1 }, () => []);
      EDGES.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
      let prev = Array(N + 1).fill(0);
      const st = { t: 0, cnt: prev.slice(), cat: 0 };
      const rec = recorder();
      const vars = () => [['시각', st.t || '-'], ['count', st.cnt.slice(1).join(' ')]];
      rec.push(37, `시각 0에는 어디서 시작하든 만난 횟수가 0입니다.`, st, vars());
      for (let i = 1; i <= T; i++) {
        const cur = Array(N + 1).fill(0);
        for (let j = 1; j <= N; j++) { cur[j] = prev[j]; adj[j].forEach(k => { cur[j] = Math.max(cur[j], prev[k]); }); }
        const c = CAT[i - 1], from = [c, ...adj[c]].reduce((a, b) => prev[b] > prev[a] ? b : a, c);
        cur[c]++;
        Object.assign(st, { t: i, cnt: cur.slice(), cat: c });
        rec.push(46, `시각 ${i}: 각 장소는 직전 시각의 자기 자리와 이웃 중 최댓값을 가져옵니다. 뽀미가 ${c}번에 나타나 ${c}번만 ${cur[c] - 1} + 1 = ${cur[c]}이 됩니다${prev[from] > 0 ? ` (직전에 ${from}번에서 온 경우)` : ''}.`, st, vars());
        prev = cur;
      }
      const res = Math.max(...prev.slice(1));
      Object.assign(st, { cat: 0 });
      rec.push(50, `마지막 시각의 최댓값 ${res}이 답이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const svg = graphSvg(POS, EDGES.map(([a, b]) => ({ u: a - 1, v: b - 1 })), i => ({ label: `${i + 1}`, cls: i + 1 === s.cat ? 'goal' : 'done', badge: `${s.cnt[i + 1]}` }), 300);
      const seq = CAT.map((c, k) => `<g class="ac ${k + 1 === s.t ? 'path' : k + 1 < s.t ? 'vis' : ''}"><rect x="${60 + k * 40}" y="270" width="34" height="26" rx="5"/><text x="${77 + k * 40}" y="288" text-anchor="middle" style="font-size:13px">${c}</text></g>`).join('');
      return svg.replace('</svg>', `<text class="cn" x="4" y="288">뽀미</text>${seq}</svg>`).replace('viewBox="0 0 500 300"', 'viewBox="0 0 500 304"');
    },
  };
}
