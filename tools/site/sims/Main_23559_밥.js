// ───────── 23559 밥 ─────────
{
  const X = 17000, DAYS = [[40, 10], [20, 14], [30, 25], [50, 18], [12, 18]], N = DAYS.length;

  SIMS['Main_23559_밥'] = {
    summary: `N일 동안 매일 5,000원 메뉴(맛 A)와 1,000원 메뉴(맛 B) 중 하나를 먹고, 총 X원 이하를 써야 합니다. 고른 메뉴의 맛의 합의 최댓값을 구합니다.`,
    idea: `일단 모든 날 1,000원 메뉴를 먹는다고 두면, 어떤 날을 5,000원 메뉴로 바꿀 때마다 4,000원이 더 들고 맛이 A - B만큼 바뀝니다. 바꾸는 비용이 모두 같으므로 A - B가 큰 날부터 바꾸는 것이 최선입니다. 우선순위 큐에서 차이가 큰 날을 꺼내며, 차이가 0 이하가 되거나 돈이 모자라면 멈춥니다.`,
    input: `${N} ${X}\n${DAYS.map(d => d.join(' ')).join('\n')}`,
    output: '153',
    inputNote: `5일, 예산 17,000원입니다. 모두 1,000원 메뉴면 5,000원이라 12,000원이 남아 세 번까지 바꿀 수 있습니다.`,
    ranges: [[13, 33]],
    legend: [['path', '5,000원 메뉴로 바꾼 날'], ['cur', '지금 꺼낸 날'], ['trybad2', '바꾸지 못한 날'], ['vis', '그날 고른 메뉴의 맛']],
    gen() {
      let like = DAYS.reduce((s, d) => s + d[1], 0), cost = 1000 * N;
      const order = DAYS.map((d, i) => ({ i, sub: d[0] - d[1] })).sort((a, b) => b.sub - a.sub);
      const rec = recorder();
      const st = { up: [], cur: -1, no: -1 };
      const vars = () => [['맛 합 like', like], ['비용 cost', cost]];
      rec.push(21, `모든 날 1,000원 메뉴를 먹으면 맛 ${like}, 비용 ${cost}원입니다. 5,000원 메뉴로 바꿀 때 맛 차이(A - B)가 큰 날부터 우선순위 큐에서 꺼냅니다.`, st, vars());
      for (const o of order) {
        const [a, b] = DAYS[o.i];
        if (o.sub <= 0) { Object.assign(st, { cur: -1, no: o.i }); rec.push(25, `${o.i + 1}일째는 바꾸면 맛이 ${o.sub}만큼 변해 손해이므로 멈춥니다.`, st, vars()); break; }
        if (cost + 4000 > X) { Object.assign(st, { cur: -1, no: o.i }); rec.push(28, `${o.i + 1}일째(차이 ${o.sub})도 바꾸고 싶지만 ${cost} + 4000 = ${cost + 4000}원이 예산 ${X}원을 넘어 멈춥니다.`, st, vars()); break; }
        like += o.sub; cost += 4000;
        Object.assign(st, { up: [...st.up, o.i], cur: o.i });
        rec.push(31, `${o.i + 1}일째(A ${a}, B ${b})를 5,000원 메뉴로 바꿉니다. 맛 +${o.sub}, 비용 +4000원 → 맛 ${like}, 비용 ${cost}원.`, st, vars());
      }
      Object.assign(st, { cur: -1 });
      rec.push(33, `고른 메뉴의 맛의 합은 ${like}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X0 = 8, CW = 84, RH = 36, Y0 = 28;
      let o = '';
      ['날', 'A (5,000원)', 'B (1,000원)', 'A - B', '고른 메뉴'].forEach((h, c) => { o += `<text class="cap" x="${X0 + c * (CW + 6) + CW / 2}" y="18" text-anchor="middle" style="font-size:12px">${h}</text>`; });
      DAYS.forEach(([a, b], i) => {
        const y = Y0 + i * RH, up = s.up.includes(i);
        const row = i === s.cur ? 'cur' : i === s.no ? 'trybad2' : up ? 'path' : '';
        [`${i + 1}일`, a, b, a - b, up ? '5,000원' : '1,000원'].forEach((t, c) => {
          const cls = c === 0 || c === 4 ? row : (c === 1 && up) || (c === 2 && !up) ? 'vis' : '';
          o += `<g class="ac ${cls}"><rect x="${X0 + c * (CW + 6)}" y="${y}" width="${CW}" height="${RH - 6}" rx="6"/><text x="${X0 + c * (CW + 6) + CW / 2}" y="${y + RH / 2 + 1}" text-anchor="middle" style="font-size:14px">${t}</text></g>`;
        });
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + 5 * (CW + 6)} ${Y0 + N * RH + 4}" role="img" aria-label="날짜별 메뉴">${o}</svg>`;
    },
  };
}
