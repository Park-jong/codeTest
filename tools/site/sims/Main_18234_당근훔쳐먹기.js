// ───────── 18234 당근 훔쳐 먹기 ─────────
{
  const T = 5, CAR = [[2, 5], [1, 3], [4, 4]], N = CAR.length;
  const taste = (k, d) => CAR[k][0] + CAR[k][1] * (d - 1); // d일 오후의 맛

  SIMS['Main_18234_당근훔쳐먹기'] = {
    summary: `당근 N종류를 하나씩 심고 T일 동안 매일 오전 영양제를 줘서, 당근 i의 맛은 처음 w_i에서 하루에 p_i씩(p_i ≥ w_i) 오릅니다. 먹힌 당근은 다음 날 다시 심어 w_i부터 시작합니다. 토끼가 매일 오후 최대 하나씩 먹을 때 먹은 맛의 합의 최댓값을 구합니다.`,
    idea: `p_i ≥ w_i라서 한 번 먹고 다시 키우는 것보다 오래 키운 뒤 한 번 먹는 것이 항상 이득입니다. 그래서 당근마다 딱 한 번, 마지막 N일 동안 하루에 하나씩 먹으면 됩니다. 늦게 먹을수록 p_i가 큰 당근이 더 많이 자라므로 p가 작은 당근부터 먹습니다. p ≤ 100이라 개수 세기로 정렬하고, 같은 p 묶음은 등차수열 합으로 한 번에 더합니다.`,
    input: `${N} ${T}\n${CAR.map(c => c.join(' ')).join('\n')}`,
    output: '45',
    inputNote: `당근 3종류(w·p: 2·5, 1·3, 4·4), 5일.`,
    ranges: [[12, 24]],
    legend: [['vis', '그날 오후의 맛'], ['path', '토끼가 먹는 날'], ['dep', '지금 계산하는 당근']],
    gen() {
      const order = CAR.map((c, k) => k).sort((a, b) => CAR[a][1] - CAR[b][1]);
      const st = { eat: {}, cur: -1, result: 0 };
      const rec = recorder();
      const vars = calc => [['result', st.result], ['계산', calc || '-']];
      st.result = CAR.reduce((s, c) => s + c[0], 0);
      rec.push(16, `먼저 처음 맛 w를 모두 더해 둡니다: ${CAR.map(c => c[0]).join(' + ')} = ${st.result}. 표는 당근을 한 번도 안 먹었을 때 날마다의 맛입니다.`, st, vars());
      order.forEach((k, j) => {
        const day = T - N + j + 1, add = CAR[k][1] * (T - N + j);
        st.cur = k; st.eat[k] = day; st.result += add;
        rec.push(21, `p가 ${j + 1}번째로 작은 당근 ${J(`${k + 1}(p = ${CAR[k][1]})`, '은/는')} ${day}일에 먹습니다. 그동안 ${T - N + j}번 영양제를 받아 맛 ${taste(k, day)} = w + ${CAR[k][1]} × ${T - N + j}이므로 ${J(add, '을/를')} 더합니다.`, st, vars(`+${add} → ${st.result}`));
      });
      st.cur = -1;
      rec.push(24, `먹은 맛의 합은 최대 ${st.result}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 66, LX = 120, RH = 50;
      let o = '';
      for (let d = 1; d <= T; d++) o += `<text class="cap" x="${LX + (d - 1) * C + C / 2}" y="20" text-anchor="middle">${d}일</text>`;
      CAR.forEach(([w, p], k) => {
        const y = 30 + k * RH;
        o += `<text class="cap${k === s.cur ? '' : ''}" x="6" y="${y + 20}">당근 ${k + 1}</text><text class="cn" x="6" y="${y + 36}">w ${w} · p ${p}</text>`;
        for (let d = 1; d <= T; d++) {
          const eaten = s.eat[k] === d, after = s.eat[k] != null && d > s.eat[k];
          const cls = eaten ? 'path' : after ? 'gone' : k === s.cur ? 'dep' : 'vis';
          o += `<g class="ac ${cls}"><rect x="${LX + (d - 1) * C + 3}" y="${y}" width="${C - 6}" height="${RH - 8}" rx="7"/><text x="${LX + (d - 1) * C + C / 2}" y="${y + 27}" text-anchor="middle">${taste(k, d)}</text></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${LX + T * C + 6} ${30 + N * RH}" role="img" aria-label="당근 맛 표">${o}</svg>`;
    },
  };
}
