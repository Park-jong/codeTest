// ───────── 2302 극장 좌석 ─────────
{
  const N = 10, VIP = [4, 7];

  SIMS['Main_2302_극장좌석'] = {
    summary: `좌석 1~N이 한 줄로 있고, 사람들은 자기 좌석이나 바로 옆 좌석에 앉을 수 있습니다. VIP는 반드시 자기 좌석에만 앉을 때, 모두가 앉는 방법의 수를 구합니다.`,
    idea: `VIP 좌석이 줄을 여러 구간으로 나누고, 구간끼리는 서로 영향을 주지 않으므로 각 구간의 방법 수를 곱하면 됩니다. 길이 k인 구간의 방법 수는 마지막 사람이 제자리에 앉거나(k-1) 옆 사람과 바꾸는(k-2) 경우로 나뉘어 피보나치 dp[k] = dp[k-1] + dp[k-2]입니다.`,
    input: `${N}\n${VIP.length}\n${VIP.join('\n')}`,
    output: '18',
    inputNote: `좌석 10개 중 4번과 7번이 VIP라서 길이 3, 2, 3인 구간으로 나뉩니다. 3 × 2 × 3 = 18가지입니다.`,
    ranges: [[8, 31]],
    legend: [['wall', 'VIP 좌석'], ['cur', '지금 계산하는 구간'], ['vis', '계산한 구간']],
    gen() {
      const dp = [1, 1]; for (let i = 2; i <= N; i++) dp[i] = dp[i - 1] + dp[i - 2];
      const st = { seg: null, done: [], dp };
      const rec = recorder();
      let result = 1, prev = 0;
      const vars = () => [['result', result]];
      rec.push(29, `구간 길이별 방법 수 dp를 미리 구합니다: ${dp.slice(0, 6).join(', ')}, …`, st, vars());
      const segs = [...VIP.map(v => { const s = [prev + 1, v - 1]; prev = v; return s; }), [prev + 1, N]];
      segs.forEach(([a, b], k) => {
        const len = b - a + 1; result *= dp[len]; st.seg = [a, b];
        rec.push(k < VIP.length ? 15 : 18, `${a}~${b}번 좌석(길이 ${len}): dp[${len}] = ${dp[len]}가지를 곱해 ${result}.`, st, vars());
        st.done.push([a, b]);
      });
      st.seg = null;
      rec.push(19, `방법의 수 ${J(result, "이/가")} 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 48, X0 = 8;
      let o = '';
      for (let i = 1; i <= N; i++) {
        const inSeg = (g) => g && i >= g[0] && i <= g[1];
        const cls = VIP.includes(i) ? 'wall' : inSeg(s.seg) ? 'cur' : s.done.some(inSeg) ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${X0 + (i - 1) * S + 2}" y="10" width="${S - 4}" height="44" rx="7"/><text x="${X0 + (i - 1) * S + S / 2}" y="38" text-anchor="middle">${i}</text></g>`;
      }
      o += `<text class="cn" x="${X0}" y="80">dp: ${s.dp.slice(0, 6).map((v, k) => `dp[${k}]=${v}`).join('  ')}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * S} 90" role="img" aria-label="극장 좌석">${o}</svg>`;
    },
  };
}
