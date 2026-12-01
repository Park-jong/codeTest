// ───────── 6988 타일 밟기 ─────────
{
  const A = [2, 3, 5, 7, 8, 11, 13], N = A.length;

  SIMS['Main_6988_타일밟기'] = {
    summary: `증가하는 자연수가 적힌 타일 N개가 한 줄로 있습니다. 적힌 수가 일정한 값만큼 커지도록(등차수열) 타일을 3개 이상 골라 밟을 때, 밟은 수의 합의 최댓값을 구합니다. 그런 방법이 없으면 0입니다.`,
    idea: `dp[j][i] = 마지막 두 타일이 A[j], A[i]인 등차수열의 최대 합입니다. 차이 d = A[i] - A[j]이면 그 앞 타일은 A[j] - d여야 하고, 그 값이 있는지는 값→위치 배열로 O(1)에 알 수 있습니다. 있으면 dp[그 위치][j] + A[i]로 수열을 늘리고(이때만 3개 이상이라 답 후보), 없으면 두 타일만의 합 A[j] + A[i]로 시작합니다.`,
    input: `${N}\n${A.join(' ')}`,
    output: '26',
    inputNote: `타일 7개입니다. 2, 5, 8, 11(차이 3)이 네 개짜리라 합 26으로 가장 크고, 3, 8, 13(24)이나 3, 7, 11(21) 같은 세 개짜리는 그보다 작습니다.`,
    ranges: [[26, 45]],
    legend: [['cur', '이번에 늘린 수열 (3개 이상)'], ['fresh', '이번에 두 개로 시작한 칸'], ['path', '3개 이상인 수열'], ['vis', '두 개짜리']],
    gen() {
      const pos = new Map(A.map((v, i) => [v, i]));
      const dp = Array.from({ length: N }, () => Array(N).fill(null)), ext = Array.from({ length: N }, () => Array(N).fill(false));
      const rec = recorder();
      let max = 0;
      const st = { dp: dp.map(r => r.slice()), ext: ext.map(r => r.slice()), col: -1 };
      const vars = () => [['max', max]];
      rec.push(27, `열 i는 마지막 타일, 행 j는 그 바로 앞 타일입니다. i를 하나씩 늘리며 dp[j][i]를 채웁니다.`, st, vars());
      for (let i = 1; i < N; i++) {
        const notes = [];
        for (let j = 0; j < i; j++) {
          const sub = A[i] - A[j], two = A[j] - sub;
          if (two < 1 || !pos.has(two)) dp[j][i] = A[i] + A[j];
          else {
            const p = pos.get(two);
            dp[j][i] = dp[p][j] + A[i]; ext[j][i] = true;
            const improved = dp[j][i] > max;
            max = Math.max(max, dp[j][i]);
            notes.push(`${A[j]} 앞에 차이 ${sub}만큼 작은 ${J(two, '이/가')} 있어 dp = ${dp[p][j]} + ${A[i]} = ${improved ? J(dp[j][i], '으로/로') + ' 최댓값을 바꿉니다' : dp[j][i]}`);
          }
        }
        Object.assign(st, { dp: dp.map(r => r.slice()), ext: ext.map(r => r.slice()), col: i });
        rec.push(notes.length ? 39 : 36, `마지막 타일 ${A[i]}: ${notes.length ? notes.join(' / ') + '.' : '앞에 같은 차이로 이어지는 타일이 없어 모두 두 타일의 합으로 시작합니다.'}`, st, vars());
      }
      Object.assign(st, { col: -1 });
      rec.push(44, `3개 이상 밟는 합 중 최댓값은 ${max}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 50, OY = 32;
      const inner = gridSvg(N, N, k => {
        const j = Math.floor(k / N), i = k % N;
        if (j >= i) return { cls: 'blank', t: '' };
        const v = s.dp[j][i];
        if (v == null) return { cls: '', t: '' };
        const cls = i === s.col ? (s.ext[j][i] ? 'cur' : 'fresh') : s.ext[j][i] ? 'path' : 'vis';
        return { cls, t: v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / N));
      let lab = '';
      for (let c = 0; c < N; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle" style="font-weight:700">${A[c]}</text>`;
      for (let r = 0; r < N; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end" style="font-weight:700">${A[r]}</text>`;
      lab += `<text class="cn" x="4" y="14">j ↓  i →</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + N * cs + 16} ${OY + N * cs + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
