// ───────── 13910 개업 ─────────
{
  const N = 12, WOK = [2, 5];

  SIMS['Main_13910_개업'] = {
    summary: `짜장면 N그릇을 주문받았고, 크기가 정해진 웍 M개가 있습니다. 한 번 요리할 때 웍을 최대 두 개 동시에 쓰고 각 웍은 꼭 크기만큼만 요리할 때, N그릇을 딱 맞게 만드는 최소 요리 횟수를 구합니다(불가능하면 -1).`,
    idea: `한 번에 만들 수 있는 양은 웍 하나의 크기이거나 서로 다른 웍 두 개의 합이라 dp에 1로 표시해 둡니다. 그다음 dp[i] = min(dp[i - j] + dp[j])로 i그릇을 두 묶음으로 나누는 모든 방법을 봅니다.`,
    input: `${N} ${WOK.length}\n${WOK.join(' ')}`,
    output: '2',
    inputNote: `웍 크기는 2와 5라서 한 번에 2, 5, 7그릇을 만들 수 있습니다. 12그릇은 7 + 5로 두 번이면 됩니다.`,
    ranges: [[23, 44]],
    legend: [['cur', '지금 채우는 칸'], ['dep', '가장 좋은 나눔'], ['path', '한 번에 만들 수 있는 양']],
    gen() {
      const INF = Infinity, dp = Array(N + 1).fill(INF); dp[0] = 0;
      const st = { dp, i: -1, split: null, ones: [] };
      const rec = recorder();
      const show = v => v === INF ? '∞' : v;
      const vars = () => [['dp[N]', show(dp[N])]];
      WOK.forEach(w => { dp[w] = 1; st.ones.push(w); });
      rec.push(29, `웍 하나로 한 번에 ${WOK.join(', ')}그릇을 만들 수 있어 dp를 1로 둡니다.`, st, vars());
      const pairs = [];
      for (let i = 0; i < WOK.length; i++) for (let j = i + 1; j < WOK.length; j++) { const s = WOK[i] + WOK[j]; if (s <= N) { dp[s] = 1; st.ones.push(s); pairs.push(`${WOK[i]} + ${WOK[j]} = ${s}`); } }
      rec.push(35, `웍 두 개를 함께 쓰면 ${pairs.join(', ')}그릇도 한 번에 됩니다.`, st, vars());
      for (let i = 2; i <= N; i++) {
        let best = null;
        for (let j = 1; j <= i / 2; j++) { const v = dp[i - j] + dp[j]; if (v < dp[i]) { dp[i] = v; best = j; } else if (best == null && v === dp[i] && v !== INF) best = j; }
        st.i = i; st.split = best;
        rec.push(41, dp[i] === INF ? `${i}그릇: 어떻게 나눠도 만들 수 없습니다.` : best && !(st.ones.includes(i) && dp[i] === 1) ? `${i}그릇: ${i - best} + ${best}로 나누면 ${show(dp[i - best])} + ${show(dp[best])} = ${dp[i]}번입니다.` : `${i}그릇: 한 번에 만들 수 있어 1번입니다.`, st, vars());
      }
      st.i = -1; st.split = null;
      rec.push(44, `${J(`dp[${N}] = ${dp[N]}`, "이/가")} 답이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(s.dp.map(v => v === Infinity ? '∞' : v), {
        caption: '칸 번호 = 그릇 수, 값 = 최소 요리 횟수',
        cls: k => k === s.i ? 'cur' : s.split != null && s.i > 0 && (k === s.split || k === s.i - s.split) ? 'dep' : s.ones.includes(k) ? 'path' : s.dp[k] === Infinity ? 'blank' : '',
      });
    },
  };
}
