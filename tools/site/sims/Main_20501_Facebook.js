// ───────── 20501 Facebook ─────────
{
  const ADJ = ['011010', '101110', '110001', '010011', '110100', '001100'], N = ADJ.length, Q = [[1, 2], [3, 4], [1, 6]];

  SIMS['Main_20501_Facebook'] = {
    summary: `사용자 N명의 친구 관계가 0/1 행렬로 주어질 때, "a번과 b번 모두와 친구인 사용자 수"를 묻는 질문 Q개에 답합니다.`,
    idea: `사람마다 친구 목록을 비트로 저장해 둡니다(64명씩 long 하나). 두 사람의 공통 친구는 두 비트열을 AND한 결과의 1의 개수라서, Long.bitCount로 64명씩 한 번에 셉니다. N이 크고 질문이 많아도 질문 하나에 N/64번이면 됩니다.`,
    input: `${N}\n${ADJ.join('\n')}\n${Q.length}\n${Q.map(q => q.join(' ')).join('\n')}`,
    output: '2\n2\n1',
    inputNote: `사용자 6명, 질문 3개. 비트열 i번째 자리가 1이면 i번 사용자와 친구입니다.`,
    ranges: [[18, 50]],
    legend: [['vis', '친구 (비트 1)'], ['path', '둘 다 친구 (AND 결과 1)']],
    gen() {
      const st = { q: -1, out: [] };
      const rec = recorder();
      const vars = () => [['출력', st.out.join(', ') || '-']];
      rec.push(21, `사람마다 친구 목록을 비트로 저장합니다. 예를 들어 1번은 ${[...ADJ[0]].map((c, j) => c === '1' ? j + 1 : 0).filter(Boolean).join(', ')}번과 친구입니다.`, st, vars());
      Q.forEach(([a, b], k) => {
        const and = [...ADJ[a - 1]].map((c, j) => c === '1' && ADJ[b - 1][j] === '1' ? j + 1 : 0).filter(Boolean);
        st.q = k; st.out.push(and.length);
        rec.push(47, `${a}번과 ${b}번의 비트를 AND하면 ${and.length ? `${and.join(', ')}번 자리만 1로 남습니다` : '모두 0입니다'}. bitCount = ${and.length}.`, st, vars());
      });
      st.q = -1;
      rec.push(38, `답 ${st.out.join(', ')}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 44, X0 = 90;
      let o = '';
      for (let j = 0; j < N; j++) o += `<text class="cn" x="${X0 + j * S + S / 2}" y="18" text-anchor="middle">${j + 1}</text>`;
      const row = (y, label, bits, cls) => { o += `<text class="cap" x="4" y="${y + 26}" style="font-size:13px">${label}</text>`; [...bits].forEach((c, j) => { o += `<g class="ac ${cls(c, j)}"><rect x="${X0 + j * S + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X0 + j * S + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle">${c}</text></g>`; }); };
      if (s.q < 0) ADJ.forEach((r, i) => row(26 + i * S, `${i + 1}번`, r, c => c === '1' ? 'vis' : ''));
      else {
        const [a, b] = Q[s.q], and = [...ADJ[a - 1]].map((c, j) => c === '1' && ADJ[b - 1][j] === '1' ? '1' : '0').join('');
        row(26, `${a}번`, ADJ[a - 1], c => c === '1' ? 'vis' : '');
        row(26 + S, `${b}번`, ADJ[b - 1], c => c === '1' ? 'vis' : '');
        row(26 + 2 * S + 16, 'AND', and, c => c === '1' ? 'path' : '');
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * S + 8} ${30 + (s.q < 0 ? N : 3) * S + 20}" role="img" aria-label="친구 비트열">${o}</svg>`;
    },
  };
}
