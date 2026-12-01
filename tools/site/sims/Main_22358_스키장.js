// ───────── 22358 스키장 ─────────
{
  const N = 5, K = 2, S = 1, T = 5;
  const CS = [[1, 2, 4], [1, 3, 2], [2, 4, 3], [3, 4, 5], [2, 5, 6], [4, 5, 1]];

  SIMS['Main_22358_스키장'] = {
    summary: `고도 순으로 번호가 매겨진 지점 N개 사이에 내려가는 스키 코스 M개가 있고, 코스마다 거꾸로 올라가는 리프트가 있습니다. 리프트를 최대 K번 탈 수 있을 때, S번 지점에서 출발해 T번 지점에 도착하기까지 스키를 타는 시간의 최댓값을 구합니다. 갈 수 없으면 -1입니다.`,
    idea: `dp[i][v] = 리프트를 i번 탄 상태로 v에 있을 때까지의 최대 스키 시간입니다. 코스는 항상 번호가 커지는 방향이라, 코스를 출발 지점 순으로 정렬해 한 번 훑으면 같은 리프트 횟수 안에서의 최댓값이 모두 퍼집니다. 그다음 리프트를 타서 코스의 끝 b에서 시작 a로 올라가 dp[i+1][a]를 갱신합니다. 이를 K번까지 반복하고 dp[i][T]의 최댓값이 답입니다.`,
    input: `${N} ${CS.length} ${K} ${S} ${T}\n${CS.map(c => c.join(' ')).join('\n')}`,
    output: '22',
    inputNote: `지점 5개, 코스 6개, 리프트 2번입니다. 리프트로 올라가 긴 코스(2→5, 3→4)를 다시 타면 시간이 늘어납니다.`,
    ranges: [[43, 89]],
    legend: [['cur', '방금 바뀐 칸'], ['vis', '도달한 칸 (값 = 최대 스키 시간)'], ['path', '도착 지점 T의 최댓값']],
    gen() {
      const cs = CS.slice().sort((x, y) => x[0] - y[0]);
      const dp = Array.from({ length: K + 1 }, () => Array(N + 1).fill(-1));
      dp[0][S] = 0;
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), ch: [], fin: false };
      const vars = () => [['리프트 횟수', st.lift ?? 0]];
      rec.push(57, `리프트 0번, ${S}번 지점에서 스키 시간 0으로 시작합니다. 행은 리프트를 탄 횟수, 열은 지점입니다.`, st, vars());
      for (let i = 0; i <= K; i++) {
        let before = dp[i].slice();
        for (const [a, b, t] of cs) { if (dp[i][a] < 0) continue; dp[i][b] = Math.max(dp[i][a] + t, dp[i][b]); }
        let ch = dp[i].map((v, j) => v !== before[j] ? [i, j] : null).filter(Boolean);
        Object.assign(st, { dp: dp.map(r => r.slice()), ch, lift: i });
        rec.push(67, `리프트 ${i}번 행: 코스를 출발 지점 순으로 훑어 내려갑니다. ${ch.length ? ch.map(([, j]) => `${j}번 지점 ${dp[i][j]}`).join(', ') : '새로 늘어난 지점이 없습니다'}.`, st, vars());
        if (i === K) break;
        before = dp[i + 1].slice();
        for (const [a, b] of cs) { if (dp[i][b] < 0) continue; dp[i + 1][a] = Math.max(dp[i][b], dp[i + 1][a]); }
        ch = dp[i + 1].map((v, j) => v !== before[j] ? [i + 1, j] : null).filter(Boolean);
        Object.assign(st, { dp: dp.map(r => r.slice()), ch });
        rec.push(80, `리프트를 한 번 더 타면 코스 끝에서 시작 지점으로 올라갑니다(시간은 그대로). 리프트 ${i + 1}번 행: ${ch.map(([, j]) => `${j}번 지점 ${dp[i + 1][j]}`).join(', ')}.`, st, vars());
      }
      const ans = Math.max(...dp.map(r => r[T]));
      Object.assign(st, { ch: [], fin: true });
      rec.push(87, `각 행의 ${T}번 지점 값(${dp.map(r => r[T]).join(', ')}) 중 최댓값 ${J(ans, '이/가')} 답이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 70, OY = 28;
      const best = Math.max(...s.dp.map(r => r[T]));
      const inner = gridSvg(K + 1, N, k => {
        const r = Math.floor(k / N), c = k % N + 1, v = s.dp[r][c];
        const isCh = s.ch.some(([a, b]) => a === r && b === c);
        const cls = s.fin && c === T && v === best && v >= 0 ? 'path' : isCh ? 'cur' : v >= 0 ? 'vis' : '';
        return { cls, t: v >= 0 ? v : '-' };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / N));
      let lab = '';
      for (let c = 1; c <= N; c++) lab += `<text class="cn" x="${OX + 4 + (c - 1) * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${c}번${c === S ? '(S)' : c === T ? '(T)' : ''}</text>`;
      for (let r = 0; r <= K; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">리프트 ${r}</text>`;
      let cl = `<text class="cn" x="4" y="${OY + (K + 1) * cs + 26}">코스: ${CS.map(([a, b, t]) => `${a}→${b}(${t})`).join(', ')}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + N * cs + 16} ${OY + (K + 1) * cs + 34}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g>${cl}</svg>`;
    },
  };
}
