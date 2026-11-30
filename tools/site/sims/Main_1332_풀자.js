// ───────── 1332 풀자 ─────────
{
  const V = 6, P = [5, 1, 8, 2, 9, 4, 3], N = P.length;
  const hop = (a, b) => { const r = []; let x = a; while (x < b) { x = Math.min(b, x + 2); r.push(x); } return r; }; // a에서 b까지 최대한 2칸씩

  SIMS['Main_1332_풀자'] = {
    summary: `문제를 1번부터 풀고, 다음에는 바로 다음 문제나 한 문제 건너뛴 문제를 풉니다. 지금까지 푼 문제들의 흥미도 최댓값과 최솟값의 차이가 V 이상이 되면 그만둡니다. 풀어야 하는 문제 수의 최솟값을 구합니다(끝까지 안 멈추면 N).`,
    idea: `멈추려면 흥미도 차이가 V 이상인 두 문제 i < j를 둘 다 풀어야 합니다. 그런 쌍마다 1번 → i → j를 최대한 2칸씩 건너뛰며 가는 것이 가장 적게 푸는 방법이고, 그 개수는 1 + ⌈i/2⌉ + ⌈(j−i)/2⌉입니다. 모든 쌍 중 최솟값이 답입니다.`,
    input: `${N} ${V}\n${P.join(' ')}`,
    output: '3',
    inputNote: `문제 7개, V = 6.`,
    ranges: [[23, 32]],
    legend: [['dep', '흥미도 차이가 V 이상인 두 문제'], ['path', '풀게 되는 문제'], ['vis', '건너뛴 문제']],
    gen() {
      const st = { i: -1, j: -1, solved: [], result: N, cnt: null };
      const rec = recorder();
      const vars = () => [['지금 쌍', st.i >= 0 ? `${J(`${st.i + 1}번(${P[st.i]})`, '과/와')} ${st.j + 1}번(${P[st.j]})` : '-'], ['푸는 문제 수', st.cnt ?? '-'], ['result', st.result]];
      rec.push(24, `멈추지 않으면 ${N}문제를 다 풀게 됩니다. 흥미도 차이가 ${V} 이상인 쌍을 찾아봅니다.`, st, vars());
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        if (Math.abs(P[i] - P[j]) < V) continue;
        const cnt = Math.ceil(i / 2) + Math.ceil((j - i) / 2) + 1;
        st.i = i; st.j = j; st.cnt = cnt; st.solved = [0, ...hop(0, i), ...hop(i, j)];
        const better = cnt < st.result; st.result = Math.min(st.result, cnt);
        rec.push(28, `${J(`${i + 1}번(${P[i]})`, '과/와')} ${j + 1}번(${P[j]})의 차이 ${Math.abs(P[i] - P[j])} ≥ ${V}. 1번 → ${i + 1}번 → ${j + 1}번을 2칸씩 건너뛰면 ${st.solved.map(x => x + 1).join(', ')}번, ${cnt}문제.${better ? ' 지금까지 최소.' : ''}`, st, vars());
      }
      rec.push(31, `가장 적게 푸는 문제 수는 ${st.result}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 62, X0 = 10;
      let o = '';
      for (let k = 0; k < N; k++) {
        const x = X0 + k * C, cls = k === s.i || k === s.j ? 'dep' : s.solved.includes(k) ? 'path' : s.i >= 0 ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${x + 4}" y="40" width="${C - 8}" height="48" rx="8"/><text x="${x + C / 2}" y="70" text-anchor="middle">${P[k]}</text></g><text class="cn" x="${x + C / 2}" y="104" text-anchor="middle">${k + 1}번</text>`;
      }
      for (let k = 1; k < s.solved.length; k++) {
        const a = X0 + s.solved[k - 1] * C + C / 2, b = X0 + s.solved[k] * C + C / 2;
        o += `<path class="flowl" d="M${a},36 C${a},12 ${b},12 ${b},34" marker-end="url(#parr)"/>`;
      }
      const defs = `<defs><marker id="parr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead hi"/></marker></defs>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * C} 112" role="img" aria-label="문제와 흥미도">${defs}${o}</svg>`;
    },
  };
}
