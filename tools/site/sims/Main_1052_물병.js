// ───────── 1052 물병 ─────────
{
  const N = 11, K = 2;

  SIMS['Main_1052_물병'] = {
    summary: `1리터씩 든 물병 N개가 있고, 같은 양이 든 두 병을 하나로 합칠 수 있습니다. 비어 있지 않은 병을 K개 이하로 만들기 위해 1리터 병을 최소 몇 개 사야 하는지 구합니다.`,
    idea: `합치기만 하면 병마다 물의 양은 2의 거듭제곱이 됩니다. 그래서 2의 거듭제곱 K개 이하로 N 이상을 만들면서 넘치는 양(= 사야 할 병 수)을 최소로 하면 됩니다. 병을 하나씩 두 배로 키워 합이 N을 넘는 순간의 넘친 양을 기록하고, 마지막 두 배는 취소해 합이 N보다 작게 만든 뒤 다음 병으로 나머지를 채웁니다.`,
    input: `${N} ${K}`,
    output: '1',
    inputNote: `물병 11개, 최대 2병. 11 = 8 + 2 + 1이라 3병이 되므로, 1병을 사서 12 = 8 + 4로 만듭니다.`,
    ranges: [[18, 37]],
    legend: [['cur', '지금 키우는 병'], ['vis', '정해 둔 병'], ['path', 'N을 넘긴 순간'], ['dep', '되돌린 병']],
    gen() {
      const arr = Array(K).fill(0);
      const st = { arr, sum: 0, i: -1, over: false, back: false, result: null, cands: [] };
      const rec = recorder();
      const vars = () => [['병', arr.join(' + ') + ` = ${st.sum}`], ['넘친 양 후보', st.cands.join(', ') || '-'], ['result', st.result ?? '-']];
      rec.push(19, `병 ${K}개로 ${N}리터 이상을 만들어 봅니다. 병은 2의 거듭제곱 양만 될 수 있습니다.`, st, vars());
      for (let i = 0; i < K; i++) {
        st.i = i; st.back = false;
        while (st.sum < N) {
          const first = arr[i] === 0;
          if (first) { arr[i] = 1; st.sum += 1; } else { st.sum += arr[i]; arr[i] <<= 1; }
          st.over = st.sum >= N;
          rec.push(first ? 25 : 29, `${i + 1}번 병을 ${arr[i]}리터로 키웁니다. 합 ${st.sum}${st.over ? ` ≥ ${N}` : ` < ${N}`}.`, st, vars());
        }
        st.cands.push(st.sum - N); st.result = Math.min(st.result ?? Infinity, st.sum - N);
        rec.push(32, `${N}리터를 넘어 ${st.sum - N}리터가 넘칩니다 → 병 ${st.sum - N}개를 사면 됩니다. 후보 최솟값 ${st.result}.`, st, vars());
        arr[i] >>= 1; st.sum -= arr[i]; st.over = false; st.back = true;
        rec.push(34, `마지막 두 배를 취소해 ${i + 1}번 병을 ${arr[i]}리터로 되돌립니다(합 ${st.sum}). 남은 양은 다음 병으로 채워 봅니다.`, st, vars());
      }
      st.i = -1; st.back = false;
      rec.push(36, `가장 적게 넘친 경우는 ${st.result}리터, 즉 물병 ${st.result}개를 사면 됩니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 12, BASE = 230, BW = 80;
      let o = `<line class="midl ok" x1="20" y1="${BASE - N * U}" x2="${80 + K * 120}" y2="${BASE - N * U}"/><text class="mk strong" x="${84 + K * 120}" y="${BASE - N * U + 4}">N = ${N}</text>`;
      let stack = 0;
      s.arr.forEach((v, i) => {
        const x = 60 + i * 120, cls = i === s.i ? (s.over ? 'path' : s.back ? 'dep' : 'cur') : v ? 'vis' : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x}" y="${BASE - Math.max(v, 0.3) * U}" width="${BW}" height="${Math.max(v, 0.3) * U}" rx="6"/></g><text class="cap" x="${x + BW / 2}" y="${BASE - v * U - 8}" text-anchor="middle">${v}L</text><text class="cn" x="${x + BW / 2}" y="${BASE + 18}" text-anchor="middle">${i + 1}번 병</text>`;
        stack += v;
      });
      o += `<text class="cap" x="${80 + K * 120}" y="${BASE - 10}">합 ${s.sum}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${180 + K * 120} ${BASE + 28}" style="max-width:520px" role="img" aria-label="물병">${o}</svg>`;
    },
  };
}
