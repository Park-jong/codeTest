// ───────── 1749 점수따먹기 ─────────
{
  const MAT = [[-1, 2, -3], [4, -2, 5], [-6, 3, 4]], N = MAT.length, M = MAT[0].length;

  SIMS['Main_1749_dp_점수따먹기'] = {
    summary: `N×M 행렬의 칸마다 정수(음수 포함)가 적혀 있습니다. 직사각형 모양의 부분 행렬을 하나 골라 그 안의 수를 모두 더할 때, 얻을 수 있는 합의 최댓값을 구합니다.`,
    idea: `열 구간 [j, k]를 정하면 각 행의 그 구간 합이 하나의 수가 되고, 문제는 "연속한 행들의 합 최대"인 카데인 알고리즘이 됩니다. 행마다 누적합으로 구간 합을 O(1)에 구하고, dp[j][k] = max(dp[j][k] + 이번 행 구간 합, 이번 행 구간 합)으로 위에서 이어 붙일지 새로 시작할지 고릅니다. 모든 dp 값 중 최댓값이 답입니다.`,
    input: `${N} ${M}\n${MAT.map(r => r.join(' ')).join('\n')}`,
    output: '10',
    inputNote: `3×3 행렬입니다. 음수가 섞여 있어 어느 행·열까지 묶을지가 중요합니다.`,
    ranges: [[13, 34]],
    legend: [['cur', '이번에 보는 행의 열 구간'], ['path', '최댓값을 주는 직사각형']],
    gen() {
      const sum = MAT.map(r => { const s = [0]; r.forEach(v => s.push(s[s.length - 1] + v)); return s; });
      const dp = Array.from({ length: M }, () => Array(M).fill(0)), top = Array.from({ length: M }, () => Array(M).fill(0));
      let result = -Infinity, best = null;
      const rec = recorder();
      const st = { dp: null, row: -1, j: -1, kk: -1, top: -1, best: null };
      const vars = () => [['result', result === -Infinity ? '-∞' : result]];
      rec.push(19, `행마다 누적합을 만들어 둡니다. 이제 행을 하나씩 내려가며 열 구간 [j, k]마다 카데인 알고리즘을 진행합니다.`, st, vars());
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < M; j++) {
          const parts = [];
          for (let k = j; k < M; k++) {
            const cur = sum[i][k + 1] - sum[i][j];
            if (dp[j][k] + cur >= cur && i > 0) dp[j][k] += cur; else { dp[j][k] = cur; top[j][k] = i; }
            if (dp[j][k] > result) { result = dp[j][k]; best = [top[j][k], i, j, k]; }
            parts.push(`[${j + 1}~${k + 1}열] ${cur} → dp ${dp[j][k]}`);
          }
          Object.assign(st, { dp: dp.map(r => r.slice()), row: i, j, kk: M - 1, top: top[j][M - 1], best: null, tops: top.map(r => r.slice()) });
          rec.push(28, `${i + 1}행, 시작 열 ${j + 1}: ${parts.join(', ')}. 지금까지 최댓값은 ${result}입니다.`, st, vars());
        }
      }
      Object.assign(st, { row: -1, j: -1, best });
      rec.push(34, `가장 큰 합은 ${best[0] === best[1] ? best[0] + 1 : `${best[0] + 1}~${best[1] + 1}`}행, ${best[2] + 1}~${best[3] + 1}열 직사각형의 ${result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52, gap = 60;
      let o = `<text class="cap" x="4" y="16">행렬</text>`;
      for (let r = 0; r < N; r++) for (let c = 0; c < M; c++) {
        let cls = '';
        if (s.best) { const [t, b, l, rr] = s.best; if (r >= t && r <= b && c >= l && c <= rr) cls = 'path'; }
        else if (s.row >= 0 && c >= s.j) cls = r === s.row ? 'cur' : '';
        o += `<g class="ac ${cls}"><rect x="${4 + c * S + 2}" y="${26 + r * S + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${4 + c * S + S / 2}" y="${26 + r * S + S / 2 + 5}" text-anchor="middle">${MAT[r][c]}</text></g>`;
      }
      const ox = 4 + M * S + gap;
      o += `<text class="cap" x="${ox}" y="16">dp[j][k] (j행 k열)</text>`;
      for (let j = 0; j < M; j++) for (let k = 0; k < M; k++) {
        const v = s.dp && k >= j ? s.dp[j][k] : '';
        const cls = s.dp && k >= j && j === s.j && s.row >= 0 ? 'cur' : '';
        o += `<g class="ac ${cls}"><rect x="${ox + k * S + 2}" y="${26 + j * S + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${ox + k * S + S / 2}" y="${26 + j * S + S / 2 + 5}" text-anchor="middle">${v}</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${ox + M * S + 10} ${32 + Math.max(N, M) * S}" role="img" aria-label="행렬과 dp 표">${o}</svg>`;
    },
  };
}
