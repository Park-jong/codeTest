// ───────── 2786 상근이의 레스토랑 ─────────
{
  const FOODS = [[2, 1], [3, 10], [4, 9], [8, 2], [6, 5]], N = FOODS.length;

  SIMS['Main_2786_상근이의레스토랑'] = {
    summary: `음식 N종류마다 첫 번째로 시킬 때의 가격 A와 그 뒤에 시킬 때의 가격 B가 있습니다. 서로 다른 음식을 1개, 2개, …, N개 시킬 때의 최소 가격을 각각 구합니다.`,
    idea: `k개를 시킬 때는 "A로 낼 음식 하나 + B로 낼 음식 k-1개"입니다. 음식을 A 오름차순, B 오름차순으로 따로 정렬해 두고, 한 개 늘릴 때마다 두 가지 중 싼 쪽을 고릅니다. ① 지금 첫 음식을 B 가격으로 돌리고, 아직 안 고른 음식 중 A가 가장 싼 것을 새 첫 음식으로 삼기. ② 아직 안 고른 음식 중 B가 가장 싼 것을 추가하기. 두 포인터가 이미 고른 음식을 건너뛰게 visited로 표시합니다.`,
    input: `${N}\n${FOODS.map(f => f.join(' ')).join('\n')}`,
    output: '2\n4\n6\n11\n20',
    inputNote: `음식 5개입니다. 1번은 A도 B도 싸서, 2개째부터는 1번을 B 가격으로 돌리고 A가 싼 2번을 첫 음식으로 바꾸는 편이 유리합니다(같은 값이면 바꾸는 쪽을 고름).`,
    ranges: [[28, 82]],
    legend: [['cur', '첫 번째로 시킨 음식 (A 가격)'], ['path', '그 뒤에 시킨 음식 (B 가격)'], ['fresh', '이번에 새로 고른 음식']],
    gen() {
      const foods = FOODS.map(([a, b], i) => ({ index: i, first: a, other: b }));
      const firstFood = foods.slice().sort((a, b) => a.first === b.first ? b.other - a.other : a.first - b.first);
      const otherFood = foods.slice().sort((a, b) => a.other === b.other ? b.first - a.first : a.other - b.other);
      const rec = recorder();
      let sum = firstFood[0].first;
      const out = [sum];
      const chosen = new Set([firstFood[0].index]);
      let curFirst = firstFood[0].index;
      const st = {};
      const snap = (fresh) => Object.assign(st, { chosen: [...chosen], first: curFirst, fresh, out: out.slice() });
      const vars = () => [['개수', out.length], ['sum', sum]];
      snap(firstFood[0].index);
      rec.push(42, `A가 가장 싼 ${firstFood[0].index + 1}번 음식(A ${firstFood[0].first})만 시키면 1개일 때 최소 ${sum}입니다. A순 정렬: ${firstFood.map(f => f.index + 1).join(', ')}번 / B순 정렬: ${otherFood.map(f => f.index + 1).join(', ')}번.`, st, vars());
      const visited = Array(N).fill(false);
      let fi = 0, oi = 0, nf = 1;
      for (let i = 0; i < N - 1; i++) {
        const first = firstFood[fi], other = otherFood[oi];
        while (nf < N && visited[firstFood[nf].index]) nf++;
        let c1, c2, add, sw, line, skipNote = '';
        const k1 = nf < N ? firstFood[nf].index : -1;
        let k2 = -1;
        if (first.index === other.index) {
          c1 = nf < N ? sum - first.first + first.other + firstFood[nf].first : Infinity;
          c2 = oi + 1 < N ? sum + otherFood[oi + 1].other : Infinity;
          if (oi + 1 < N) k2 = otherFood[oi + 1].index;
          skipNote = `B순으로 다음인 ${other.index + 1}번은 지금 첫 음식이라 건너뜁니다. `;
          if (c1 <= c2) { sum = c1; fi = nf; nf++; visited[firstFood[fi].index] = true; sw = true; add = firstFood[fi].index; line = 57; }
          else { sum = c2; oi++; visited[otherFood[oi].index] = true; sw = false; add = otherFood[oi].index; line = 62; }
          oi++;
        } else {
          c1 = nf < N ? sum - first.first + first.other + firstFood[nf].first : Infinity;
          c2 = oi < N ? sum + other.other : Infinity;
          if (oi < N) k2 = other.index;
          if (c1 <= c2) { sum = c1; fi = nf; nf++; visited[firstFood[fi].index] = true; sw = true; add = firstFood[fi].index; line = 71; }
          else { sum = c2; visited[otherFood[oi].index] = true; add = otherFood[oi].index; oi++; sw = false; line = 76; }
        }
        const old = curFirst;
        chosen.add(add);
        if (sw) curFirst = add;
        out.push(sum);
        snap(add);
        const f = x => x === Infinity ? '불가' : x;
        rec.push(line, `${i + 2}개: ${skipNote}① 첫 음식을 ${old + 1}번에서 ${k1 < 0 ? '다른 음식' : `A가 가장 싼 남은 ${k1 + 1}번`}으로 바꾸면 ${f(c1)}, ② ${k2 < 0 ? 'B로 더할 음식' : `B가 가장 싼 남은 ${k2 + 1}번`}을 더하면 ${f(c2)}입니다. ${sw ? `${c1 === c2 ? '같으면 ①을 고르므로' : '①이 싸므로'} ${old + 1}번은 B 가격으로 돌리고 ${add + 1}번을 첫 음식으로 시킵니다` : `②가 싸므로 ${add + 1}번 음식을 B 가격(${FOODS[add][1]})으로 더합니다`}. 최소 ${J(sum, '이/가')} 됩니다.`, st, vars());
      }
      snap(-1);
      rec.push(82, `1개부터 ${N}개까지의 최소 가격은 ${out.join(', ')}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X0 = 8, CW = 72, RH = 40, Y0 = 30;
      let o = '';
      ['음식', 'A (첫 번째)', 'B (그 뒤)'].forEach((h, c) => { o += `<text class="cap" x="${X0 + c * (CW + 40) + (CW + 30) / 2}" y="18" text-anchor="middle" style="font-size:13px">${h}</text>`; });
      FOODS.forEach(([a, b], i) => {
        const y = Y0 + i * RH, isF = s.first === i, ch = s.chosen.includes(i), fr = s.fresh === i;
        const cells = [[`${i + 1}번`, fr ? 'fresh' : ''], [a, isF ? 'cur' : ''], [b, ch && !isF ? 'path' : '']];
        cells.forEach(([t, cls], c) => {
          const x = X0 + c * (CW + 40);
          o += `<g class="ac ${cls}"><rect x="${x}" y="${y}" width="${CW + 30}" height="${RH - 6}" rx="6"/><text x="${x + (CW + 30) / 2}" y="${y + RH / 2 + 2}" text-anchor="middle">${t}</text></g>`;
        });
      });
      const ox = X0 + 3 * (CW + 40) + 10;
      o += `<text class="cap" x="${ox}" y="18" style="font-size:13px">k개 최소</text>`;
      s.out.forEach((v, k) => { o += `<text x="${ox}" y="${Y0 + k * RH + RH / 2 + 2}" style="font-size:14px">${k + 1}개: <tspan style="font-weight:700">${v}</tspan></text>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${ox + 100} ${Y0 + N * RH + 4}" role="img" aria-label="음식 가격표">${o}</svg>`;
    },
  };
}
