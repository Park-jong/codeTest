// ───────── 30621 어? 금지 ─────────
{
  const T = [2, 4, 5, 7, 9, 12], B = [2, 3, 1, 4, 3, 5], C = [5, 3, 4, 6, 2, 7], N = T.length;

  SIMS['Main_30621_dp_어금지'] = {
    summary: `"어?"를 외칠 수 있는 시각 tᵢ가 N개 있고, tᵢ에 외치려면 시각 tᵢ - bᵢ부터 그 직전까지 외친 적이 없어야 합니다(정확히 tᵢ - bᵢ에 외쳐도 안 됨). 외치면 cᵢ만큼 혼란이 생길 때, 혼란 합의 최댓값을 구합니다.`,
    idea: `dp[i] = 앞의 i개 시각까지만 볼 때의 최대 혼란입니다. i번째에 외치지 않으면 dp[i-1], 외치면 tᵢ - bᵢ보다 앞선 시각들까지의 최댓값에 cᵢ를 더합니다. 시각이 정렬되어 있으니 "tᵢ - bᵢ보다 작은 마지막 시각"을 이분 탐색으로 찾으면 O(N log N)입니다.`,
    input: `${N}\n${T.join(' ')}\n${B.join(' ')}\n${C.join(' ')}`,
    output: '16',
    inputNote: `외칠 수 있는 시각 6개입니다. 혼란이 큰 시각끼리 쉬는 구간이 겹치면 둘 중 하나만 고를 수 있습니다.`,
    ranges: [[29, 52]],
    legend: [['cur', '지금 보는 시각'], ['pathsoft', '외치면 안 되는 구간 [t - b, t)'], ['fresh', '이어 붙일 수 있는 마지막 시각'], ['vis', '채운 dp']],
    gen() {
      const t = [0, ...T], dp = Array(N + 1).fill(null); dp[0] = 0;
      const rec = recorder();
      const st = { dp: dp.slice(), cur: -1, j: -1 };
      const vars = () => [['i', st.cur < 0 ? '-' : st.cur]];
      rec.push(30, `dp[0] = 0(아무 시각도 보지 않음)에서 시작합니다.`, st, vars());
      for (let i = 1; i <= N; i++) {
        const target = t[i] - B[i - 1];
        let l = 0, r = N, j = 0;
        while (l <= r) { const m = (l + r) >> 1; if (t[m] < target) { j = m; l = m + 1; } else r = m - 1; }
        const take = dp[j] + C[i - 1];
        dp[i] = Math.max(dp[i - 1], take);
        Object.assign(st, { dp: dp.slice(), cur: i, j });
        rec.push(33, `시각 ${t[i]}: 외치려면 ${target}부터 쉬어야 하므로 그보다 앞선 마지막 시각은 ${j ? `${j}번째(시각 ${t[j]})` : '없음'}입니다. 외치면 dp[${j}] + ${C[i - 1]} = ${take}, 안 외치면 dp[${i - 1}] = ${dp[i - 1]}. 큰 값 ${J(dp[i], '을/를')} 저장합니다.`, st, vars());
      }
      Object.assign(st, { cur: -1, j: -1 });
      rec.push(35, `dp[${N}] = ${dp[N]}이 최대 혼란이고, 실제 실행 결과와 같습니다.`.replace(`= ${dp[N]}이`, `= ${J(dp[N], '이/가')}`), st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X0 = 30, U = 34, Y = 50;
      const tMax = T[N - 1] + 1;
      let o = `<line x1="${X0}" y1="${Y}" x2="${X0 + tMax * U}" y2="${Y}" style="stroke:var(--line);stroke-width:2"/>`;
      for (let x = 0; x <= tMax; x++) o += `<text class="cn" x="${X0 + x * U}" y="${Y + 40}" text-anchor="middle">${x}</text>`;
      if (s.cur > 0) { const a = T[s.cur - 1] - B[s.cur - 1]; o += `<g class="ac pathsoft"><rect x="${X0 + a * U}" y="${Y - 18}" width="${B[s.cur - 1] * U}" height="36" rx="6"/></g>`; }
      T.forEach((tt, i) => {
        const idx = i + 1, cls = idx === s.cur ? 'cur' : idx === s.j ? 'fresh' : s.dp[idx] != null ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${X0 + tt * U - 14}" y="${Y - 14}" width="28" height="28" rx="14"/><text x="${X0 + tt * U}" y="${Y + 5}" text-anchor="middle" style="font-size:12px">${C[i]}</text></g>`;
        o += `<text x="${X0 + tt * U}" y="${Y + 62}" text-anchor="middle" style="font-size:12px;font-weight:700">${s.dp[idx] != null ? s.dp[idx] : ''}</text>`;
      });
      o += `<text class="cn" x="4" y="${Y - 26}">원 안 = 혼란 c, 아래 굵은 수 = dp</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + tMax * U} ${Y + 70}" role="img" aria-label="시각 축">${o}</svg>`;
    },
  };
}
