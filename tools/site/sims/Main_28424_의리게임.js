// ───────── 28424 의리 게임 ─────────
{
  const M = [3, 2, 4, 1, 3], N = M.length;
  const QS = [[1, 2, 4], [2, 3], [1, 1, 6], [2, 3], [2, 5], [1, 4, 2], [2, 5]];

  SIMS['Main_28424_의리게임'] = {
    summary: `학생 N명이 번호순으로 술을 넘겨 마십니다. 각자 최대 주량까지 마시고, 주량을 다 채우면 다음 학생에게 바로 넘깁니다. "i번부터 x리터로 게임 진행"과 "i번이 지금까지 마신 양 출력" 질의를 순서대로 처리합니다.`,
    idea: `주량을 다 채운 학생은 다시 마실 일이 없으니 건너뛰어야 빠릅니다. 유니온 파인드로 다 마신 학생을 다음 학생과 합쳐 두면, findSet(i)가 i번부터 처음으로 아직 마실 수 있는 학생을 바로 알려 줍니다.`,
    input: `${N} ${QS.length}\n${M.join('\n')}\n${QS.map(q => q.join(' ')).join('\n')}`,
    output: '2\n4\n0\n2',
    inputNote: `주량이 3, 2, 4, 1, 3인 학생 5명. 세 번째 질의에서 2번 학생은 이미 다 마셔서 건너뛰고 3번으로 바로 넘어갑니다.`,
    ranges: [[24, 36], [48, 79]],
    legend: [['path', '이번에 마신 학생'], ['vis', '마신 양'], ['wall', '주량을 다 채움 (다음 학생과 합쳐짐)']],
    gen() {
      const drink = Array(N).fill(0), set = Array.from({ length: N }, (_, i) => i);
      const find = i => set[i] === i ? i : (set[i] = find(set[i]));
      const st = { drink: drink.slice(), set: set.slice(), hit: [], out: [] };
      const rec = recorder();
      const vars = () => [['출력', st.out.join(', ') || '-']];
      QS.forEach(q => {
        if (q[0] === 1) {
          let j = q[1] - 1, x = q[2]; const hit = [], skip = [];
          while (j < N) {
            const r = find(j); if (r !== j) skip.push(`${j + 1}→${r + 1}`); j = r;
            const can = M[j] - drink[j];
            if (x < can) { drink[j] += x; if (x) hit.push(`${j + 1}번 ${x}`); break; }
            drink[j] = M[j]; x -= can; if (can) hit.push(`${j + 1}번 ${can}(만취)`); if (j + 1 < N && find(j) !== find(j + 1)) set[find(j)] = find(j + 1);
            j++;
          }
          Object.assign(st, { drink: drink.slice(), set: set.slice(), hit: hit.map(h => Number(h.split('번')[0]) - 1) });
          rec.push(66, `1 ${q[1]} ${q[2]}: ${skip.length ? `다 마신 학생은 건너뛰고(${skip.join(', ')}) ` : ''}${hit.join(', ')}만큼 마십니다.${x > 0 && j >= N ? ` 남은 ${x}리터는 버립니다.` : ''}`, st, vars());
        } else {
          st.hit = []; st.out.push(drink[q[1] - 1]);
          rec.push(79, `2 ${q[1]}: ${q[1]}번 학생은 지금까지 ${drink[q[1] - 1]}리터를 마셨습니다.`, st, vars());
        }
      });
      rec.push(36, `출력 ${J(st.out.join(', '), '이/가')} 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 80, X0 = 30, BASE = 150, K = 24;
      let o = '';
      M.forEach((cap, i) => {
        const x = X0 + i * W, full = s.drink[i] === cap;
        o += `<rect x="${x + 14}" y="${BASE - cap * K}" width="${W - 28}" height="${cap * K}" rx="6" style="fill:none;stroke:var(--line);stroke-width:2"/>`;
        if (s.drink[i]) o += `<g class="ac ${full ? 'wall' : s.hit.includes(i) ? 'path' : 'vis'}"><rect x="${x + 16}" y="${BASE - s.drink[i] * K}" width="${W - 32}" height="${s.drink[i] * K}" rx="5"/></g>`;
        if (s.hit.includes(i) && full) o += `<rect x="${x + 12}" y="${BASE - cap * K - 2}" width="${W - 24}" height="${cap * K + 4}" rx="7" style="fill:none;stroke:var(--hi);stroke-width:3"/>`;
        o += `<text class="cn" x="${x + W / 2}" y="${BASE + 18}" text-anchor="middle">${i + 1}번 ${s.drink[i]}/${cap}</text>`;
        let r = i; while (s.set[r] !== r) r = s.set[r];
        if (r !== i) o += `<text class="cn" x="${x + W / 2}" y="${BASE + 36}" text-anchor="middle">→ ${r + 1}번</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * W} ${BASE + 44}" role="img" aria-label="학생별 마신 양">${o}</svg>`;
    },
  };
}
