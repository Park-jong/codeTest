// ───────── 33635 점심시간 ─────────
{
  const GENRES = ['sf', 'romance', 'horror', 'comedy'];
  const BOOKS = [['alpha', ['sf', 'horror']], ['beta', ['romance']], ['gamma', ['sf', 'romance', 'comedy']], ['delta', ['horror', 'comedy']], ['omega', ['sf', 'comedy']]];
  const QS = [['sf', 'comedy'], ['horror'], ['romance', 'comedy', 'sf']];

  SIMS['Main_33635_점심시간'] = {
    summary: `책마다 하나 이상의 장르가 붙어 있습니다. 장르 몇 개를 고른 질문마다, 고른 장르를 모두 포함하는 책이 몇 권인지 답합니다.`,
    idea: `장르를 번호로 바꿔 책마다 장르 집합을 비트로 저장합니다(장르가 200개까지라 long 4개). 질문의 장르도 비트로 만든 뒤, 책의 비트와 AND한 결과가 질문 비트와 같으면 그 책은 질문 장르를 모두 가진 것입니다.`,
    input: `${GENRES.length}\n${GENRES.join(' ')}\n${BOOKS.length}\n${BOOKS.map(([n, g]) => `${g.length} ${n} ${g.join(' ')}`).join('\n')}\n${QS.length}\n${QS.map(q => `${q.length} ${q.join(' ')}`).join('\n')}`,
    output: '2\n2\n1',
    inputNote: `장르 4개, 책 5권, 질문 3개. 세 번째 질문은 장르 세 개를 모두 가진 gamma 한 권만 맞습니다.`,
    ranges: [[24, 74]],
    legend: [['vis', '책에 있는 장르'], ['cur', '질문 장르'], ['path', '조건을 만족하는 책'], ['trybad2', '질문 장르가 빠진 칸']],
    gen() {
      const st = { q: -1, ok: [], out: [] };
      const rec = recorder();
      const vars = () => [['출력', st.out.join(', ') || '-']];
      rec.push(26, `장르를 0~${GENRES.length - 1}번 비트로 정하고, 책마다 가진 장르의 비트를 켭니다.`, st, vars());
      QS.forEach((q, k) => {
        const ok = BOOKS.map(([, g], i) => q.every(x => g.includes(x)) ? i : -1).filter(i => i >= 0);
        st.q = k; st.ok = ok; st.out.push(ok.length);
        rec.push(44, `질문 ${k + 1} (${q.join(', ')}): 책의 비트 AND 질문 비트 = 질문 비트인 책은 ${ok.length ? ok.map(i => BOOKS[i][0]).join(', ') : '없음'}. 답 ${ok.length}.`, st, vars());
      });
      st.q = -1; st.ok = [];
      rec.push(48, `출력 ${st.out.join(', ')}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, CW = 78, X0 = 80, RH = 34, q = s.q >= 0 ? QS[s.q] : [];
      let o = GENRES.map((g, j) => `<text class="cn" x="${X0 + j * CW + CW / 2}" y="18" text-anchor="middle"${q.includes(g) ? ' style="font-weight:700;fill:var(--accent-ink)"' : ''}>${g}</text>`).join('');
      BOOKS.forEach(([n, g], i) => {
        const y = 26 + i * RH, ok = s.ok.includes(i);
        o += `<text class="cap" x="4" y="${y + 21}" style="font-size:13px${ok ? ';fill:var(--hi);font-weight:700' : ''}">${n}</text>`;
        GENRES.forEach((x, j) => { const has = g.includes(x); o += `<g class="ac ${has && ok ? 'path' : has ? 'vis' : q.includes(x) ? 'trybad2' : 'blank'}"><rect x="${X0 + j * CW + 3}" y="${y + 2}" width="${CW - 6}" height="${RH - 6}" rx="5"/><text x="${X0 + j * CW + CW / 2}" y="${y + 21}" text-anchor="middle" style="font-size:13px">${has ? 1 : 0}</text></g>`; });
      });
      const yq = 26 + BOOKS.length * RH + 10;
      o += `<text class="cap" x="4" y="${yq + 21}" style="font-size:13px">질문</text>`;
      GENRES.forEach((x, j) => { o += `<g class="ac ${q.includes(x) ? 'cur' : ''}"><rect x="${X0 + j * CW + 3}" y="${yq + 2}" width="${CW - 6}" height="${RH - 6}" rx="5"/><text x="${X0 + j * CW + CW / 2}" y="${yq + 21}" text-anchor="middle" style="font-size:13px">${q.includes(x) ? 1 : 0}</text></g>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + GENRES.length * CW + 8} ${yq + RH + 4}" role="img" aria-label="책 장르 비트">${o}</svg>`;
    },
  };
}
