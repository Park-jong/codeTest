// ───────── 16169 수행 시간 ─────────
{
  const COMP = [[1, 3], [1, 1], [2, 2], [2, 4], [3, 1], [3, 2]], N = COMP.length; // [계급, 동작 시간], 번호는 1부터
  const POS = [[80, 50], [80, 250], [250, 90], [250, 190], [420, 50], [420, 250]];

  SIMS['Main_16169_수행시간'] = {
    summary: `컴퓨터마다 계급과 동작 시간이 있습니다. 계급 c인 컴퓨터는 계급 c-1인 모든 컴퓨터가 끝나고 정보를 받아야(i번과 j번 사이 전송 시간 (i-j)²) 동작을 시작합니다. 모든 컴퓨터가 끝나는 시각을 구합니다.`,
    idea: `계급별로 묶은 뒤 낮은 계급부터 차례로, 받는 컴퓨터의 시작 시각을 "보내는 컴퓨터의 끝나는 시각 + 전송 시간" 중 가장 늦은 값으로 정합니다. 계급이 층을 이루는 DAG의 최장 경로라서 한 번 훑으면 충분하고, 마지막 계급의 끝나는 시각 중 가장 늦은 값이 답입니다.`,
    input: `${N}\n${COMP.map(c => c.join(' ')).join('\n')}`,
    output: '22',
    inputNote: `계급 1·2·3에 두 대씩 있습니다. 4번은 1번에게 늦게 받고(3 + 9 = 12), 6번은 4번에게서 받는 정보가 가장 늦습니다.`,
    ranges: [[23, 46]],
    legend: [['try', '이번에 보는 전송'], ['done', '시작 시각이 정해진 컴퓨터 (위 = 시작+동작)'], ['front', '아직 받는 중']],
    gen() {
      const start = Array(N).fill(0), seen = Array(N).fill(false);
      COMP.forEach((c, i) => { if (c[0] === 1) seen[i] = true; });
      const st = { start, seen, edge: null, used: [] };
      const rec = recorder();
      const vars = () => [['start', start.join(' ')]];
      rec.push(33, `계급 1인 ${COMP.map((c, i) => c[0] === 1 ? i + 1 : 0).filter(Boolean).join(', ')}번은 0초에 바로 시작합니다.`, st, vars());
      const maxL = Math.max(...COMP.map(c => c[0]));
      for (let L = 1; L < maxL; L++) for (let s = 0; s < N; s++) {
        if (COMP[s][0] !== L) continue;
        for (let r = 0; r < N; r++) {
          if (COMP[r][0] !== L + 1) continue;
          const tr = (r - s) ** 2, v = start[s] + COMP[s][1] + tr, old = start[r];
          start[r] = Math.max(v, start[r]); seen[r] = true; st.edge = [s, r]; st.used.push([s, r]);
          rec.push(38, `${s + 1}번 → ${r + 1}번: 끝나는 시각 ${start[s]} + ${COMP[s][1]}에 전송 (${r + 1}-${s + 1})² = ${tr}을 더하면 ${v}. ${v > old ? `${r + 1}번 시작을 ${J(v, '으로/로')} 늦춥니다.` : `이미 ${old}이 더 늦어 그대로입니다.`}`, st, vars());
        }
      }
      st.edge = null;
      const last = COMP.map((c, i) => c[0] === maxL ? i : -1).filter(i => i >= 0), res = Math.max(...last.map(i => start[i] + COMP[i][1]));
      rec.push(44, `마지막 계급은 ${last.map(i => `${i + 1}번 ${start[i]} + ${COMP[i][1]} = ${start[i] + COMP[i][1]}`).join(', ')}에 끝나서 답은 ${res}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const edges = [];
      for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (COMP[b][0] === COMP[a][0] + 1) {
        const on = s.edge && s.edge[0] === a && s.edge[1] === b;
        edges.push({ u: a, v: b, w: (b - a) ** 2, dir: true, cls: on ? 'try' : s.used.some(e => e[0] === a && e[1] === b) ? '' : 'faded' });
      }
      const svg = graphSvg(POS, edges, i => ({ label: `${i + 1}`, cls: s.seen[i] ? 'done' : 'front', badge: s.seen[i] ? `${s.start[i]}+${COMP[i][1]}` : null }), 336);
      const caps = [1, 2, 3].map((L, k) => `<text class="cn" x="${80 + k * 170}" y="326" text-anchor="middle">계급 ${L}</text>`).join('');
      return svg.replace('</svg>', caps + '</svg>');
    },
  };
}
