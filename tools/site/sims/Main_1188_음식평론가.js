// ───────── 1188 음식 평론가 ─────────
{
  const N0 = 10, M = 6;
  const gcd = (a, b) => a % b === 0 ? b : gcd(b, a % b);

  SIMS['Main_1188_음식평론가'] = {
    summary: `똑같은 소시지 N개를 평론가 M명에게 똑같은 양으로 나눠 주려고 합니다. 소시지를 자르는 횟수의 최솟값을 구합니다.`,
    idea: `소시지가 평론가보다 많으면 먼저 한 사람당 통째로 몇 개씩 나눠 주면 되므로 N을 N % M으로 줄입니다. 남은 소시지를 한 줄로 이어 붙이고 M등분하면, 경계 M-1곳 중 소시지 이음매와 겹치는 곳은 자를 필요가 없습니다. 겹치는 곳은 gcd(N, M) - 1곳이므로 답은 M - gcd(N, M), 즉 (M/g - 1) × g입니다.`,
    input: `${N0} ${M}`,
    output: '4',
    inputNote: `소시지 10개, 평론가 6명입니다. 먼저 한 명당 1개씩 통째로 주고 남은 4개를 6명에게 나눕니다.`,
    ranges: [[10, 33]],
    legend: [['vis', '소시지'], ['cur', '잘라야 하는 곳'], ['path', '이음매와 겹쳐 자르지 않아도 되는 경계']],
    gen() {
      const n = N0 % M;
      const rec = recorder();
      const st = { n: N0, phase: 0 };
      const vars = () => [['n', st.n], ['m', M]];
      rec.push(12, `소시지 ${N0}개를 ${M}명에게 나눕니다. 한 명당 ${Math.floor(N0 / M)}개씩 통째로 주면 남는 소시지는 ${N0} % ${M} = ${n}개입니다.`, st, vars());
      if (n === 0) { rec.push(20, `남은 소시지가 없어 자를 필요가 없습니다.`, st, vars()); return rec.frames; }
      const g = gcd(M, n);
      Object.assign(st, { n, phase: 1, g });
      rec.push(21, `남은 ${n}개를 한 줄로 이어 ${M}등분합니다. 경계 ${M - 1}곳 중 소시지 이음매와 겹치는 곳은 gcd(${M}, ${n}) - 1 = ${g - 1}곳입니다.`, st, vars());
      Object.assign(st, { phase: 2 });
      rec.push(24, `자르는 횟수 = (${M} / ${g} - 1) × ${g} = ${(M / g - 1) * g}번입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 480, X0 = 10, Y = 40, H = 40;
      let o = '';
      if (s.phase === 0) {
        const u = W / N0;
        for (let i = 0; i < N0; i++) o += `<g class="ac ${i < N0 - (N0 % M) ? 'pathsoft' : 'vis'}"><rect x="${X0 + i * u + 2}" y="${Y}" width="${u - 4}" height="${H}" rx="10"/></g>`;
        o += `<text class="cn" x="${X0}" y="${Y + H + 22}">앞의 ${N0 - (N0 % M)}개는 한 명당 통째로 나눠 주고, 남은 ${N0 % M}개(진한 색)를 자릅니다.</text>`;
      } else {
        const u = W / s.n;
        for (let i = 0; i < s.n; i++) o += `<g class="ac vis"><rect x="${X0 + i * u + 1}" y="${Y}" width="${u - 2}" height="${H}" rx="10"/></g>`;
        for (let k = 1; k < M; k++) {
          const x = X0 + k * W / M, onJoint = (k * s.n) % M === 0;
          o += `<line x1="${x}" y1="${Y - 10}" x2="${x}" y2="${Y + H + 10}" style="stroke:var(--${onJoint ? 'hi' : 'accent'});stroke-width:3;${onJoint ? 'stroke-dasharray:4 3' : ''}"/>`;
        }
        for (let k = 0; k < M; k++) o += `<text class="cn" x="${X0 + (k + 0.5) * W / M}" y="${Y + H + 26}" text-anchor="middle">평론가${k + 1}</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${W + 20} ${Y + H + 36}" role="img" aria-label="소시지 나누기">${o}</svg>`;
    },
  };
}
