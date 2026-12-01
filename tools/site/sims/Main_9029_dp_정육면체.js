// ───────── 9029 정육면체 ─────────
{
  const TESTS = [[3, 5, 4], [6, 3, 3]], M = 6, K = 3;
  const sort3 = (a, b, c) => [a, b, c].sort((x, y) => x - y);

  SIMS['Main_9029_dp_정육면체'] = {
    summary: `W×L×H 직육면체를 면에 평행하게 한 번에 끝까지 자르는 일을 반복해, 모든 조각을 정육면체로 만들려 합니다. 이때 나오는 정육면체 개수의 최솟값을 테스트 케이스마다 구합니다.`,
    idea: `cut[a][b][c] = a×b×c를 정육면체로 만드는 최소 자르기 횟수이고, 정육면체 개수는 cut + 1입니다. 세 변을 정렬해 a ≤ b ≤ c로만 저장하고, 세 방향 각각에서 i 위치로 한 번 자르는 모든 경우 cut[조각1] + cut[조각2] + 1의 최솟값을 고릅니다. 정육면체는 0으로 두고, 작은 변부터 차례로 표를 채운 뒤 질문마다 표에서 꺼냅니다.`,
    input: `${TESTS.length}\n${TESTS.map(t => t.join(' ')).join('\n')}`,
    output: '20\n2',
    inputNote: `두 질문 모두 가장 짧은 변이 3이라, 가장 짧은 변이 1, 2, 3인 칸까지 채운 뒤 꺼냅니다. 3×3×6은 한 번 잘라 3×3×3 두 개가 되지만, 3×4×5는 큰 정육면체를 만들기 어려워 20개나 필요합니다.`,
    ranges: [[13, 73]],
    legend: [['cur', '방금 채운 줄'], ['vis', '채운 칸 (값 = 정육면체 개수)'], ['path', '질문의 답']],
    gen() {
      const INF = 1e9, cut = {};
      const key = (a, b, c) => sort3(a, b, c).join(',');
      const get = (a, b, c) => cut[key(a, b, c)] ?? INF;
      for (let i = 0; i <= M; i++) cut[`${i},${i},${i}`] = 0;
      const rec = recorder();
      const st = { n1: 1, table: [], row: 0, ans: [] };
      const vars = () => [['가장 짧은 변 n1', st.n1]];
      const layer = n1 => Array.from({ length: M }, (_, r) => Array.from({ length: M }, (_, c) => (r + 1 >= n1 && c >= r) ? (cut[`${n1},${r + 1},${c + 1}`] ?? null) : null));
      const done = new Set();
      for (let n1 = 1; n1 <= K; n1++) {
        for (let n2 = n1; n2 <= M; n2++) {
          let note = '';
          for (let n3 = n2; n3 <= M; n3++) {
            let best = cut[`${n1},${n2},${n3}`] ?? INF, how = n1 === n2 && n2 === n3 ? '이미 정육면체' : '';
            const tryCut = (v, d, a1, a2) => { if (v < best) { best = v; how = `${J(d, "을/를")} ${J(a1, "과/와")} ${J(a2, "으로")} 자름`; } };
            for (let i = 1; i < n1; i++) tryCut(get(i, n2, n3) + get(n1 - i, n2, n3) + 1, `변 ${n1}`, i, n1 - i);
            for (let i = 1; i < n2; i++) tryCut(get(n1, i, n3) + get(n1, n2 - i, n3) + 1, `변 ${n2}`, i, n2 - i);
            for (let i = 1; i < n3; i++) tryCut(get(n1, n2, i) + get(n1, n2, n3 - i) + 1, `변 ${n3}`, i, n3 - i);
            cut[`${n1},${n2},${n3}`] = best;
            if (n3 === M) note = `${n1}×${n2}×${J(n3, "은/는")} ${how}: 정육면체 ${best + 1}개`;
          }
          Object.assign(st, { n1, table: layer(n1), row: n2 });
          rec.push(31, `${n1}×${n2}×? 줄을 채웁니다. 세 방향으로 한 번씩 자르는 모든 경우 중 가장 적은 것을 고릅니다. 예: ${note}.`, st, vars());
        }
      }
      const ans = TESTS.map(([a, b, c]) => { const [x, y, z] = sort3(a, b, c); return [x, y, z, cut[`${x},${y},${z}`] + 1]; });
      Object.assign(st, { n1: K, table: layer(K), row: 0, ans: ans.map(([, y, z]) => [y, z]) });
      rec.push(42, `질문을 정렬해 표에서 꺼냅니다: ${ans.map(([x, y, z, v], i) => `${TESTS[i].join('×')} → ${x}×${y}×${z} = ${v}개`).join(', ')}. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 46, OY = 40;
      const inner = gridSvg(M, M, k => {
        const r = Math.floor(k / M), c = k % M, v = s.table[r][c];
        if (v == null) return { cls: '', t: '' };
        const isAns = s.ans.some(([y, z]) => y === r + 1 && z === c + 1);
        return { cls: isAns ? 'path' : r + 1 === s.row ? 'cur' : 'vis', t: v + 1 };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / M));
      let lab = `<text class="cap" x="4" y="14">가장 짧은 변 = ${s.n1}일 때 (행: 중간 변, 열: 긴 변)</text>`;
      for (let c = 0; c < M; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${c + 1}</text>`;
      for (let r = 0; r < M; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${r + 1}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + M * cs + 16} ${OY + M * cs + 12}" role="img" aria-label="dp 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
