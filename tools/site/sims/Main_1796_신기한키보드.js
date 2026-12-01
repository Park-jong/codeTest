// ───────── 1796 신기한 키보드 ─────────
{
  const S = 'cabac', N = S.length;

  SIMS['Main_1796_신기한키보드'] = {
    summary: `LCD에 문자열이 있고 커서는 맨 왼쪽에 있습니다. 왼쪽·오른쪽 키로 커서를 한 칸씩 옮기고, 엔터로 커서 위치 글자를 출력하면 그 칸은 빈칸이 됩니다. 모든 글자를 알파벳 순서로 출력할 때 키를 누르는 최소 횟수를 구합니다.`,
    idea: `같은 글자는 한꺼번에 출력해야 하고, 그 글자들이 놓인 가장 왼쪽(min)과 가장 오른쪽(max) 사이를 한 번은 훑어야 합니다. 그래서 글자 하나를 끝냈을 때 커서는 min이나 max 둘 중 하나에 있으면 충분합니다. dp[글자 단계][커서 위치]로, 지금 위치에서 min 쪽으로 갔다가 max까지 훑거나 그 반대로 가는 비용 + 엔터 횟수를 더해 갑니다.`,
    input: S,
    output: '15',
    inputNote: `"cabac"를 a, a, b, c, c 순서로 출력해야 합니다. a는 1·3번 칸, b는 2번 칸, c는 0·4번 칸에 있습니다.`,
    ranges: [[16, 56]],
    legend: [['cur', '이번 글자가 있는 칸'], ['path', '이번 단계 dp 값 (커서가 그 자리에서 끝남)'], ['vis', '이전 단계 dp 값']],
    gen() {
      const letters = [...new Set([...S].sort())];
      const INF = Infinity;
      let dp = Array(N).fill(INF); dp[0] = 0;
      const st = { rows: [{ label: '시작', dp: dp.slice() }], letter: null, lo: -1, hi: -1 };
      const rec = recorder();
      const vars = () => [['단계', st.letter ?? '시작']];
      rec.push(25, `커서는 0번 칸에서 시작하고 아직 누른 키는 없습니다.`, st, vars());
      for (const ch of letters) {
        const pos = [...S].map((c, j) => c === ch ? j : -1).filter(j => j >= 0), lo = Math.min(...pos), hi = Math.max(...pos), cnt = pos.length;
        const nd = Array(N).fill(INF), notes = [];
        dp.forEach((v, j) => {
          if (v === INF) return;
          const a = v + Math.abs(j - lo) + (hi - lo) + cnt, b = v + Math.abs(j - hi) + (hi - lo) + cnt;
          if (a < nd[hi]) nd[hi] = a; if (b < nd[lo]) nd[lo] = b;
          notes.push(`${j}번에서 ${lo}→${hi}로 훑으면 ${a}${lo !== hi ? `, ${hi}→${lo}로 훑으면 ${b}` : ''}`);
        });
        dp = nd;
        st.rows.push({ label: `${ch} 끝`, dp: dp.slice() }); st.letter = ch; st.lo = lo; st.hi = hi;
        rec.push(40, `'${ch}' ${cnt}개(${pos.join(', ')}번 칸): ${notes.join(' / ')}. 엔터 ${cnt}번 포함.`, st, vars());
      }
      st.lo = st.hi = -1;
      const res = Math.min(...dp);
      rec.push(53, `마지막 단계의 최솟값 ${J(res, '이/가')} 답이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S2 = 56, X0 = 70;
      let o = '';
      [...S].forEach((c, j) => { o += `<g class="ac ${j >= s.lo && j <= s.hi && S[j] === s.letter ? 'cur' : j >= s.lo && j <= s.hi ? 'fresh' : ''}"><rect x="${X0 + j * S2 + 3}" y="20" width="${S2 - 6}" height="40" rx="6"/><text x="${X0 + j * S2 + S2 / 2}" y="46" text-anchor="middle">${c}</text></g><text class="cn" x="${X0 + j * S2 + S2 / 2}" y="14" text-anchor="middle">${j}</text>`; });
      s.rows.forEach((r, q) => {
        const y = 76 + q * 38, last = q === s.rows.length - 1;
        o += `<text class="cn" x="4" y="${y + 22}">${r.label}</text>`;
        r.dp.forEach((v, j) => { if (v !== Infinity) o += `<g class="ac ${last && s.letter ? 'path' : 'vis'}"><rect x="${X0 + j * S2 + 3}" y="${y}" width="${S2 - 6}" height="32" rx="6"/><text x="${X0 + j * S2 + S2 / 2}" y="${y + 22}" text-anchor="middle" style="font-size:14px">${v}</text></g>`; });
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * S2 + 8} ${80 + s.rows.length * 38}" role="img" aria-label="문자열과 단계별 dp">${o}</svg>`;
    },
  };
}
