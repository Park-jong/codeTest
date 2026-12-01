// ───────── 12014 주식 ─────────
{
  const CASES = [[4, [5, 2, 8, 6, 3, 6, 9, 7]], [3, [3, 2, 1]]];

  SIMS['Main_12014_주식'] = {
    summary: `N일 동안의 주가가 주어질 때, 매번 직전에 산 가격보다 비쌀 때만 사면서 정확히 K번 주식을 살 수 있는지(1/0) 판단합니다(테스트 케이스 여러 개).`,
    idea: `결국 가장 긴 증가하는 부분 수열(LIS)의 길이가 K 이상인지 묻는 문제입니다. buy[i] = 길이 i+1인 증가 수열의 마지막 값 중 가장 작은 값으로 두고, 새 주가가 들어올 때마다 이분 탐색으로 그 값 이상인 첫 자리를 찾아 바꾸거나(더 작은 끝값) 맨 뒤에 붙입니다. O(N log N)입니다.`,
    input: `${CASES.length}\n${CASES.map(([k, a]) => `${a.length} ${k}\n${a.join(' ')}`).join('\n')}`,
    output: 'Case #1\n1\nCase #2\n0',
    inputNote: `첫 번째 경우는 2, 3, 6, 9처럼 4번 살 수 있습니다. 두 번째 경우는 주가가 계속 내려가 한 번밖에 못 사므로 3번은 불가능합니다.`,
    ranges: [[21, 56]],
    legend: [['cur', '오늘 주가'], ['path', '이번에 바뀐 buy 칸'], ['vis', 'buy 배열']],
    gen() {
      const [K, A] = CASES[0];
      const buy = [], st = { A, i: -1, buy: [], at: -1 };
      const rec = recorder();
      const vars = () => [['size', buy.length], ['K', K]];
      A.forEach((v, i) => {
        let lo = 0, hi = buy.length - 1, idx = buy.length;
        while (lo <= hi) { const m = (lo + hi) >> 1; if (buy[m] >= v) { idx = m; hi = m - 1; } else lo = m + 1; }
        const old = buy[idx];
        if (idx >= buy.length) buy.push(v); else buy[idx] = v;
        Object.assign(st, { i, buy: buy.slice(), at: idx });
        rec.push(idx >= buy.length - 1 && old === undefined ? 35 : 37, old === undefined ? `${i + 1}일 주가 ${v}: buy의 모든 값보다 커서 맨 뒤에 붙입니다. 길이 ${buy.length}.` : `${i + 1}일 주가 ${v}: ${v} 이상인 첫 칸 buy[${idx}] = ${J(old, '을/를')} ${J(v, '으로/로')} 바꿉니다. 같은 길이를 더 작은 값으로 끝낼 수 있게 됐습니다.`, st, vars());
      });
      st.i = -1; st.at = -1;
      rec.push(40, `첫 번째 경우: 최장 길이 ${buy.length} ≥ K = ${K}라서 1. 두 번째 경우(${CASES[1][1].join(' ')}, K = ${CASES[1][0]})는 최장 길이 1이라 0입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 54, X0 = 70;
      let o = '<text class="cap" x="4" y="44" style="font-size:13px">주가</text><text class="cap" x="4" y="124" style="font-size:13px">buy</text>';
      s.A.forEach((v, k) => { o += `<g class="ac ${k === s.i ? 'cur' : k < s.i || s.i < 0 && s.buy.length ? '' : 'blank'}"><rect x="${X0 + k * S + 3}" y="18" width="${S - 6}" height="40" rx="6"/><text x="${X0 + k * S + S / 2}" y="44" text-anchor="middle">${v}</text></g><text class="cn" x="${X0 + k * S + S / 2}" y="72" text-anchor="middle">${k + 1}일</text>`; });
      s.buy.forEach((v, k) => { o += `<g class="ac ${k === s.at ? 'path' : 'vis'}"><rect x="${X0 + k * S + 3}" y="98" width="${S - 6}" height="40" rx="6"/><text x="${X0 + k * S + S / 2}" y="124" text-anchor="middle">${v}</text></g><text class="cn" x="${X0 + k * S + S / 2}" y="152" text-anchor="middle">${k}</text>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + s.A.length * S + 8} 160" role="img" aria-label="주가와 buy 배열">${o}</svg>`;
    },
  };
}
