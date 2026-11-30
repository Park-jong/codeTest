// ───────── 25759 들판 건너가기 ─────────
{
  const A = [2, 7, 6, 1, 3, 9], VMAX = 9;

  SIMS['Main_25759_들판건너가기'] = {
    summary: `꽃 N송이가 일렬로 피어 있고 송이마다 아름다움 값이 있습니다. 왼쪽부터 걸으며 몇 송이를 따서, 딴 순서대로 놓았을 때 이웃한 두 꽃의 값 차이의 제곱을 모두 더한 값이 최대가 되게 합니다.`,
    idea: `꽃의 값은 1~100뿐이라, 꽃 위치 대신 "마지막으로 딴 꽃의 값"을 상태로 씁니다. dp[v] = 지금까지 본 꽃으로 만든, 값 v인 꽃으로 끝나는 꽃다발의 최대 아름다움입니다. 새 꽃 a를 볼 때마다 모든 v에 대해 dp[v] + (v − a)²의 최댓값으로 dp[a]를 갱신합니다. 꽃을 하나 더 붙여도 아름다움이 줄지 않으니 답은 마지막 꽃으로 끝나는 dp[A_N]입니다.`,
    input: `${A.length}\n${A.join(' ')}`,
    output: '125',
    inputNote: `꽃 6송이. 전부 따는 것보다 6과 3을 건너뛰는 편이 더 아름답습니다.`,
    ranges: [[16, 28]],
    legend: [['cur', '지금 보는 꽃 / 갱신할 dp[a]'], ['dep', '이어 붙여 보는 dp[v]'], ['vis', '이미 지나온 꽃 · 값이 있는 dp'], ['path', '방금 갱신된 값']],
    gen() {
      const st = { i: 0, dp: Array(VMAX + 1).fill(-1), j: -1, max: null, upd: -1, done: false };
      const rec = recorder();
      const vars = calc => [['지금 꽃', st.i < A.length ? `${st.i + 1}번째, 값 ${A[st.i]}` : '-'], ['max', st.max ?? '-'], ['계산', calc || '-']];
      st.dp[A[0]] = 0; st.upd = A[0];
      rec.push(18, `첫 꽃(값 ${A[0]})만 딴 꽃다발은 이웃이 없으니 아름다움 0입니다. dp[${A[0]}] = 0, 나머지는 아직 없음(-1).`, st, vars());
      for (let i = 1; i < A.length; i++) {
        const a = A[i];
        Object.assign(st, { i, j: -1, max: 0, upd: -1 });
        rec.push(20, `${i + 1}번째 꽃(값 ${a})을 지금까지의 꽃다발 뒤에 붙여 봅니다. 새로 시작하는 경우를 위해 max = 0에서 출발합니다.`, st, vars());
        for (let j = 1; j <= VMAX; j++) {
          if (st.dp[j] < 0) continue;
          const sub = j - a, cand = st.dp[j] + sub * sub, before = st.max;
          st.j = j; st.max = Math.max(cand, st.max);
          rec.push(24, `값 ${J(j, '으로/로')} 끝나는 꽃다발(${st.dp[j]}) 뒤에 ${J(a, '을/를')} 붙이면 ${st.dp[j]} + (${j} − ${a})² = ${cand}${cand > before ? ', max를 갱신합니다.' : `, max ${before} 그대로.`}`, st, vars(`${st.dp[j]} + ${sub * sub} = ${cand}`));
        }
        const old = st.dp[a]; st.j = -1;
        st.dp[a] = Math.max(st.max, old); st.upd = a;
        rec.push(26, old >= 0 && old >= st.max ? `dp[${a}]의 기존 값 ${J(old, '이/가')} 더 커서 그대로 둡니다.` : `dp[${a}] = max(${st.max}, ${old < 0 ? '없음' : old}) = ${st.dp[a]}. 값 ${J(a, '으로/로')} 끝나는 꽃다발의 최댓값입니다.`, st, vars());
      }
      Object.assign(st, { i: A.length, j: -1, upd: A.at(-1), done: true });
      rec.push(28, `마지막 꽃으로 끝나는 dp[${A.at(-1)}] = ${st.dp[A.at(-1)]}가 답입니다 (2 → 7 → 1 → 9, 6과 3은 건너뜀). 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52, X0 = 96;
      let o = `<text class="cap" x="8" y="38">꽃 (순서대로)</text>`;
      A.forEach((a, k) => {
        const cls = s.done ? ([0, 1, 3, 5].includes(k) ? 'path' : 'gone') : k === s.i ? 'cur' : k < s.i ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${X0 + k * S + 2}" y="14" width="${S - 4}" height="${S - 8}" rx="8"/><text x="${X0 + k * S + S / 2}" y="${14 + S / 2}" text-anchor="middle">${a}</text></g><text class="cn" x="${X0 + k * S + S / 2}" y="${14 + S + 6}" text-anchor="middle">${k + 1}번째</text>`;
      });
      const Y = 120, W = 44, XD = 60;
      o += `<text class="cap" x="8" y="${Y - 10}">dp[값] = 그 값의 꽃으로 끝나는 꽃다발의 최대 아름다움</text>`;
      for (let v = 1; v <= VMAX; v++) {
        const x = XD + (v - 1) * W, val = s.dp[v];
        const cls = v === s.upd ? (s.j < 0 ? 'path' : 'cur') : v === s.j ? 'dep' : (!s.done && s.i < A.length && v === A[s.i]) ? 'cur' : val >= 0 ? 'vis' : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${Y}" width="${W - 4}" height="${W}" rx="7"/><text x="${x + W / 2}" y="${Y + W / 2 + 5}" text-anchor="middle" style="font-size:${val >= 100 ? 13 : 15}px">${val >= 0 ? val : '−'}</text></g><text class="cn" x="${x + W / 2}" y="${Y + W + 14}" text-anchor="middle">${v}</text>`;
      }
      o += `<text class="cn" x="${XD - 8}" y="${Y + W + 14}" text-anchor="end">값</text>`;
      return `<svg class="anim-svg" viewBox="0 0 470 ${Y + W + 24}" role="img" aria-label="꽃과 dp 배열">${o}</svg>`;
    },
  };
}
