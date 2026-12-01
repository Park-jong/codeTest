// ───────── 32029 지금 자면 꿈을 꾸지만 ─────────
{
  const A = 5, B = 1, T = [14, 6, 12, 10, 15], N = T.length;

  SIMS['Main_32029_지금자면꿈을꾸지만'] = {
    summary: `과제 N개마다 기한 Tᵢ가 있고, 과제 하나에 A만큼 걸립니다. 한 번에 한 과제만 하며, 딱 한 번 0 ≤ X < A인 X를 골라 B × X만큼 자면 그 뒤로는 과제 하나에 A - X만큼 걸립니다. 기한 안에 끝내는 과제 수의 최댓값을 구합니다.`,
    idea: `기한이 이른 과제부터 하는 것이 유리하므로 기한을 정렬합니다. N과 A가 작으니 "몇 번째 과제 앞에서 잘지(i)"와 "얼마나 잘지(X)"를 모두 해 봅니다. 각 경우마다 정렬된 순서대로 시간을 더해 가며 기한 안에 끝나는 과제만 하고(못 끝내면 건너뜀), 끝낸 개수의 최댓값을 구합니다.`,
    input: `${N} ${A} ${B}\n${T.join(' ')}`,
    output: '5',
    inputNote: `과제 5개, 원래 과제당 5시간, 1만큼 잘 때마다 1시간이 듭니다. 자지 않으면 3개밖에 못 끝내지만, 처음에 3만큼 자 두면 과제당 2시간이라 모두 끝낼 수 있습니다.`,
    ranges: [[20, 21], [27, 53]],
    legend: [['path', '지금까지 가장 많이 끝낸 경우'], ['vis', '계산한 경우 (값 = 끝낸 과제 수)'], ['cur', '방금 채운 행']],
    gen() {
      const t = T.slice().sort((a, b) => a - b);
      const tbl = Array.from({ length: N }, () => Array(A).fill(null));
      let best = 0, bi = -1, bx = -1;
      const rec = recorder();
      const st = { tbl: tbl.map(r => r.slice()), row: -1, best: null };
      const vars = () => [['result', best]];
      rec.push(20, `기한을 정렬하면 ${t.join(', ')}입니다. 표의 행은 "몇 번째 과제 앞에서 자는지", 열은 잠잔 정도 X입니다.`, st, vars());
      for (let i = 0; i < N; i++) {
        for (let x = 0; x < A; x++) {
          let time = 0, cnt = 0;
          for (let k = 0; k < N; k++) {
            if (i === k) { if (time > t[k]) break; time += x * B; }
            let c = A; if (k >= i) c -= x;
            if (time <= t[k] - c) { time += c; cnt++; }
          }
          tbl[i][x] = cnt;
          if (cnt > best) { best = cnt; bi = i; bx = x; }
        }
        Object.assign(st, { tbl: tbl.map(r => r.slice()), row: i, best: [bi, bx] });
        rec.push(49, `${i + 1}번째 과제 앞에서 X = 0 ~ ${A - 1}만큼 자 보면 끝내는 과제 수는 ${tbl[i].join(', ')}입니다. 지금까지 최댓값은 ${best}(${bi + 1}번째 앞, X = ${bx})입니다.`, st, vars());
      }
      Object.assign(st, { row: -1 });
      rec.push(52, `가장 많이 끝내는 과제 수는 ${best}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 82, OY = 26;
      const inner = gridSvg(N, A, k => {
        const r = Math.floor(k / A), c = k % A, v = s.tbl[r][c];
        if (v == null) return { cls: '', t: '' };
        return { cls: s.best && s.best[0] === r && s.best[1] === c ? 'path' : r === s.row ? 'cur' : 'vis', t: v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / A));
      let lab = '';
      for (let c = 0; c < A; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">X=${c}</text>`;
      const t = T.slice().sort((a, b) => a - b);
      for (let r = 0; r < N; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${r + 1}번째(${t[r]}) 앞</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + A * cs + 16} ${OY + N * cs + 12}" role="img" aria-label="경우별 결과 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
