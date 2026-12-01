// ───────── 1450 냅색문제 ─────────
{
  const C = 9, ITEMS = [3, 5, 2, 7, 4, 1], N = ITEMS.length;

  SIMS['Main_1450_냅색문제'] = {
    summary: `물건 N개(N ≤ 30)의 무게와 가방 용량 C가 주어집니다. 무게 합이 C 이하가 되도록 물건을 넣는 방법의 수(아무것도 안 넣는 경우 포함)를 구합니다.`,
    idea: `2^30가지를 모두 보기는 어려우니 물건을 반으로 나눕니다(밋 인 더 미들). 각 절반에서 가능한 부분집합 합을 모두 만들어 정렬하면 2^15개씩입니다. 앞쪽 합 a마다 뒤쪽 합 중 C - a 이하인 개수를 이분 탐색으로 세어 더하면 됩니다. 앞쪽 합이 C를 넘으면 그 뒤는 볼 필요가 없습니다.`,
    input: `${N} ${C}\n${ITEMS.join(' ')}`,
    output: '25',
    inputNote: `물건 6개, 용량 9입니다. 앞 3개(3, 5, 2)와 뒤 3개(7, 4, 1)로 나눠 각각 부분집합 합 8개씩을 만듭니다.`,
    ranges: [[19, 72]],
    legend: [['cur', '앞쪽에서 고른 합 a'], ['path', '뒤쪽에서 C - a 이하인 합 (함께 넣을 수 있음)'], ['dead', '앞쪽 합이 C를 넘어 보지 않는 부분']],
    gen() {
      const n1 = Math.ceil(N / 2);
      const half = arr => { const r = [0]; for (const it of arr) { const e = r.length; for (let j = 0; j < e; j++) r.push(r[j] + it); } return r.sort((a, b) => a - b); };
      const A1 = half(ITEMS.slice(0, n1)), A2 = half(ITEMS.slice(n1));
      const rec = recorder();
      let result = 0;
      const st = { A1, A2, i: -1, cnt: 0, stop: -1 };
      const vars = () => [['result', result]];
      rec.push(23, `앞쪽(${ITEMS.slice(0, n1).join(', ')})과 뒤쪽(${ITEMS.slice(n1).join(', ')})의 부분집합 합을 모두 만들어 정렬했습니다.`, st, vars());
      for (let i = 0; i < A1.length; i++) {
        if (A1[i] > C) { Object.assign(st, { i: -1, stop: i }); rec.push(29, `앞쪽 합 ${A1[i]}부터는 이미 ${C}를 넘어 더 볼 필요가 없습니다.`, st, vars()); break; }
        const lim = C - A1[i];
        let l = 0, r = A2.length - 1, res = -1;
        while (l <= r) { const m = (l + r) >> 1; if (A2[m] <= lim) { res = m; l = m + 1; } else r = m - 1; }
        result += res + 1;
        Object.assign(st, { i, cnt: res + 1 });
        rec.push(30, `앞쪽 합 ${A1[i]}: 뒤쪽 합 중 ${C} - ${A1[i]} = ${lim} 이하인 것이 ${res + 1}개라 ${res + 1}가지를 더합니다(합계 ${result}).`, st, vars());
      }
      Object.assign(st, { i: -1, cnt: 0 });
      rec.push(32, `넣는 방법은 모두 ${result}가지이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 46, X0 = 60;
      let o = '';
      [['앞쪽', s.A1], ['뒤쪽', s.A2]].forEach(([nm, arr], r) => {
        const y = 14 + r * (S + 20);
        o += `<text class="cap" x="6" y="${y + S / 2}" style="font-size:13px">${nm}</text>`;
        arr.forEach((v, k) => {
          const cls = r === 0 ? (k === s.i ? 'cur' : s.stop >= 0 && k >= s.stop ? 'dead' : '') : (s.i >= 0 && k < s.cnt ? 'path' : '');
          o += `<g class="ac ${cls}"><rect x="${X0 + k * S + 2}" y="${y}" width="${S - 4}" height="${S - 8}" rx="6"/><text x="${X0 + k * S + S / 2}" y="${y + S / 2}" text-anchor="middle">${v}</text></g>`;
        });
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + 8 * S + 10} ${14 + 2 * (S + 20)}" role="img" aria-label="두 절반의 부분집합 합">${o}</svg>`;
    },
  };
}
