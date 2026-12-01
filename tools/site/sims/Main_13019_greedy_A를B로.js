// ───────── 13019 A를 B로 ─────────
{
  const A = 'ABCDEF', B = 'FCEABD', L = A.length;

  SIMS['Main_13019_greedy_A를B로'] = {
    summary: `길이가 같은 두 문자열 A, B가 주어집니다. A에서 글자 하나를 골라 맨 앞으로 옮기는 연산을 반복해 A를 B로 만들려 할 때, 필요한 최소 연산 횟수를 구합니다(만들 수 없으면 -1).`,
    idea: `먼저 두 문자열의 글자 개수가 하나라도 다르면 -1입니다. 개수가 같다면, 앞으로 옮기지 않은 글자들은 순서를 유지한 채 B의 뒷부분이 됩니다. 그래서 A와 B를 뒤에서부터 비교하며 A의 글자가 B의 현재 글자와 같으면 둘 다 한 칸 앞으로, 다르면 그 A 글자는 앞으로 옮겨야 하므로 횟수를 1 늘리고 A만 한 칸 앞으로 갑니다.`,
    input: `${A}\n${B}`,
    output: '3',
    inputNote: `A = ${A}, B = ${B}로 글자 구성이 같습니다. 뒤에서부터 D, B, A는 순서대로 남기고 F, E, C를 앞으로 옮기면 됩니다.`,
    ranges: [[9, 46]],
    legend: [['cur', '지금 비교하는 글자'], ['path', '그대로 남기는 글자'], ['dead', '앞으로 옮길 글자']],
    gen() {
      const rec = recorder();
      const st = { pa: null, pb: null, keepA: [], keepB: [], moved: [] };
      let count = 0;
      const vars = () => [['pointerA', st.pa ?? '-'], ['pointerB', st.pb ?? '-'], ['count', count]];
      rec.push(20, `두 문자열의 알파벳 개수를 세어 비교합니다. 모든 글자의 개수가 같으므로 -1이 아닙니다.`, st, vars());
      let pa = L - 1, pb = L - 1;
      while (pa >= 0) {
        Object.assign(st, { pa, pb });
        if (A[pa] === B[pb]) {
          rec.push(37, `A[${pa}] = ${A[pa]}, B[${pb}] = ${B[pb]}로 같습니다. 이 글자는 옮기지 않고 그대로 두며 둘 다 한 칸 앞으로 갑니다.`, st, vars());
          st.keepA.push(pa); st.keepB.push(pb); pa--; pb--;
        } else {
          count++;
          rec.push(41, `A[${pa}] = ${A[pa]}, B[${pb}] = ${B[pb]}로 다릅니다. A의 이 글자는 앞으로 옮겨야 하므로 횟수를 늘리고(${count}) A만 한 칸 앞으로 갑니다.`, st, vars());
          st.moved.push(pa); pa--;
        }
      }
      Object.assign(st, { pa: null, pb: null });
      rec.push(45, `A를 다 보았습니다. 옮겨야 하는 글자는 ${st.moved.map(i => A[i]).join(', ')}로 ${count}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 46, OX = 40;
      let o = '';
      [['A', A, s.pa, s.keepA, s.moved], ['B', B, s.pb, s.keepB, []]].forEach(([nm, str, p, keep, mv], r) => {
        const y = 14 + r * 84;
        o += `<text class="cap" x="8" y="${y + 28}">${nm}</text>`;
        for (let i = 0; i < L; i++) {
          const cls = i === p ? 'cur' : keep.includes(i) ? 'path' : mv.includes(i) ? 'dead' : '';
          o += `<g class="ac ${cls}"><rect x="${OX + i * S + 1.5}" y="${y}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${OX + i * S + S / 2}" y="${y + S / 2 + 4}" text-anchor="middle">${str[i]}</text></g><text class="cn" x="${OX + i * S + S / 2}" y="${y + S + 12}" text-anchor="middle">${i}</text>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${OX + L * S + 10} 190" role="img" aria-label="두 문자열">${o}</svg>`;
    },
  };
}
