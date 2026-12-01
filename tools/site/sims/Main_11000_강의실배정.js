// ───────── 11000 강의실 배정 ─────────
{
  const LEC = [[4, 7], [1, 4], [6, 8], [2, 5], [3, 6]], TMAX = 9; // [시작, 끝]

  SIMS['Main_11000_강의실배정'] = {
    summary: `수업 N개의 시작 시각과 끝나는 시각이 주어질 때, 모든 수업을 하기 위해 필요한 강의실의 최소 개수를 구합니다. 수업이 끝나는 시각에 바로 다음 수업을 시작할 수 있습니다.`,
    idea: `수업을 시작 시각 순으로 보면서, 지금 쓰이는 강의실들의 끝나는 시각을 우선순위 큐에 넣어 둡니다. 새 수업이 시작할 때 이미 끝난 강의실(끝 ≤ 시작)은 큐에서 빼서 비워 주고, 새 수업의 끝 시각을 넣습니다. 큐 크기의 최댓값이 필요한 강의실 수입니다.`,
    input: `${LEC.length}\n${LEC.map(l => l.join(' ')).join('\n')}`,
    output: '3',
    inputNote: `수업 5개. 3~4시 사이에는 세 수업이 겹쳐서 강의실이 3개 필요합니다. 4시에 끝나는 수업 자리는 4시에 시작하는 수업이 이어서 씁니다.`,
    ranges: [[18, 35]],
    legend: [['cur', '지금 시작하는 수업'], ['vis', '진행 중인 수업 (큐에 있음)'], ['blank', '끝난 수업']],
    gen() {
      const lec = LEC.map((l, k) => ({ s: l[0], e: l[1], k })).sort((a, b) => a.s - b.s);
      const pq = [], st = { lec, cur: -1, active: [], done: [] };
      const rec = recorder();
      let result = 0;
      const vars = () => [['큐(끝 시각)', [...pq].sort((a, b) => a - b).join(' ') || '비어 있음'], ['result', result]];
      rec.push(18, `수업을 시작 시각 순서로 정렬했습니다.`, st, vars());
      lec.forEach((l, q) => {
        const freed = [];
        while (pq.length && Math.min(...pq) <= l.s) { const m = Math.min(...pq); pq.splice(pq.indexOf(m), 1); freed.push(m); }
        pq.push(l.e); result = Math.max(result, pq.length);
        st.cur = q;
        st.done = lec.filter((x, i) => i < q && x.e <= l.s).map(x => x.k);
        st.active = lec.filter((x, i) => i < q && x.e > l.s).map(x => x.k);
        rec.push(33, `${l.s}~${l.e} 수업: ${freed.length ? `${freed.join(', ')}시에 끝난 강의실을 비우고 ` : ''}끝 시각 ${J(l.e, "을/를")} 넣습니다. 쓰이는 강의실 ${pq.length}개, 최대 ${result}개.`, st, vars());
      });
      st.cur = -1;
      rec.push(35, `필요한 강의실은 ${result}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, SC = 46, X0 = 70, RH = 34;
      let o = '';
      for (let t = 1; t <= TMAX; t++) o += `<text class="cn" x="${X0 + (t - 1) * SC}" y="16" text-anchor="middle">${t}</text><line x1="${X0 + (t - 1) * SC}" y1="22" x2="${X0 + (t - 1) * SC}" y2="${26 + s.lec.length * RH}" style="stroke:var(--line);stroke-dasharray:3 3"/>`;
      s.lec.forEach((l, q) => {
        const y = 24 + q * RH, cls = q === s.cur ? 'cur' : s.active.includes(l.k) ? 'vis' : s.done.includes(l.k) ? 'blank' : '';
        o += `<text class="cap" x="4" y="${y + 20}" style="font-size:13px">${l.s}~${l.e}</text><g class="ac ${cls}"><rect x="${X0 + (l.s - 1) * SC}" y="${y + 3}" width="${(l.e - l.s) * SC}" height="${RH - 8}" rx="6"/></g>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + TMAX * SC} ${30 + s.lec.length * RH}" role="img" aria-label="수업 시간표">${o}</svg>`;
    },
  };
}
