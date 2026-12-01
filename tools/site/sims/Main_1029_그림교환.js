// ───────── 1029 그림 교환 ─────────
{
  const ROWS = ['0153', '2014', '3402', '1230'], N = ROWS.length;
  const C = ROWS.map(r => [...r].map(Number));
  const setTxt = b => `{${[...Array(N).keys()].filter(i => b >> i & 1).map(i => i + 1).join(',')}}`;

  SIMS['Main_1029_그림교환'] = {
    summary: `1번 예술가가 가격 0에 산 그림을 친구들끼리 사고팝니다. 판 가격은 산 가격 이상이어야 하고, 한 사람이 같은 그림을 두 번 살 수 없습니다. 그림을 가져 본 사람 수의 최댓값을 구합니다.`,
    idea: `상태를 (지금 가진 사람, 지금까지 가진 사람 집합)으로 두고, 그 상태에 이르는 가장 낮은 구매 가격을 dp에 둡니다. 가격이 낮을수록 다음에 팔 수 있는 사람이 많기 때문입니다. 가진 사람이 1명인 상태부터 한 명씩 늘려 가며, 아직 안 가져 본 사람에게 지금 가격 이상으로 팔 수 있으면 다음 단계 상태를 만듭니다.`,
    input: `${N}\n${ROWS.join('\n')}`,
    output: '4',
    inputNote: `i번째 줄 j번째 수가 i번이 j번에게 팔 때의 가격입니다. 1 → 2 → 3 → 4처럼 가격이 1, 1, 2로 오르지 않게 이어 가면 네 명 모두 가져 볼 수 있습니다.`,
    ranges: [[25, 51]],
    legend: [['cur', '이번 거래 (판 사람 행, 산 사람 열)'], ['path', '새로 만든 상태'], ['vis', '이전 상태']],
    gen() {
      const dp = new Map([['0,1', 0]]);
      let sets = [new Set([1])], result = 1;
      const st = { states: [[1, 0, 1, 0]], cell: null, fresh: -1 };
      const rec = recorder();
      const vars = () => [['result', result], ['상태 수', st.states.length]];
      rec.push(33, `1번이 가격 0에 산 상태 (소유자 1, 가진 사람 {1})에서 시작합니다.`, st, vars());
      for (let loop = 1; loop < N; loop++) {
        const ns = new Set();
        for (let i = 1; i < N; i++) for (const b of sets[loop - 1]) {
          if (b >> i & 1) continue;
          for (let j = 0; j < N; j++) {
            const p = dp.get(`${j},${b}`);
            if (p == null || p > C[j][i]) continue;
            const nb = b | 1 << i, key = `${i},${nb}`, old = dp.get(key);
            dp.set(key, Math.min(old ?? Infinity, C[j][i])); ns.add(nb); result = loop + 1;
            let k = st.states.findIndex(s => s[1] === i && s[2] === nb);
            if (k < 0) { st.states.push([loop + 1, i, nb, dp.get(key)]); k = st.states.length - 1; } else st.states[k][3] = dp.get(key);
            st.cell = [j, i]; st.fresh = k;
            rec.push(43, `${setTxt(b)}에서 ${j + 1}번(산 가격 ${p})이 ${i + 1}번에게 ${C[j][i]}에 팝니다 (${p} ≤ ${C[j][i]}). 상태 (소유자 ${i + 1}, ${setTxt(nb)}) 가격 ${old == null ? dp.get(key) : `${old} → ${dp.get(key)}`}, result = ${result}.`, st, vars());
          }
        }
        sets.push(ns);
      }
      st.cell = null; st.fresh = -1;
      rec.push(51, `더 늘릴 수 없습니다. 가장 많이 가져 본 경우는 ${result}명이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 34, X0 = 30, Y0 = 40;
      let o = `<text class="cap" x="4" y="16">판매 가격 (행 → 열)</text>`;
      for (let a = 0; a < N; a++) {
        o += `<text class="cn" x="${X0 + a * S + S / 2}" y="${Y0 - 6}" text-anchor="middle">${a + 1}</text><text class="cn" x="${X0 - 10}" y="${Y0 + a * S + S / 2 + 4}" text-anchor="middle">${a + 1}</text>`;
        for (let b = 0; b < N; b++) {
          const on = s.cell && s.cell[0] === a && s.cell[1] === b;
          o += `<g class="ac ${on ? 'cur' : a === b ? 'blank' : ''}"><rect x="${X0 + b * S + 1.5}" y="${Y0 + a * S + 1.5}" width="${S - 3}" height="${S - 3}" rx="5"/><text x="${X0 + b * S + S / 2}" y="${Y0 + a * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${a === b ? '' : C[a][b]}</text></g>`;
        }
      }
      const LX = X0 + N * S + 24, CW = 120;
      for (let L = 1; L <= N; L++) {
        o += `<text class="cap" x="${LX + (L - 1) * CW}" y="16">${L}명</text>`;
        s.states.filter(t => t[0] === L).forEach((t, q) => {
          const k = s.states.indexOf(t), y = 28 + q * 42;
          o += `<g class="ac ${k === s.fresh ? 'path' : 'vis'}"><rect x="${LX + (L - 1) * CW}" y="${y}" width="${CW - 8}" height="36" rx="6"/><text x="${LX + (L - 1) * CW + (CW - 8) / 2}" y="${y + 15}" text-anchor="middle" style="font-size:12px">${setTxt(t[2])}</text><text x="${LX + (L - 1) * CW + (CW - 8) / 2}" y="${y + 30}" text-anchor="middle" style="font-size:12px">소유 ${t[1] + 1}번 · ${t[3]}</text></g>`;
        });
      }
      const rows = Math.max(...[1, 2, 3, 4].map(L => s.states.filter(t => t[0] === L).length));
      return `<svg class="anim-svg" viewBox="0 0 ${LX + N * CW} ${Math.max(Y0 + N * S + 8, 32 + rows * 42)}" role="img" aria-label="가격표와 상태">${o}</svg>`;
    },
  };
}
