// ───────── 1954 화학실험 ─────────
{
  const T = [[2, 3], [3, 1], [1, 4]], M = 18;

  SIMS['Main_1954_화학실험'] = {
    summary: `시약 i에 용액 x mg을 넣으면 a_i·x + b_i만큼 가스가 나옵니다. 용액 M mg을 모든 시약에 자연수만큼 나눠 넣어 모든 시약에서 같은 양의 가스가 나오게 할 수 있으면 그 양을, 없으면 0을 출력합니다.`,
    idea: `첫 번째 시약에 넣을 양 i를 1부터 늘려 가면 가스 양이 정해지고, 나머지 시약은 그 가스를 내기 위한 양이 (가스 - b) / a로 정해집니다. 나누어떨어지지 않으면 그 i는 건너뛰고, 넣은 양의 합이 M이면 답, M을 넘으면 더 볼 필요가 없습니다.`,
    input: `${T.length}\n${T.map(t => t.join(' ')).join('\n')}\n${M}`,
    output: '13',
    inputNote: `시약 3개 (2x+3, 3x+1, x+4)와 용액 18mg. 첫 시약에 5mg을 넣으면 세 시약 모두 가스 13이 나오고 넣은 양의 합이 5 + 4 + 9 = 18입니다.`,
    ranges: [[16, 47]],
    legend: [['cur', '지금 보는 i'], ['trybad2', '나누어떨어지지 않음'], ['path', '합이 M과 같음']],
    gen() {
      const rows = [], st = { rows };
      const rec = recorder();
      const vars = () => [['M', M], ['찾은 가스', st.ans ?? '-']];
      for (let i = 1; i <= M; i++) {
        const gas = T[0][0] * i + T[0][1], xs = [i];
        let sum = i, ok = true, failAt = -1;
        for (let j = 1; j < T.length; j++) {
          const [a, b] = T[j];
          if ((gas - b) % a !== 0) { ok = false; failAt = j; break; }
          xs.push((gas - b) / a); sum += (gas - b) / a;
        }
        rows.push({ i, gas, xs, sum: ok ? sum : null, failAt, hit: ok && sum === M });
        if (!ok) { rec.push(28, `i = ${i}: 가스 ${T[0][0]}·${i} + ${T[0][1]} = ${gas}. ${failAt + 1}번 시약은 (${gas} - ${T[failAt][1]}) / ${T[failAt][0]}이 나누어떨어지지 않아 건너뜁니다.`, st, vars()); continue; }
        if (sum === M) { st.ans = gas; rec.push(31, `i = ${i}: 가스 ${gas}, 넣는 양 ${xs.join(' + ')} = ${sum}이 M과 같아 ${J(gas, '을/를')} 출력합니다.`, st, vars()); break; }
        if (sum > M) { rec.push(32, `i = ${i}: 넣는 양의 합 ${sum}이 M을 넘어서 멈춥니다.`, st, vars()); break; }
        rec.push(29, `i = ${i}: 가스 ${gas}, 넣는 양 ${xs.join(' + ')} = ${sum} < ${M}이라 더 늘립니다.`, st, vars());
      }
      rec.push(17, `출력 ${st.ans ?? 0}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, CW = [60, 70, 80, 80, 80, 80], X = [4]; CW.forEach((w, k) => X.push(X[k] + w));
      const head = ['i', '가스', ...T.map((t, k) => `${k + 1}번 (${t[0]}x+${t[1]})`), '합'];
      let o = head.map((h, k) => `<text class="cn" x="${X[k] + CW[k] / 2}" y="18" text-anchor="middle">${h}</text>`).join('');
      s.rows.forEach((r, q) => {
        const y = 28 + q * 40, last = q === s.rows.length - 1;
        const cells = [r.i, r.gas, ...T.map((_, j) => j < r.xs.length ? r.xs[j] : j === r.failAt ? '✗' : ''), r.sum ?? ''];
        cells.forEach((v, k) => {
          const cls = r.hit ? 'path' : (r.failAt >= 0 && k - 2 === r.failAt) ? 'trybad2' : last && k < 2 ? 'cur' : r.sum == null && k >= 2 ? 'blank' : '';
          o += `<g class="ac ${cls}"><rect x="${X[k] + 2}" y="${y}" width="${CW[k] - 4}" height="34" rx="6"/><text x="${X[k] + CW[k] / 2}" y="${y + 22}" text-anchor="middle" style="font-size:14px">${v}</text></g>`;
        });
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X[X.length - 1] + 4} ${32 + Math.max(1, s.rows.length) * 40}" role="img" aria-label="i에 따른 넣는 양 표">${o}</svg>`;
    },
  };
}
