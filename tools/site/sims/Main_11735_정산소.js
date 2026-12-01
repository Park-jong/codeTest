// ───────── 11735 정산소 ─────────
{
  const N = 5, QS = [['R', 2], ['C', 4], ['C', 2], ['R', 2], ['R', 5], ['C', 1]];

  SIMS['Main_11735_정산소'] = {
    summary: `n×n 표의 (x, y) 칸에 x + y가 적혀 있습니다. "R r"은 r행의 합을 출력하고 그 행을 0으로, "C c"는 c열의 합을 출력하고 그 열을 0으로 만듭니다. 쿼리마다 결과를 출력합니다(n ≤ 10⁶).`,
    idea: `표를 직접 들고 있으면 너무 큽니다. r행의 합은 (아직 안 지운 열 수) × r + (안 지운 열 번호의 합)입니다. 그래서 지운 열의 개수와 번호 합, 지운 행의 개수와 번호 합만 기억하면 쿼리마다 O(1)에 계산할 수 있습니다. 이미 지운 행·열을 다시 물으면 0입니다.`,
    input: `${N} ${QS.length}\n${QS.map(q => q.join(' ')).join('\n')}`,
    output: '25\n29\n21\n0\n24\n11',
    inputNote: `5×5 표에 쿼리 6개입니다. 4번째 쿼리는 이미 지운 2행을 다시 물어 0이 나옵니다.`,
    ranges: [[24, 32], [37, 67]],
    legend: [['cur', '이번에 합하는 줄'], ['dead', '이미 0이 된 칸']],
    gen() {
      const S = N * (N + 1) / 2;
      const row = Array(N + 1).fill(false), col = Array(N + 1).fill(false);
      let rc = 0, rs = 0, cc = 0, cs = 0;
      const out = [];
      const rec = recorder();
      const st = { row: row.slice(), col: col.slice(), q: null };
      const vars = () => [['지운 행 수·합', `${rc}개, ${rs}`], ['지운 열 수·합', `${cc}개, ${cs}`], ['출력', out.join(', ') || '-']];
      rec.push(24, `칸 (x, y)에는 x + y가 있습니다. 1부터 n까지의 합 ${J(S, '을/를')} 미리 구해 둡니다.`, st, vars());
      for (const [t, k] of QS) {
        let v, msg, line;
        if (t === 'R') {
          if (row[k]) { v = 0; msg = `${k}행은 이미 지워서 0입니다.`; line = 51; }
          else { row[k] = true; rc++; rs += k; v = (N - cc) * k + S - cs; msg = `${k}행의 합 = 남은 열 ${N - cc}개 × ${k} + 남은 열 번호 합 (${S} - ${cs}) = ${v}. 이제 ${k}행을 지웁니다.`; line = 56; }
        } else {
          if (col[k]) { v = 0; msg = `${k}열은 이미 지워서 0입니다.`; line = 61; }
          else { col[k] = true; cc++; cs += k; v = (N - rc) * k + S - rs; msg = `${k}열의 합 = 남은 행 ${N - rc}개 × ${k} + 남은 행 번호 합 (${S} - ${rs}) = ${v}. 이제 ${k}열을 지웁니다.`; line = 66; }
        }
        out.push(v);
        Object.assign(st, { q: [t, k], prevRow: st.row, prevCol: st.col, row: row.slice(), col: col.slice() });
        rec.push(line, `"${t} ${k}": ${msg}`, st, vars());
      }
      Object.assign(st, { q: null });
      rec.push(32, `출력은 ${out.join(', ')}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 34, OY = 26;
      const pr = s.prevRow || s.row, pc = s.prevCol || s.col;
      const inner = gridSvg(N, N, k => {
        const x = Math.floor(k / N) + 1, y = k % N + 1;
        const onQ = s.q && ((s.q[0] === 'R' && s.q[1] === x) || (s.q[0] === 'C' && s.q[1] === y));
        const wasZero = pr[x] || pc[y];
        const zero = s.row[x] || s.col[y];
        if (onQ) return { cls: wasZero ? 'dead' : 'cur', t: wasZero ? 0 : x + y };
        return { cls: zero ? 'dead' : '', t: zero ? 0 : x + y };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / N));
      let lab = '';
      for (let c = 1; c <= N; c++) lab += `<text class="cn" x="${OX + 4 + (c - 1) * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${c}열</text>`;
      for (let r = 1; r <= N; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + (r - 1) * cs + cs / 2 + 4}" text-anchor="end">${r}행</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + N * cs + 16} ${OY + N * cs + 12}" role="img" aria-label="표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
