// ───────── 30972 닭강정의 전설 ─────────
{
  const K = [[3, 1, 4, 1, 5], [9, 2, 6, 5, 3], [5, 8, 9, 7, 9], [3, 2, 3, 8, 4], [6, 2, 6, 4, 3]], N = K.length;
  const QS = [[1, 1, 4, 4], [1, 1, 5, 5]];

  SIMS['Main_30972_닭강정의전설'] = {
    summary: `N×N 격자의 칸마다 수가 있습니다. 질문마다 직사각형 (r1, c1)~(r2, c2)를 고르면, 안쪽 칸의 수는 더하고 테두리 칸의 수는 빼서 얻는 값을 답합니다.`,
    idea: `2차원 누적 합 sum[i][j] = (1, 1)~(i, j) 합을 미리 구하면 어떤 직사각형의 합도 네 칸으로 바로 구할 수 있습니다. 답 = -(전체 직사각형 합) + 2 × (안쪽 직사각형 합)입니다. 안쪽을 한 번 빼고 두 번 더하면 결국 한 번 더한 셈이 되기 때문입니다.`,
    input: `${N}\n${K.map(r => r.join(' ')).join('\n')}\n${QS.length}\n${QS.map(q => q.join(' ')).join('\n')}`,
    output: '-26\n-18',
    inputNote: `5×5 격자에 질문 두 개입니다. 첫 질문은 4×4(안쪽 2×2), 두 번째는 격자 전체(안쪽 3×3)입니다.`,
    ranges: [[9, 41]],
    legend: [['trybad2', '테두리 (빼는 칸)'], ['path', '안쪽 (더하는 칸)'], ['cur', '누적 합에서 쓰는 칸 / 지금 채우는 줄'], ['vis', '채운 누적 합']],
    gen() {
      const sum = Array.from({ length: N + 1 }, () => Array(N + 1).fill(0));
      const st = { sum: sum.map(r => r.map(() => null)), row: -1, q: null, use: [], out: [] };
      for (let j = 0; j <= N; j++) st.sum[0][j] = 0; for (let i = 0; i <= N; i++) st.sum[i][0] = 0;
      const rec = recorder();
      const vars = () => [['출력', st.out.join(', ') || '-']];
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) sum[i + 1][j + 1] = sum[i + 1][j] + sum[i][j + 1] - sum[i][j] + K[i][j];
        st.sum[i + 1] = sum[i + 1].slice(); st.row = i + 1;
        rec.push(16, `누적 합 ${i + 1}번째 줄: sum[i][j] = 왼쪽 + 위 - 왼쪽 위 + 이 칸의 수 → ${sum[i + 1].slice(1).join(', ')}.`, st, vars());
      }
      st.row = -1;
      const area = (r1, c1, r2, c2) => sum[r2][c2] - sum[r2][c1 - 1] - sum[r1 - 1][c2] + sum[r1 - 1][c1 - 1];
      QS.forEach(([r1, c1, r2, c2], k) => {
        const all = area(r1, c1, r2, c2), inner = area(r1 + 1, c1 + 1, r2 - 1, c2 - 1);
        st.q = [r1, c1, r2, c2]; st.use = [[r2, c2], [r2, c1 - 1], [r1 - 1, c2], [r1 - 1, c1 - 1]];
        rec.push(40, `질문 ${k + 1} (${r1}, ${c1})~(${r2}, ${c2}): 전체 합 = sum[${r2}][${c2}] - sum[${r2}][${c1 - 1}] - sum[${r1 - 1}][${c2}] + sum[${r1 - 1}][${c1 - 1}] = ${sum[r2][c2]} - ${sum[r2][c1 - 1]} - ${sum[r1 - 1][c2]} + ${sum[r1 - 1][c1 - 1]} = ${all}.`, st, vars());
        st.use = [[r2 - 1, c2 - 1], [r2 - 1, c1], [r1, c2 - 1], [r1, c1]];
        st.out = [...st.out, -all + 2 * inner];
        rec.push(36, `안쪽 (${r1 + 1}, ${c1 + 1})~(${r2 - 1}, ${c2 - 1})의 합도 같은 방법으로 ${inner}입니다. 답 = -${all} + 2 × ${inner} = ${-all + 2 * inner}.`, st, vars());
      });
      st.q = null; st.use = [];
      rec.push(30, `출력 ${st.out.join(', ')}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 44, GAP = 40, O = 8, Y0 = 26;
      let o = `<text class="cap" x="${O}" y="16" style="font-size:13px">격자</text>`;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        let cls = '';
        if (s.q) { const [r1, c1, r2, c2] = s.q, r = i + 1, c = j + 1; if (r >= r1 && r <= r2 && c >= c1 && c <= c2) cls = r > r1 && r < r2 && c > c1 && c < c2 ? 'path' : 'trybad2'; }
        o += `<g class="ac ${cls}"><rect x="${O + j * S + 2}" y="${Y0 + S + i * S + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${O + j * S + S / 2}" y="${Y0 + S + i * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${K[i][j]}</text></g>`;
      }
      const X1 = O + N * S + GAP;
      o += `<text class="cap" x="${X1}" y="16" style="font-size:13px">누적 합 sum</text>`;
      for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
        const v = s.sum[i][j], used = s.use.some(([a, b]) => a === i && b === j);
        const cls = used ? 'cur' : i === s.row && j > 0 ? 'cur' : v == null ? 'blank' : i && j ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${X1 + j * S + 2}" y="${Y0 + i * S + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X1 + j * S + S / 2}" y="${Y0 + i * S + S / 2 + 5}" text-anchor="middle" style="font-size:13px">${v ?? ''}</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X1 + (N + 1) * S + 8} ${Y0 + (N + 1) * S + 4}" role="img" aria-label="격자와 2차원 누적 합">${o}</svg>`;
    },
  };
}
