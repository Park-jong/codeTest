// ───────── 2624 동전 바꿔주기 ─────────
{
  const T = 10, COINS = [[1, 3], [2, 2], [5, 1]], K = COINS.length;

  SIMS['Main_2624_dp_동전바꿔주기'] = {
    summary: `지폐 T원을 동전으로 바꾸려 합니다. 동전 k종류마다 금액과 가진 개수가 정해져 있을 때, 동전들의 합이 정확히 T원이 되도록 바꾸는 방법의 수를 구합니다.`,
    idea: `dp[i][j] = 앞의 i종류 동전만 써서 j원을 만드는 방법 수입니다. i번째 동전을 0개, 1개, …, 가진 개수까지 쓰는 경우를 모두 더하면 dp[i][j] = Σ dp[i-1][j - 사용 개수 × 금액]입니다(금액이 음수가 되면 멈춤).`,
    input: `${T}\n${K}\n${COINS.map(c => c.join(' ')).join('\n')}`,
    output: '2',
    inputNote: `10원을 1원 3개, 2원 2개, 5원 1개로 바꿉니다. 동전 개수가 정해져 있어 1원만으로는 10원을 만들 수 없습니다.`,
    ranges: [[19, 30]],
    legend: [['cur', '방금 채운 행'], ['vis', '만들 수 있는 금액 (값 = 방법 수)'], ['path', '목표 dp[k][T]']],
    gen() {
      const dp = Array.from({ length: K + 1 }, () => Array(T + 1).fill(0)); dp[0][0] = 1;
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), row: 0, fin: false };
      const vars = () => [['동전 종류', st.row]];
      rec.push(20, `동전을 하나도 쓰지 않으면 0원 한 가지만 만들 수 있습니다.`, st, vars());
      for (let i = 1; i <= K; i++) {
        const [v, c] = COINS[i - 1];
        for (let j = 0; j <= T; j++) for (let u = 0, s = j; u <= c && s >= 0; u++, s -= v) dp[i][j] += dp[i - 1][s];
        Object.assign(st, { dp: dp.map(r => r.slice()), row: i });
        rec.push(26, `${v}원 동전(${c}개)을 0 ~ ${c}개 쓰는 경우를 더합니다. 이제 ${T}원을 만드는 방법은 ${dp[i][T]}가지입니다.`, st, vars());
      }
      Object.assign(st, { fin: true });
      rec.push(30, `dp[${K}][${T}] = ${dp[K][T]}가지이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 70, OY = 26;
      const inner = gridSvg(K + 1, T + 1, k => {
        const r = Math.floor(k / (T + 1)), c = k % (T + 1), v = s.dp[r][c];
        if (r > s.row) return { cls: '', t: '' };
        return { cls: s.fin && r === K && c === T ? 'path' : r === s.row && r > 0 ? 'cur' : v ? 'vis' : '', t: v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / (T + 1)));
      let lab = '';
      for (let c = 0; c <= T; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${c}원</text>`;
      ['없음', ...COINS.map(([v, c]) => `${v}원×${c}`)].forEach((t, r) => { lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${t}</text>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${OX + (T + 1) * cs + 16} ${OY + (K + 1) * cs + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
