// ───────── 23257 비트코인은 신이고 나는 무적이다 ─────────
{
  const M = 3, RAW = [-1, 2, -4], V = RAW.map(Math.abs), MAXV = 8;

  SIMS['Main_23257_비트코인은신이고나는무적이다'] = {
    summary: `정수 N개 중에서 중복을 허용해 정확히 M개를 골라, 그 절댓값들을 모두 XOR한 값의 최댓값을 구합니다.`,
    idea: `값이 1023 이하라 XOR 결과도 1024가지뿐입니다. dp[x] = "x를 만들 수 있는가"를 고른 개수마다 갱신합니다. 같은 수를 두 번 XOR하면 사라지므로 k개로 만들 수 있는 값은 k+2개로도 만들 수 있습니다. 그래서 배열을 지우지 않고 짝·홀 두 개(dp[0], dp[1])만 번갈아 쓰며, 마지막에 dp[M % 2]에서 가장 큰 값을 찾습니다.`,
    input: `${RAW.length} ${M}\n${RAW.join(' ')}`,
    output: '7',
    inputNote: `수 3개(−1, 2, −4 → 절댓값 1, 2, 4)에서 3개를 고릅니다. 1 ⊕ 2 ⊕ 4 = 7.`,
    ranges: [[23, 44]],
    legend: [['cur', '지금 읽는 줄'], ['dep', '지금 이어 붙이는 값 j'], ['path', '새로 만들 수 있게 된 값'], ['vis', '만들 수 있는 값']],
    gen() {
      const dp = [Array(MAXV).fill(false), Array(MAXV).fill(false)];
      const st = { dp, read: -1, j: -1, fresh: [], ans: -1 };
      const rec = recorder();
      const set = r => dp[r].map((b, x) => b ? x : -1).filter(x => x >= 0).join(', ') || '없음';
      const vars = () => [['dp[0] (짝수 개)', set(0)], ['dp[1] (홀수 개)', set(1)]];
      V.forEach(v => { dp[1][v] = true; }); st.fresh = [...V];
      rec.push(27, `절댓값 ${J(V.join(', '), '을/를')} 구하고, 하나만 고른 결과로 dp[1]에 표시합니다.`, st, vars());
      st.fresh = [];
      for (let i = 0; i < M; i++) {
        const r = i % 2, w = (i + 1) % 2; st.read = r;
        const src = dp[r].map((b, x) => (b && x >= 1 ? x : -1)).filter(x => x >= 0);
        if (!src.length) { st.j = -1; rec.push(31, `i = ${i}: dp[${r}]에 아직 아무 값도 없어 넘어갑니다.`, st, vars()); continue; }
        for (const j of src) {
          st.j = j; st.fresh = [];
          for (const v of V) { const x = j ^ v; if (!dp[w][x]) st.fresh.push(x); dp[w][x] = true; }
          rec.push(33, `i = ${i}: dp[${r}]의 ${j}(${j.toString(2).padStart(3, '0')})에 ${V.join(', ')}를 하나씩 XOR → ${J(V.map(v => j ^ v).join(', '), '을/를')} dp[${w}]에 표시합니다.`, st, vars());
        }
      }
      st.read = M % 2; st.j = -1; st.fresh = [];
      for (let x = MAXV - 1; x > 0; x--) if (dp[M % 2][x]) { st.ans = x; break; }
      rec.push(40, `${M}개를 고른 결과는 dp[${M % 2}]에 있습니다. 가장 큰 값 ${J(`${st.ans}(${st.ans.toString(2)})`, '이/가')} 답입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 52, X0 = 110;
      let o = '';
      for (let x = 0; x < MAXV; x++) o += `<text class="cap" x="${X0 + x * C + C / 2}" y="18" text-anchor="middle">${x}</text><text class="cn" x="${X0 + x * C + C / 2}" y="32" text-anchor="middle">${x.toString(2).padStart(3, '0')}</text>`;
      [0, 1].forEach(r => {
        const y = 42 + r * 62;
        o += `<text class="cap${s.read === r ? '' : ''}" x="6" y="${y + 24}">dp[${r}]</text><text class="cn" x="6" y="${y + 40}">${r ? '홀수 개' : '짝수 개'}${s.read === r ? ' · 읽는 중' : ''}</text>`;
        for (let x = 0; x < MAXV; x++) {
          const on = s.dp[r][x], isAns = s.ans === x && r === M % 2;
          const cls = isAns ? 'path' : s.read === r && x === s.j ? 'dep' : r !== s.read && s.fresh.includes(x) ? 'path' : on ? 'vis' : 'blank';
          o += `<g class="ac ${cls}"><rect x="${X0 + x * C + 3}" y="${y}" width="${C - 6}" height="46" rx="7"/><text x="${X0 + x * C + C / 2}" y="${y + 29}" text-anchor="middle">${on ? '○' : ''}</text></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + MAXV * C + 6} 160" role="img" aria-label="만들 수 있는 XOR 값">${o}</svg>`;
    },
  };
}
