// ───────── 2240 자두나무 ─────────
{
  const T = 7, W = 2, JADOO = [1, 2, 2, 1, 1, 2, 1];

  SIMS['Main_2240_자두나무'] = {
    summary: `나무 두 그루에서 매초 한 그루의 자두가 떨어집니다. 자두는 1번 나무 아래에서 시작해 최대 W번까지 다른 나무로 옮겨 갈 수 있을 때, T초 동안 받을 수 있는 자두의 최대 개수를 구합니다.`,
    idea: `dp[i][j] = 지금까지 i-1번 움직여서 j초까지 받은 최대 개수입니다. 움직인 횟수가 정해지면 서 있는 나무도 정해집니다(짝수 번이면 1번, 홀수 번이면 2번). j초에는 직전에 그대로 있었거나(dp[i][j-1]) 한 번 움직여 왔으므로(dp[i-1][j-1]) 둘 중 큰 값을 가져오고, 그 초에 자두가 내 나무에서 떨어지면 1을 더합니다.`,
    input: `${T} ${W}\n${JADOO.join('\n')}`,
    output: '6',
    inputNote: `7초 동안 1, 2, 2, 1, 1, 2, 1번 나무 순서로 떨어지고 두 번까지 움직일 수 있습니다. 6번째 자두(2번 나무)는 세 번째 이동이 필요해서 놓칩니다.`,
    ranges: [[22, 38]],
    legend: [['cur', '지금 채우는 줄'], ['vis', '채운 칸'], ['path', '자두를 받은 칸 (+1)'], ['fresh', '이 줄의 나무에서 떨어지는 자두']],
    gen() {
      const dp = Array.from({ length: W + 2 }, () => Array(T + 1).fill(0));
      const st = { dp: dp.map(r => r.slice()), row: 0, got: [] };
      const rec = recorder();
      const vars = () => [['움직인 횟수', st.row ? st.row - 1 : '-'], ['서 있는 나무', st.row ? (st.row % 2 === 0 ? 2 : 1) : '-']];
      rec.push(23, `dp 표를 만듭니다. 0번째 줄(움직일 수 없는 가상의 줄)과 0초 열은 0입니다.`, st, vars());
      for (let i = 1; i < W + 2; i++) {
        const pos = i % 2 === 0 ? 2 : 1, got = [];
        for (let j = 1; j <= T; j++) { dp[i][j] = Math.max(dp[i - 1][j - 1], dp[i][j - 1]); if (JADOO[j - 1] === pos) { dp[i][j]++; got.push(j); } }
        Object.assign(st, { dp: dp.map(r => r.slice()), row: i, got });
        rec.push(29, `${i - 1}번 움직인 줄(${pos}번 나무 아래): 칸마다 왼쪽 칸과 왼쪽 위 칸 중 큰 값을 가져오고, ${pos}번 나무에서 떨어지는 ${got.join(', ')}초에 1을 더합니다 → ${dp[i].slice(1).join(', ')}.`, st, vars());
      }
      const res = Math.max(...dp.slice(1).map(r => r[T]));
      Object.assign(st, { row: 0, got: [] });
      rec.push(35, `마지막 열(${T}초)에서 가장 큰 값 ${J(res, '을/를')} 고르고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 48, X0 = 120, Y0 = 70;
      let o = `<text class="cap" x="4" y="${30}" style="font-size:13px">떨어지는 나무</text>`;
      JADOO.forEach((v, j) => {
        const pos = s.row ? (s.row % 2 === 0 ? 2 : 1) : 0;
        o += `<text class="cn" x="${X0 + (j + 1) * S + S / 2}" y="14" text-anchor="middle">${j + 1}초</text><g class="ac ${v === pos ? 'fresh' : ''}"><rect x="${X0 + (j + 1) * S + 3}" y="20" width="${S - 6}" height="${S - 18}" rx="5"/><text x="${X0 + (j + 1) * S + S / 2}" y="40" text-anchor="middle" style="font-size:14px">${v}</text></g>`;
      });
      s.dp.forEach((r, i) => {
        const y = Y0 + i * S;
        o += `<text class="cap" x="4" y="${y + S / 2 + 4}" style="font-size:12px">${i ? `${i - 1}번 이동 (${i % 2 === 0 ? 2 : 1}번)` : '가상의 줄'}</text>`;
        r.forEach((v, j) => {
          const filled = i <= Math.max(s.row, f.line === 35 ? W + 1 : 0) && i > 0 && j > 0;
          const cls = i === s.row && j > 0 ? (s.got.includes(j) ? 'path' : 'cur') : filled ? 'vis' : '';
          o += `<g class="ac ${cls}"><rect x="${X0 + j * S + 3}" y="${y + 3}" width="${S - 6}" height="${S - 6}" rx="5"/><text x="${X0 + j * S + S / 2}" y="${y + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${filled || !i || !j ? v : ''}</text></g>`;
        });
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + (T + 1) * S + 8} ${Y0 + (W + 2) * S + 6}" role="img" aria-label="자두나무 dp 표">${o}</svg>`;
    },
  };
}
