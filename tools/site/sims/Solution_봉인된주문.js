// ───────── 봉인된 주문 ─────────
{
  const NN = 29, BANS = ['z', 'ab', 'c', 'ad', 'f'];
  const idxOf = s => [...s].reduce((r, ch) => r * 26 + ch.charCodeAt(0) - 96, 0);

  SIMS['Solution_봉인된주문'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/389481',
    summary: `a, b, …, z, aa, ab, …처럼 짧은 것부터, 길이가 같으면 사전순으로 늘어선 주문서에서 bans의 주문을 지웠을 때 n번째 주문을 구합니다.`,
    idea: `이 순서는 a=1, …, z=26인 26진법과 같아서 주문과 번호를 바로 바꿀 수 있습니다. 지운 주문을 같은 순서로 정렬하면, i번째(0부터) 지운 주문의 번호에서 i를 뺀 값이 "그 앞에 남은 주문 수 + 1"입니다. 이 값이 n 이하인 마지막 위치를 이분 탐색으로 찾아 그 개수만큼 n을 뒤로 밀고, 다시 문자열로 바꿉니다.`,
    call: `new Solution_봉인된주문().solution(${NN}L, new String[]{${BANS.map(b => `"${b}"`).join(', ')}})`,
    input: `n = ${NN}\nbans = [${BANS.map(b => `"${b}"`).join(', ')}]`,
    output: 'ah',
    inputNote: `지우기 전 29번째 주문은 "ac"입니다. 그 앞에서 c, f, z, ab가 지워져서 실제 답은 네 칸 뒤로 밀립니다. ad도 지워져 있어 한 칸 더 밀립니다.`,
    ranges: [[4, 51]],
    legend: [['path', 'mid'], ['cur', 'n번째 앞에 있는 지운 주문'], ['blank', '탐색 범위 밖']],
    gen() {
      const sorted = [...BANS].sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0));
      const st = { sorted, lo: 0, hi: sorted.length - 1, mid: -1, before: -1, word: '' };
      const rec = recorder();
      let result = NN;
      const vars = () => [['left / right', `${st.lo} / ${st.hi}`], ['result', result]];
      rec.push(6, `지운 주문을 주문서 순서로 정렬하면 ${sorted.join(', ')}이고, 번호는 ${sorted.map(idxOf).join(', ')}입니다.`, st, vars());
      while (st.lo <= st.hi) {
        const mid = (st.lo + st.hi) >> 1, v = idxOf(sorted[mid]) - mid; st.mid = mid;
        if (v <= NN) { result = NN + mid + 1; st.before = mid; rec.push(25, `mid = ${mid} "${sorted[mid]}": 번호 ${idxOf(sorted[mid])} - ${mid} = ${v} ≤ ${NN}이라 이 주문까지 ${mid + 1}개가 n번째 앞에 있습니다. result = ${NN} + ${mid + 1} = ${result}.`, st, vars()); st.lo = mid + 1; }
        else { rec.push(27, `mid = ${mid} "${sorted[mid]}": 번호 ${idxOf(sorted[mid])} - ${mid} = ${v} > ${NN}이라 이 주문은 n번째보다 뒤에 있습니다.`, st, vars()); st.hi = mid - 1; }
      }
      st.mid = -1;
      let index = result; const out = [];
      while (index > 0) {
        const rem = (index - 1) % 26 + 1; const prev = index; index = Math.floor((index - 1) / 26); out.unshift(String.fromCharCode(96 + rem)); st.word = out.join('');
        rec.push(48, `원래 번호 ${prev}: (${prev} - 1) % 26 + 1 = ${rem} → '${String.fromCharCode(96 + rem)}'를 앞에 붙이고, 남은 번호는 ${index}입니다.`, st, vars());
      }
      rec.push(14, `반환값 "${st.word}"이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 96, X0 = 92;
      let o = `<text class="cap" x="4" y="18">${s.word ? `원래 번호 → 문자열: "${s.word}"` : '정렬한 지운 주문'}</text>`;
      [['주문', 52], ['번호', 106], ['번호 - 위치', 132]].forEach(([t, y]) => { o += `<text class="cn" x="4" y="${y}">${t}</text>`; });
      s.sorted.forEach((w, i) => {
        const x = X0 + i * S, cls = i === s.mid ? 'path' : i <= s.before ? 'cur' : (i < s.lo || i > s.hi) ? 'blank' : '';
        o += `<g class="ac ${cls}"><rect x="${x + 3}" y="28" width="${S - 6}" height="40" rx="7"/><text x="${x + S / 2}" y="54" text-anchor="middle">${w}</text></g>`;
        o += `<text class="cn" x="${x + S / 2}" y="86" text-anchor="middle">위치 ${i}</text><text class="cap" x="${x + S / 2}" y="106" text-anchor="middle" style="font-size:14px">${idxOf(w)}</text><text class="cap" x="${x + S / 2}" y="132" text-anchor="middle" style="font-size:14px">${idxOf(w) - i}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + s.sorted.length * S + 8} 146" role="img" aria-label="지운 주문 이분 탐색">${o}</svg>`;
    },
  };
}
