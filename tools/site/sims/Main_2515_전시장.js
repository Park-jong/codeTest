// ───────── 2515 전시장 ─────────
{
  const S = 3, PICS = [[9, 60], [4, 50], [12, 30], [6, 70], [7, 40]]; // [높이, 가격]
  const N = PICS.length;

  SIMS['Main_2515_전시장'] = {
    summary: `폭이 같은 그림들을 겹쳐 걸 때, 앞 그림 위로 보이는 부분의 높이가 S 이상인 그림만 팔 수 있습니다. 그림의 높이와 가격이 주어질 때 팔 수 있는 그림 가격 합의 최댓값을 구합니다.`,
    idea: `높이 순으로 정렬하면, 고른 그림들은 뒤로 갈수록 높이가 S 이상씩 커지면 됩니다(나머지 그림은 맨 뒤에 숨기면 됩니다). dp[i] = 낮은 그림 i개까지 봤을 때의 최대 합으로 두고, i번째를 고르지 않거나, 고르면 높이가 h - S 이하인 그림들까지의 dp에 가격을 더합니다. 그 위치는 이분 탐색으로 찾습니다.`,
    input: `${N} ${S}\n${PICS.map(p => p.join(' ')).join('\n')}`,
    output: '160',
    inputNote: `S = 3. 높이 6, 9, 12인 그림을 고르면 서로 3씩 차이 나서 모두 보이고 70 + 60 + 30 = 160입니다.`,
    ranges: [[25, 52]],
    legend: [['cur', '지금 보는 그림'], ['dep', '함께 고를 수 있는 마지막 그림'], ['path', 'dp 값이 바뀐 칸']],
    gen() {
      const p = [...PICS].sort((a, b) => a[0] - b[0]), dp = Array(N + 1).fill(0);
      const bs = h => { let lo = 0, hi = N - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (p[m][0] <= h) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
      const st = { p, dp: dp.slice(), i: 0, j: -2 };
      const rec = recorder();
      const vars = () => [['dp', dp.join(' ')]];
      rec.push(26, `그림을 높이 순서로 정렬하면 ${p.map(x => `${x[0]}(${x[1]})`).join(', ')}입니다.`, st, vars());
      for (let i = 1; i <= N; i++) {
        const [h, c] = p[i - 1], j = bs(h - S), take = dp[j + 1] + c;
        dp[i] = Math.max(dp[i - 1], take);
        Object.assign(st, { dp: dp.slice(), i, j });
        rec.push(29, `높이 ${h}(가격 ${c}): 높이 ${h - S} 이하인 그림은 ${j < 0 ? '없어서' : `${j + 1}번째까지라`} 고르면 dp[${j + 1}] + ${c} = ${take}, 안 고르면 dp[${i - 1}] = ${dp[i - 1]}. 더 큰 값 dp[${i}] = ${dp[i]}.`, st, vars());
      }
      st.i = 0; st.j = -2;
      rec.push(31, `${J(`dp[${N}] = ${dp[N]}`, '이/가')} 답이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 72, X0 = 80, BASE = 170, K = 10;
      let o = '';
      s.p.forEach(([h, c], k) => {
        const cls = k + 1 === s.i ? 'cur' : k === s.j && s.i > 0 ? 'dep' : '';
        o += `<g class="ac ${cls}"><rect x="${X0 + k * W + 6}" y="${BASE - h * K}" width="${W - 12}" height="${h * K}" rx="5"/><text x="${X0 + k * W + W / 2}" y="${BASE - h * K + 18}" text-anchor="middle" style="font-size:13px">${h}</text></g><text class="cn" x="${X0 + k * W + W / 2}" y="${BASE + 16}" text-anchor="middle">${c}원</text>`;
      });
      o += `<text class="cn" x="4" y="${BASE + 50}">dp</text>`;
      s.dp.forEach((v, k) => { o += `<g class="ac ${k === s.i && s.i > 0 ? 'path' : ''}"><rect x="${X0 - W / 2 + k * W + 10}" y="${BASE + 30}" width="${W - 20}" height="30" rx="5"/><text x="${X0 + k * W - W / 2 + W / 2}" y="${BASE + 50}" text-anchor="middle" style="font-size:13px">${v}</text></g><text class="cn" x="${X0 + k * W}" y="${BASE + 76}" text-anchor="middle">${k}</text>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * W + 30} ${BASE + 84}" role="img" aria-label="그림 높이와 dp">${o}</svg>`;
    },
  };
}
