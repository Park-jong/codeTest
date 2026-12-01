// ───────── 14404 동전 시스템 ─────────
{
  const A = 6, B = 10, X = 4;

  SIMS['Main_14404_동전시스템'] = {
    summary: `동전 A, B로 만들 수 있는 모든 가격(A·p + B·q)을 다른 두 동전 X, Y로도 모두 만들려고 합니다. X가 주어질 때 가능한 Y(≠ X)의 개수를 구합니다. 무한히 많으면 -1입니다.`,
    idea: `X, Y로 A와 B를 각각 만들 수 있으면 A·p + B·q도 모두 만들 수 있고, 그 반대도 필요합니다. X만으로 A와 B를 둘 다 만들 수 있다면 Y는 아무거나 되므로 -1입니다. 아니면 Y가 B보다 크면 쓸모가 없으니 Y = 1 ~ max(A, B)를 모두 해 봅니다. X의 배수로 만들 수 있는 금액을 표시해 두고, Y를 더해 가며 만들 수 있는 금액을 넓힌 뒤(동전 DP) A와 B가 모두 표시되는지 봅니다.`,
    input: `${A} ${B} ${X}`,
    output: '4',
    inputNote: `A = 6, B = 10, X = 4입니다. 4로는 6을 만들 수 없어서 Y를 찾아야 합니다.`,
    ranges: [[26, 65]],
    legend: [['vis', 'X, Y로 만들 수 있는 금액'], ['path', '만들어야 하는 금액 A, B'], ['trybad2', '만들 수 없는 A 또는 B']],
    gen() {
      const small = Math.min(A, B), big = Math.max(A, B);
      const base = Array(big + 1).fill(false); base[0] = true;
      for (let i = X; i <= big; i += X) base[i] = true;
      const rec = recorder();
      let cnt = 0;
      const st = { can: base.slice(), y: null, ok: null };
      const vars = () => [['Y', st.y ?? '-'], ['가능한 Y 수', cnt]];
      if (base[small] && base[big]) { rec.push(29, `${X}의 배수만으로 ${A}와 ${B}를 모두 만들 수 있어 Y는 무엇이든 됩니다. -1입니다.`, st, vars()); return rec.frames; }
      rec.push(28, `${X}의 배수로 만들 수 있는 금액을 표시했습니다. ${!base[small] ? small : big}을 만들 수 없으니 Y가 필요합니다. Y = 1 ~ ${big}을 해 봅니다.`.replace(`${!base[small] ? small : big}을`, J(!base[small] ? small : big, '을/를')).replace(`${big}을 해`, `${J(big, '을/를')} 해`), st, vars());
      for (let y = 1; y <= big; y++) {
        const can = base.slice();
        for (let j = y; j <= big; j++) if (can[j - y]) can[j] = true;
        const ok = can[small] && can[big];
        if (ok) cnt++;
        Object.assign(st, { can, y, ok });
        rec.push(64, `Y = ${y}: ${X}과 ${y}로 ${ok ? `${J(`${A}, ${B}`, '을/를')} 모두 만들 수 있습니다. 개수를 ${J(cnt, '으로/로')} 늘립니다.` : `${J([small, big].filter(v => !can[v]).join(', '), '을/를')} 만들 수 없습니다.`}`.replace(`${X}과`, J(X, '과/와')).replace(`${y}로`, J(y, '으로/로')), st, vars());
      }
      Object.assign(st, { y: null, ok: null, can: base.slice() });
      rec.push(31, `가능한 Y는 ${cnt}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, big = Math.max(A, B);
      return arraySvg(s.can.map(v => v ? '●' : ''), { base: 0, caption: s.y ? `X = ${X}, Y = ${s.y}로 만들 수 있는 금액` : `X = ${X}의 배수`, cls: i => (i === A || i === B) ? (s.can[i] ? 'path' : 'trybad2') : s.can[i] ? 'vis' : '' });
    },
  };
}
