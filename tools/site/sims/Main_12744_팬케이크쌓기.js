// ───────── 12744 팬케이크 쌓기 ─────────
{
  const START = [[2, '+'], [1, '-'], [3, '-']], N = START.length;

  SIMS['Main_12744_팬케이크쌓기'] = {
    summary: `크기가 다른 팬케이크 N개가 쌓여 있고 각각 탄 면이 위(-) 또는 아래(+)를 향합니다. 위에서부터 몇 장을 한꺼번에 뒤집으면 그 부분의 순서가 거꾸로 되고 각 팬케이크의 면도 뒤집힙니다. 위에서부터 작은 순서로, 모두 +가 되게 만드는 최소 뒤집기 횟수를 구합니다.`,
    idea: `쌓인 상태(순서 + 면)를 문자열 하나로 보고 BFS를 돌립니다. 한 상태에서 위의 1장, 2장, …, N장을 뒤집는 N가지가 다음 상태이고, 이미 본 상태는 HashSet으로 거릅니다. N이 작아 상태 수가 N! × 2^N 이하라 충분하고, 목표 상태를 처음 꺼낼 때의 횟수가 답입니다.`,
    input: `${N}\n${START.map(p => p.join(' ')).join('\n')}`,
    output: '5',
    inputNote: `팬케이크 3장(위에서부터 2+, 1-, 3-)입니다. 크기 순서와 면을 모두 맞춰야 해서 여러 번 뒤집어야 합니다.`,
    ranges: [[20, 64]],
    legend: [['path', '+ (좋은 면이 위)'], ['dead', '- (탄 면이 위)']],
    gen() {
      const key = s => s.map(([n, d]) => n + d).join('');
      const goal = key(Array.from({ length: N }, (_, i) => [i + 1, '+']));
      const flip = (s, t) => { const r = s.map(p => p.slice()); for (let i = 0; i <= t; i++) r[i] = [s[t - i][0], s[t - i][1] === '+' ? '-' : '+']; return r; };
      const seen = new Map([[key(START), null]]);
      let q = [START], step = 0, found = null;
      const rec = recorder();
      const st = { stacks: [START], flips: [], mode: 'level' };
      const vars = () => [['뒤집기 횟수', st.step ?? 0], ['본 상태 수', seen.size]];
      rec.push(25, `처음 상태를 큐에 넣고 BFS를 시작합니다.`, st, vars());
      while (q.length && !found) {
        if (q.some(s => key(s) === goal)) { found = q.find(s => key(s) === goal); break; }
        step++;
        const next = [];
        for (const s of q) for (let t = 0; t < N; t++) { const ns = flip(s, t), k = key(ns); if (!seen.has(k)) { seen.set(k, [key(s), t]); next.push(ns); } }
        q = next;
        Object.assign(st, { step });
        rec.push(33, `뒤집기 ${step}번으로 처음 만나는 상태가 ${next.length}개입니다.`, st, vars());
      }
      const path = [];
      for (let k = key(found); k; k = seen.get(k) ? seen.get(k)[0] : null) path.unshift(k);
      const flips = path.slice(1).map(k => seen.get(k)[1]);
      const toStack = k => k.match(/\d[+-]/g).map(t => [+t[0], t[1]]);
      Object.assign(st, { stacks: path.map(toStack), flips, mode: 'path', step });
      rec.push(28, `목표 상태(1+ 2+ 3+)를 뒤집기 ${step}번에 만났습니다. 거꾸로 따라가면 위와 같은 순서(파란 테두리 = 그 단계에서 뒤집은 팬케이크)이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 18, H = 18, CW = 110;
      let o = '';
      s.stacks.forEach((stk, k) => {
        const x0 = 8 + k * CW;
        stk.forEach(([n, d], i) => {
          const w = 20 + n * U, y = 20 + i * (H + 4);
          const flipped = s.mode === 'path' && k > 0 && i <= s.flips[k - 1];
          o += `<g class="ac ${d === '+' ? 'path' : 'dead'}"><rect x="${x0 + (CW - 10 - w) / 2}" y="${y}" width="${w}" height="${H}" rx="8" ${flipped ? 'style="stroke:var(--accent);stroke-width:3"' : ''}/><text x="${x0 + (CW - 10) / 2}" y="${y + 13}" text-anchor="middle" style="font-size:12px">${n}${d}</text></g>`;
        });
        if (s.mode === 'path') o += `<text class="cn" x="${x0 + (CW - 10) / 2}" y="${20 + N * (H + 4) + 14}" text-anchor="middle">${k === 0 ? '처음' : `위 ${s.flips[k - 1] + 1}장 뒤집기`}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${16 + Math.max(1, s.stacks.length) * CW} ${20 + N * (H + 4) + 24}" role="img" aria-label="팬케이크 더미">${o}</svg>`;
    },
  };
}
