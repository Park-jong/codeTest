// ───────── 9764 서로 다른 자연수의 합 ─────────
{
  const QS = [6, 4], MX = 6;

  SIMS['Main_9764_서로다른자연수의합'] = {
    summary: `양의 정수 N을 서로 다른 자연수의 합으로 나타내는 방법의 수를 구합니다(순서만 다른 것은 같은 방법). 테스트 케이스가 여러 개 주어집니다.`,
    idea: `dp[i][j] = i를 j 이하의 서로 다른 자연수들의 합으로 나타내는 방법의 수입니다. j를 쓰지 않으면 dp[i][j−1], j를 쓰면 남은 i−j를 j−1 이하의 수로 만들어야 하므로 dp[i−j][j−1]가지입니다. i = j일 때는 j 하나만 쓰는 방법 1가지를 더합니다. 가장 큰 N까지 표를 한 번 채워 두고 각 질문에 dp[N][N]으로 답합니다.`,
    input: `${QS.length}\n${QS.join('\n')}`,
    output: '4\n2',
    inputNote: `질문 2개: 6과 4. 6 = 6 = 1+5 = 2+4 = 1+2+3 (4가지), 4 = 4 = 1+3 (2가지).`,
    ranges: [[27, 42], [19, 21]],
    legend: [['cur', '지금 채우는 dp[i][j]'], ['dep', '참고하는 칸'], ['vis', '채운 칸'], ['path', '답 dp[N][N]']],
    gen() {
      const dp = Array.from({ length: MX + 1 }, () => Array(MX + 1).fill(0));
      const st = { dp, i: 0, j: 0, deps: [], answers: [] };
      const rec = recorder();
      const vars = calc => [['계산', calc || '-'], ['답', st.answers.join(', ') || '-']];
      rec.push(28, `가장 큰 N = ${MX}까지 표를 채웁니다. 행 i는 만들 수, 열 j는 쓸 수 있는 가장 큰 수입니다.`, st, vars());
      for (let i = 1; i <= MX; i++) for (let j = 1; j <= MX; j++) {
        st.i = i; st.j = j;
        if (i > j) {
          dp[i][j] = dp[i][j - 1] + dp[i - j][j - 1]; st.deps = [[i, j - 1], [i - j, j - 1]];
          rec.push(33, `${J(i, '을/를')} ${j} 이하로: ${J(j, '을/를')} 안 쓰면 dp[${i}][${j - 1}] = ${dp[i][j - 1]}, ${J(j, '을/를')} 쓰면 남은 ${i - j}를 ${j - 1} 이하로 dp[${i - j}][${j - 1}] = ${dp[i - j][j - 1]} → ${dp[i][j]}`, st, vars(`${dp[i][j - 1]} + ${dp[i - j][j - 1]} = ${dp[i][j]}`));
        } else if (i === j) {
          dp[i][i] = dp[i][i - 1] + 1; st.deps = [[i, i - 1]];
          rec.push(35, `${J(i, '을/를')} ${i} 이하로: ${J(i, '을/를')} 안 쓰는 dp[${i}][${i - 1}] = ${dp[i][i - 1]}에 "${i}" 하나만 쓰는 1가지를 더해 ${dp[i][i]}`, st, vars(`${dp[i][i - 1]} + 1 = ${dp[i][i]}`));
        } else {
          dp[i][j] = dp[i][j - 1]; st.deps = [[i, j - 1]];
          rec.push(37, `${J(j, '은/는')} ${i}보다 커서 쓸 수 없으니 dp[${i}][${j - 1}]와 같은 ${dp[i][j]}`, st, vars(`= ${dp[i][j]}`));
        }
      }
      st.i = st.j = 0; st.deps = [];
      for (const q of QS) { st.answers.push(`${q} → ${dp[q][q]}`); }
      rec.push(20, `질문마다 dp[N][N]을 출력합니다: ${QS.map(q => `dp[${q}][${q}] = ${dp[q][q]}`).join(', ')}. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 56, LX = 70, TY = 50;
      let o = `<text class="cn" x="${LX + MX * C / 2}" y="16" text-anchor="middle">j = 쓸 수 있는 가장 큰 수</text><text class="cn" x="8" y="${TY - 10}">i = 만들 수</text>`;
      for (let j = 1; j <= MX; j++) o += `<text class="cap" x="${LX + (j - 1) * C + C / 2}" y="${TY - 10}" text-anchor="middle">${j}</text>`;
      const done = (i, j) => i < s.i || (i === s.i && j <= s.j) || s.answers.length;
      for (let i = 1; i <= MX; i++) {
        o += `<text class="cap" x="${LX - 16}" y="${TY + (i - 1) * C + C / 2 + 5}" text-anchor="end">${i}</text>`;
        for (let j = 1; j <= MX; j++) {
          const x = LX + (j - 1) * C, y = TY + (i - 1) * C, isDep = s.deps.some(([a, b]) => a === i && b === j);
          const ans = s.answers.length && i === j && QS.includes(i);
          const cls = ans ? 'path' : i === s.i && j === s.j ? 'cur' : isDep ? 'dep' : done(i, j) ? 'vis' : 'blank';
          o += `<g class="ac ${cls}"><rect x="${x + 3}" y="${y + 3}" width="${C - 6}" height="${C - 6}" rx="7"/><text x="${x + C / 2}" y="${y + C / 2 + 5}" text-anchor="middle">${done(i, j) ? s.dp[i][j] : ''}</text></g>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${LX + MX * C + 10} ${TY + MX * C + 8}" style="max-width:${(LX + MX * C + 10) * 1.2}px" role="img" aria-label="dp 표">${o}</svg>`;
    },
  };
}
