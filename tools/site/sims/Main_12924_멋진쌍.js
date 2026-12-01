// ───────── 12924 멋진 쌍 ─────────
{
  const A = 11, B = 33;

  SIMS['Main_12924_멋진쌍'] = {
    summary: `n의 뒤쪽 몇 자리를 떼어 앞에 붙여 m이 되면 (n, m)을 멋진 쌍이라 합니다. 자릿수가 같은 A, B가 주어질 때 A ≤ x < y ≤ B인 멋진 쌍 (x, y)의 개수를 구합니다.`,
    idea: `A부터 B까지 모든 수 i에 대해 자리를 한 칸씩 돌린 수 c를 만들어, i < c ≤ B이면 셉니다. i < c 조건 덕분에 같은 쌍을 두 번 세지 않습니다. 돌리다가 원래 수로 돌아오면(11처럼 반복되는 수) 그 뒤로는 같은 수가 반복되므로 멈춥니다.`,
    input: `${A} ${B}`,
    output: '3',
    inputNote: `11~33 안에서 12↔21, 13↔31, 23↔32가 멋진 쌍입니다. 11, 22, 33은 돌려도 자기 자신이라 바로 멈춥니다.`,
    ranges: [[12, 27]],
    legend: [['cur', '지금 보는 수 i'], ['path', '센 쌍의 짝 c'], ['dep', '돌린 수가 범위 밖이거나 i보다 작음'], ['vis', '센 쌍에 속한 수']],
    gen() {
      const n = String(A).length, st = { i: 0, c: null, ok: false, pairs: [] };
      const rec = recorder();
      let count = 0;
      const vars = () => [['count', count], ['쌍', st.pairs.map(p => `(${p[0]},${p[1]})`).join(' ') || '-']];
      for (let i = A; i <= B; i++) {
        const s = String(i), notes = [];
        st.i = i; st.c = null; st.ok = false;
        let line = 22;
        for (let j = 1; j < n; j++) {
          const c = Number(s.slice(j) + s.slice(0, j));
          if (c === i) { notes.push(`돌려도 ${J(i, "이라/라")}서 멈춥니다`); line = 20; break; }
          st.c = c;
          if (i < c && c <= B) { count++; st.pairs.push([i, c]); st.ok = true; notes.push(`${i} → ${c}: ${A} ~ ${B} 안에 있고 더 커서 셉니다`); line = 23; }
          else notes.push(`${i} → ${c}: ${c > B ? `${B}보다 커서` : `${i}보다 작아서(이미 ${c}에서 셈)`} 세지 않습니다`);
        }
        rec.push(line, `${notes.join('. ')}.`, st, vars());
      }
      st.i = 0; st.c = null;
      rec.push(27, `멋진 쌍은 ${count}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, lo = Math.floor(A / 10) * 10;
      return gridSvg(3, 10, k => {
        const v = lo + k;
        if (v < A || v > B) return { cls: 'blank', t: '' };
        const inPair = s.pairs.some(p => p.includes(v));
        return { t: v, cls: v === s.i ? 'cur' : v === s.c ? (s.ok ? 'path' : 'dep') : inPair ? 'vis' : '' };
      });
    },
  };
}
