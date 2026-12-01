// ───────── 20544 공룡게임 ─────────
{
  const N = 6, MOD = 1000000007;

  SIMS['Main_20544_공룡게임'] = {
    summary: `길이 N인 맵의 각 지점은 바닥이거나 높이 1 또는 2인 선인장입니다. 시작 지점은 바닥이고, 공룡은 붙어 있는 선인장을 최대 2개까지 한 번에 뛰어넘을 수 있지만 두 선인장 높이의 합이 4 이상이면 못 넘습니다. 높이 2인 선인장이 적어도 하나 있으면서 끝까지 갈 수 있는 맵의 수를 구합니다.`,
    idea: `dp[i][k] = i번째 지점까지 만든 맵 중 끝에 선인장이 k개(0, 1, 2) 연달아 있는 맵의 수입니다. 바닥은 어떤 상태 뒤에도 올 수 있고, 첫 선인장은 바닥 뒤에 높이 1·2 두 가지, 두 번째 선인장은 (1,1), (1,2), (2,1) 세 쌍만 되므로 dp[i-1][1] + dp[i-2][0]가지입니다. 높이 1만 쓰는 맵 수(no2Dp)를 같은 방식으로 세서 빼면 "높이 2가 하나 이상"인 맵 수가 됩니다.`,
    input: `${N}`,
    output: '76',
    inputNote: `N = 6입니다. 표 왼쪽은 모든 맵, 오른쪽은 높이 1 선인장만 쓰는 맵의 수이고, 마지막 행의 합끼리 뺀 값이 답입니다.`,
    ranges: [[17, 36]],
    legend: [['cur', '방금 채운 행'], ['vis', '채운 칸']],
    gen() {
      const dp = Array.from({ length: N + 1 }, () => [0, 0, 0]), no2 = Array.from({ length: N + 1 }, () => [0, 0, 0]);
      dp[1][0] = 1; no2[1][0] = 1;
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), no2: no2.map(r => r.slice()), row: 1 };
      const vars = () => [['i', st.row]];
      rec.push(21, `1번 지점은 반드시 바닥이라 두 표 모두 dp[1][0] = 1에서 시작합니다.`, st, vars());
      for (let i = 2; i <= N; i++) {
        dp[i][0] = (dp[i - 1][0] + dp[i - 1][1] + dp[i - 1][2]) % MOD;
        dp[i][1] = dp[i - 1][0] * 2 % MOD;
        dp[i][2] = (dp[i - 1][1] + (dp[i - 2] ? dp[i - 2][0] : 0)) % MOD;
        no2[i][0] = (no2[i - 1][0] + no2[i - 1][1] + no2[i - 1][2]) % MOD;
        no2[i][1] = no2[i - 1][0];
        no2[i][2] = no2[i - 1][1];
        Object.assign(st, { dp: dp.map(r => r.slice()), no2: no2.map(r => r.slice()), row: i });
        rec.push(25, `${i}번 지점: 바닥이면 앞의 모든 상태 ${dp[i - 1].join(' + ')} = ${dp[i][0]}, 첫 선인장이면 ${dp[i - 1][0]}×2 = ${dp[i][1]}, 두 번째 선인장이면 ${dp[i - 1][1]} + ${dp[i - 2] ? dp[i - 2][0] : 0} = ${dp[i][2]}입니다. 높이 1만 쓰면 ${no2[i].join(', ')}입니다.`, st, vars());
      }
      const total = (dp[N][0] + dp[N][1] + dp[N][2]) % MOD, t2 = (no2[N][0] + no2[N][1] + no2[N][2]) % MOD;
      rec.push(35, `모든 맵 ${dp[N].join(' + ')} = ${total}가지에서 높이 1만 쓰는 맵 ${no2[N].join(' + ')} = ${t2}가지를 빼면 ${(total - t2 + MOD) % MOD}가지입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 7, OX = 46, OY = 46;
      const inner = gridSvg(N, C, k => {
        const r = Math.floor(k / C) + 1, c = k % C;
        if (c === 3) return { cls: 'blank', t: '' };
        const v = c < 3 ? s.dp[r][c] : s.no2[r][c - 4];
        const filled = r <= s.row;
        return { cls: !filled ? '' : r === s.row ? 'cur' : 'vis', t: filled ? v : '' };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / C));
      let lab = `<text class="cap" x="${OX + 4 + 1.5 * cs}" y="14" text-anchor="middle" style="font-size:13px">모든 맵 dp</text><text class="cap" x="${OX + 4 + 5.5 * cs}" y="14" text-anchor="middle" style="font-size:13px">높이 1만 no2Dp</text>`;
      ['바닥', '선인장1', '선인장2'].forEach((h, k) => { [k, k + 4].forEach(c => { lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${h}</text>`; }); });
      for (let r = 1; r <= N; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + (r - 1) * cs + cs / 2 + 4}" text-anchor="end">i=${r}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + C * cs + 16} ${OY + N * cs + 12}" role="img" aria-label="두 dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
