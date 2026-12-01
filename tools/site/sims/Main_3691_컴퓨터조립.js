// ───────── 3691 컴퓨터 조립 ─────────
{
  const BUDGET = 60;
  const PARTS = [['cpu', 'A', 10, 3], ['cpu', 'B', 25, 6], ['cpu', 'C', 40, 9], ['ram', 'r1', 5, 2], ['ram', 'r2', 15, 5], ['ram', 'r3', 30, 8], ['disk', 'd1', 8, 4], ['disk', 'd2', 20, 7]];
  const TYPES = ['cpu', 'ram', 'disk'];

  SIMS['Main_3691_컴퓨터조립'] = {
    summary: `부품마다 종류, 가격, 성능이 있고 종류별로 하나씩 사서 컴퓨터를 조립합니다. 컴퓨터 성능은 가장 나쁜 부품의 성능일 때, 예산 안에서 만들 수 있는 최고 성능을 구합니다(테스트 케이스 여러 개).`,
    idea: `"성능 q 이상인 컴퓨터를 예산 안에 만들 수 있는가"는 q가 커질수록 어려워지므로 q를 이분 탐색합니다. q가 정해지면 종류마다 성능 q 이상인 부품 중 가장 싼 것을 고르면 되고, 그 합이 예산 이하인지만 보면 됩니다.`,
    input: `1\n${PARTS.length} ${BUDGET}\n${PARTS.map(p => p.join(' ')).join('\n')}`,
    output: '5',
    inputNote: `cpu·ram·disk 세 종류, 예산 60. 성능 5는 25 + 15 + 20 = 60으로 딱 맞고, 성능 6부터는 예산을 넘습니다.`,
    ranges: [[45, 73]],
    legend: [['path', 'mid 이상 중 가장 싼 부품'], ['blank', '성능이 mid보다 낮은 부품'], ['cur', '탐색 범위']],
    gen() {
      const maxQ = Math.max(...PARTS.map(p => p[3]));
      const byType = TYPES.map(t => PARTS.filter(p => p[0] === t).sort((a, b) => a[2] - b[2]));
      let left = 0, right = maxQ, result = 0;
      const st = { left, right, mid: null, pick: [], sum: null };
      const rec = recorder();
      const vars = () => [['left / right', `${left} / ${right}`], ['result', result]];
      rec.push(48, `성능을 0 ~ ${maxQ} 사이에서 이분 탐색합니다.`, st, vars());
      while (left <= right) {
        const mid = (left + right) >> 1;
        const pick = byType.map(list => list.find(p => p[3] >= mid));
        const sum = pick.reduce((s, p) => s + p[2], 0);
        Object.assign(st, { left, right, mid, pick: pick.map(p => p[1]), sum });
        if (sum > BUDGET) { right = mid - 1; rec.push(57, `mid = ${mid}: 가장 싼 조합 ${pick.map(p => `${p[1]}(${p[2]})`).join(' + ')} = ${sum} > ${BUDGET}이라 성능을 낮춥니다.`, st, vars()); }
        else { result = mid; left = mid + 1; rec.push(59, `mid = ${mid}: ${pick.map(p => `${p[1]}(${p[2]})`).join(' + ')} = ${sum} ≤ ${BUDGET}이라 가능합니다. result = ${mid}, 더 높여 봅니다.`, st, vars()); }
      }
      Object.assign(st, { left, right, mid: null });
      rec.push(63, `left > right가 되어 끝납니다. 최고 성능 ${J(result, "이/가")} 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 96, X0 = 60;
      let o = '';
      TYPES.forEach((t, r) => {
        const y = 10 + r * 50;
        o += `<text class="cap" x="4" y="${y + 26}" style="font-size:13px">${t}</text>`;
        PARTS.filter(p => p[0] === t).sort((a, b) => a[2] - b[2]).forEach((p, k) => {
          const cls = s.pick.includes(p[1]) && s.mid != null ? 'path' : s.mid != null && p[3] < s.mid ? 'blank' : '';
          o += `<g class="ac ${cls}"><rect x="${X0 + k * W}" y="${y}" width="${W - 8}" height="40" rx="7"/><text x="${X0 + k * W + (W - 8) / 2}" y="${y + 17}" text-anchor="middle" style="font-size:12px">${p[1]} · ${p[2]}원</text><text x="${X0 + k * W + (W - 8) / 2}" y="${y + 33}" text-anchor="middle" style="font-size:12px">성능 ${p[3]}</text></g>`;
        });
      });
      const y2 = 10 + TYPES.length * 50 + 10, S = 34, maxQ = 9;
      o += `<text class="cap" x="4" y="${y2 + 22}" style="font-size:13px">성능</text>`;
      for (let q = 0; q <= maxQ; q++) {
        const inR = q >= s.left && q <= s.right;
        o += `<g class="ac ${q === s.mid ? 'path' : inR ? 'cur' : ''}"><rect x="${X0 + q * S}" y="${y2}" width="${S - 4}" height="30" rx="5"/><text x="${X0 + q * S + (S - 4) / 2}" y="${y2 + 20}" text-anchor="middle" style="font-size:13px">${q}</text></g>`;
      }
      if (s.sum != null && s.mid != null) o += `<text class="cn" x="${X0}" y="${y2 + 50}">mid = ${s.mid} 일 때 합 ${s.sum} (예산 ${BUDGET})</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + 4 * W} ${y2 + 60}" role="img" aria-label="부품과 성능 이분 탐색">${o}</svg>`;
    },
  };
}
