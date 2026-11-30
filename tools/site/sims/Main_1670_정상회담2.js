// ───────── 1670 정상 회담 2 ─────────
{
  const N = 10;

  SIMS['Main_1670_정상회담2'] = {
    summary: `원탁에 N명(짝수)이 앉아 있고, 모두 동시에 정확히 한 사람과 악수합니다. 팔이 서로 교차하지 않게 악수하는 경우의 수를 구합니다.`,
    idea: `1번 사람이 누구와 악수하는지 정하면 그 악수가 원탁을 두 쪽으로 나누고, 팔이 교차하면 안 되므로 양쪽은 각자 안에서만 악수해야 합니다. 그래서 dp[i] = Σ dp[j] × dp[i − 2 − j] (한쪽에 j명, 다른 쪽에 i − 2 − j명)이고, 이는 카탈란 수입니다. 사람 수가 짝수여야 하므로 j도 짝수만 봅니다.`,
    input: `${N}`,
    output: '42',
    inputNote: `10명이 원탁에 앉은 경우입니다.`,
    ranges: [[15, 25]],
    legend: [['cur', '1번 사람과 악수 상대'], ['dep', '한쪽 j명'], ['path', '다른 쪽 i − 2 − j명'], ['vis', '구한 dp 값']],
    gen() {
      const dp = Array(N + 1).fill(0); dp[0] = 1; dp[2] = 1;
      const st = { dp, i: 2, j: -1, done: [0, 2] };
      const rec = recorder();
      const vars = calc => [['dp', dp.map((v, k) => k % 2 ? null : `${k}:${v}`).filter(Boolean).join(' ')], ['계산', calc || '-']];
      rec.push(18, `0명이면 1가지(아무도 안 함), 2명이면 둘이 악수하는 1가지입니다.`, st, vars());
      for (let i = 4; i <= N; i += 2) {
        for (let j = i - 2; j >= 0; j -= 2) {
          dp[i] += dp[j] * dp[i - 2 - j]; st.i = i; st.j = j;
          rec.push(21, `${i}명: 1번이 악수해 한쪽에 ${j}명, 다른 쪽에 ${i - 2 - j}명이 남으면 dp[${j}] × dp[${i - 2 - j}] = ${dp[j]} × ${dp[i - 2 - j]} = ${dp[j] * dp[i - 2 - j]}가지. 누적 ${dp[i]}.`, st, vars(`dp[${i}] += ${dp[j] * dp[i - 2 - j]}`));
        }
        st.done.push(i);
      }
      st.j = -1;
      rec.push(24, `dp[${N}] = ${dp[N]}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, n = s.i, cx = 160, cy = 160, R = 120;
      let o = `<circle class="trackc" cx="${cx}" cy="${cy}" r="${R}" style="stroke-width:3"/>`;
      const pos = k => { const a = -Math.PI / 2 + k * 2 * Math.PI / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
      const partner = s.j >= 0 ? s.j + 1 : -1;
      if (partner > 0) { const [x1, y1] = pos(0), [x2, y2] = pos(partner); o += `<line class="chord" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }
      for (let k = 0; k < n; k++) {
        const [x, y] = pos(k), cls = k === 0 || k === partner ? 'cur' : partner > 0 && k < partner ? 'dep' : partner > 0 ? 'path' : '';
        o += `<g class="ac ${cls}"><rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="16"/><text x="${x}" y="${y + 5}" text-anchor="middle" style="font-size:13px">${k + 1}</text></g>`;
      }
      o += `<text class="cap" x="${cx}" y="${cy + 5}" text-anchor="middle">${n}명</text>`;
      const X0 = 330;
      for (let k = 0; k <= N; k += 2) {
        const y = 20 + (k / 2) * 46, on = s.done.includes(k) || k === s.i;
        const cls = k === s.i && s.j >= 0 ? 'cur' : s.j >= 0 && (k === s.j || k === s.i - 2 - s.j) ? 'dep' : on ? 'vis' : 'blank';
        o += `<text class="cn" x="${X0}" y="${y + 24}">dp[${k}]</text><g class="ac ${cls}"><rect x="${X0 + 44}" y="${y}" width="84" height="36" rx="7"/><text x="${X0 + 86}" y="${y + 24}" text-anchor="middle">${on ? s.dp[k] : ''}</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 480 300" role="img" aria-label="원탁과 dp">${o}</svg>`;
    },
  };
}
