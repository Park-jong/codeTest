// ───────── 21315 카드 섞기 ─────────
{
  const N = 10;
  const shuffle = (k, cards) => {
    const res = Array(N).fill(0);
    let s = 2 ** k, num = 0;
    for (let i = 0; i < N - s; i++) res[s + i] = cards[num++];
    let index = s;
    while (s > 0) { s >>= 1; index -= s; for (let i = 0; i < s; i++) res[index + i] = cards[num++]; }
    res[0] = cards[num];
    return res;
  };
  const BASE = Array.from({ length: N }, (_, i) => i + 1);
  const CARDS = shuffle(2, shuffle(3, BASE));

  SIMS['Main_21315_카드섞기'] = {
    summary: `1~N이 위에서부터 쌓인 카드 더미에 (2, K)-섞기를 두 번 한 결과가 주어집니다. (2, K)-섞기는 밑에서 2ᴷ장을 맨 위로 올린 뒤, 방금 올린 카드 중 밑에서 2ᴷ⁻¹장, 2ᴷ⁻²장, …, 1장을 차례로 다시 맨 위로 올리는 것입니다. 두 번의 K를 구합니다.`,
    idea: `2ᴷ이 N보다 작아야 하므로 K는 log₂N 정도까지만 가능합니다. 첫 번째 K와 두 번째 K를 모두 해 봐도 (log N)²가지뿐이라, 처음 더미에 실제로 두 번 섞어 보고 주어진 결과와 같은 조합을 찾습니다. shuffle은 결과 배열의 어느 자리에 원래 카드가 차례로 들어가는지를 계산해 한 번에 만듭니다.`,
    input: `${N}\n${CARDS.join(' ')}`,
    output: '3 2',
    inputNote: `카드 10장이라 2ᴷ < 10인 K, 즉 1~3을 해 봅니다. 첫 K가 1, 2일 때는 두 번째 K를 무엇으로 해도 맞지 않고, 첫 K가 3일 때 두 번째 K = 2에서 같아집니다.`,
    ranges: [[15, 16], [22, 72]],
    legend: [['path', '주어진 결과와 같은 카드'], ['trybad2', '처음으로 다른 카드']],
    gen() {
      const rec = recorder();
      let maxK = 1;
      while (2 ** (maxK + 1) < N) maxK++;
      const st = { one: null, two: null, i: 0, j: 0, bad: -1, ok: false };
      const vars = () => [['첫 K', st.i || '-'], ['둘째 K', st.j || '-']];
      rec.push(27, `2^(K+1) < ${N}인 동안 K를 늘리면 maxK = ${maxK}입니다. 2^${maxK} = ${2 ** maxK}장까지는 밑에서 올릴 수 있습니다.`, st, vars());
      outer: for (let i = 1; i <= maxK; i++) {
        const one = shuffle(i, BASE);
        Object.assign(st, { one, two: null, i, j: 0, bad: -1 });
        const steps = []; for (let s = 2 ** i; s >= 1; s >>= 1) steps.push(s);
        rec.push(36, `처음 더미를 (2, ${i})-섞기 합니다. 밑에서 ${steps.join('장, ')}장을 차례로 맨 위로 올리면 ${one.join(' ')} 순서가 됩니다.`, st, vars());
        for (let j = 1; j <= maxK; j++) {
          const two = shuffle(j, one);
          const bad = two.findIndex((v, p) => v !== CARDS[p]);
          Object.assign(st, { two, j, bad, ok: bad < 0 });
          if (bad >= 0) rec.push(69, `이어서 (2, ${j})-섞기를 하면 ${two.join(' ')}입니다. 위에서 ${bad + 1}번째 카드 ${two[bad]}부터 주어진 결과(${CARDS[bad]})와 다릅니다.`, st, vars());
          else { rec.push(40, `이어서 (2, ${j})-섞기를 하면 ${two.join(' ')} 순서로 주어진 결과와 모두 같습니다. 답은 "${i} ${j}"입니다.`, st, vars()); break outer; }
        }
      }
      rec.push(16, `두 K는 ${st.i}, ${st.j}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 42, X0 = 128, rows = [['주어진 결과', CARDS], [`(2, ${s.i || 'K'}) 한 번`, s.one], [`이어서 (2, ${s.j || 'K'})`, s.two]];
      let o = '';
      for (let p = 0; p < N; p++) o += `<text class="cn" x="${X0 + p * S + S / 2}" y="14" text-anchor="middle">${p + 1}</text>`;
      rows.forEach(([label, arr], r) => {
        const y = 22 + r * (S + 12);
        o += `<text class="cap" x="4" y="${y + S / 2 + 2}" style="font-size:13px">${label}</text>`;
        for (let p = 0; p < N; p++) {
          let cls = '';
          if (r === 2 && arr) cls = s.ok ? 'path' : p < s.bad ? 'path' : p === s.bad ? 'trybad2' : '';
          if (r === 0 && s.bad >= 0 && p === s.bad) cls = 'trybad2';
          if (r === 0 && s.ok) cls = 'path';
          o += `<g class="ac ${cls}"><rect x="${X0 + p * S + 2}" y="${y}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X0 + p * S + S / 2}" y="${y + S / 2 + 3}" text-anchor="middle">${arr ? arr[p] : ''}</text></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * S + 8} ${22 + 3 * (S + 12)}" role="img" aria-label="카드 더미 비교">${o}</svg>`;
    },
  };
}
