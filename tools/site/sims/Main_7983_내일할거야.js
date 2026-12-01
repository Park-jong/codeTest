// ───────── 7983 내일 할거야 ─────────
{
  const WORKS = [[2, 9], [3, 12], [1, 4], [4, 10]], TMAX = 12;

  SIMS['Main_7983_내일할거야'] = {
    summary: `과제마다 걸리는 날 수 d와 마감 t가 있고, 한 과제는 시작하면 쉬지 않고 해야 합니다. 모든 과제를 마감 안에 끝내면서 내일(1일)부터 연속으로 최대 며칠을 놀 수 있는지 구합니다.`,
    idea: `노는 날을 앞쪽에 몰려면 과제를 최대한 늦게 해야 합니다. 마감이 늦은 과제부터 뒤에서 채워, "지금까지 채운 시작일"과 그 과제의 마감 중 이른 날에 끝나도록 놓습니다. 마지막 과제의 시작일이 곧 놀 수 있는 날 수입니다.`,
    input: `${WORKS.length}\n${WORKS.map(w => w.join(' ')).join('\n')}`,
    output: '2',
    inputNote: `과제 4개. 마감이 12, 10, 9, 4인 순서로 뒤에서부터 붙이면 첫 과제가 2일이 끝난 뒤 시작해서, 1·2일 이틀을 놀 수 있습니다.`,
    ranges: [[17, 31]],
    legend: [['path', '방금 놓은 과제'], ['vis', '이미 놓은 과제'], ['fresh', '놀 수 있는 날']],
    gen() {
      const order = WORKS.map((w, k) => ({ d: w[0], t: w[1], k })).sort((a, b) => b.t - a.t);
      const st = { placed: [], day: null, last: -1 };
      const rec = recorder();
      const vars = () => [['day', st.day == null ? '∞' : st.day]];
      rec.push(24, `마감이 늦은 순서로 정렬하면 ${order.map(w => `(${w.d}일, 마감 ${w.t})`).join(', ')}입니다.`, st, vars());
      let day = Infinity;
      order.forEach(w => {
        const end = Math.min(day, w.t); day = end - w.d;
        st.placed.push({ ...w, s: day, e: end }); st.day = day; st.last = w.k;
        rec.push(28, `${w.k + 1}번 과제(${w.d}일, 마감 ${w.t}): min(${st.placed.length > 1 ? st.placed[st.placed.length - 2].s : '∞'}, ${w.t}) = ${end}일에 끝나도록 놓으면 ${day}일 뒤에 시작합니다.`, st, vars());
      });
      st.last = -1;
      rec.push(30, `첫 과제가 ${day}일 뒤에 시작하니 1일부터 ${day}일까지 ${day}일을 놀 수 있습니다. 출력 ${day}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 40, LX = 70, Y0 = 34, RH = 40;
      let o = '';
      for (let d = 0; d <= TMAX; d++) o += `<text class="cn" x="${LX + d * S}" y="20" text-anchor="middle">${d}</text>`;
      WORKS.forEach(([d, t], k) => {
        const y = Y0 + k * RH, p = s.placed.find(q => q.k === k);
        o += `<text class="cap" x="4" y="${y + 24}" style="font-size:13px">${k + 1}번 (${d}일)</text>`;
        o += `<line x1="${LX + t * S}" y1="${y}" x2="${LX + t * S}" y2="${y + RH - 6}" style="stroke:var(--hi);stroke-width:3"/>`;
        if (p) o += `<g class="ac ${p.k === s.last ? 'path' : 'vis'}"><rect x="${LX + p.s * S + 1}" y="${y + 4}" width="${(p.e - p.s) * S - 2}" height="${RH - 14}" rx="6"/><text x="${LX + (p.s + p.e) / 2 * S}" y="${y + 23}" text-anchor="middle" style="font-size:13px">${p.s}→${p.e}</text></g>`;
      });
      const yb = Y0 + WORKS.length * RH + 4;
      if (s.day != null && s.last === -1 && s.placed.length === WORKS.length) o += `<g class="ac fresh"><rect x="${LX + 1}" y="${yb}" width="${s.day * S - 2}" height="26" rx="6"/><text x="${LX + s.day * S / 2}" y="${yb + 18}" text-anchor="middle" style="font-size:13px">노는 날</text></g>`;
      o += `<text class="cn" x="${LX}" y="${yb + 44}">세로 선 = 마감</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${LX + TMAX * S + 20} ${yb + 52}" role="img" aria-label="과제 배치 타임라인">${o}</svg>`;
    },
  };
}
