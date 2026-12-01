// ───────── 20047 동전 옮기기 ─────────
{
  const S = 'oxxoxo', T = 'xoxoox', I = 1, J2 = 4, N = S.length;

  SIMS['Main_20047_동전옮기기'] = {
    summary: `100원(o)과 10원(x) 동전이 한 줄로 놓여 있습니다. 정해진 두 동전(i, j번째)을 순서는 유지한 채 아무 곳으로나 옮기고 나머지 동전 순서는 그대로 둘 때, 한 번에 S를 T로 바꿀 수 있는지 판단합니다.`,
    idea: `옮길 두 동전 a, b를 빼면 나머지 동전 R의 순서는 바뀌지 않습니다. 그러니 T가 "R 사이사이에 a, b를 순서대로 끼워 넣은 문자열"인지 확인하면 됩니다. dp[i][k] = T의 앞 i글자를 a, b 중 앞의 k개와 R의 앞 i-k개로 만들 수 있는지로 두고, 다음 글자를 R에서 가져오거나 a·b에서 가져옵니다.`,
    input: `${N}\n${S}\n${T}\n${I} ${J2}`,
    output: 'YES',
    inputNote: `${I}번째와 ${J2}번째 x를 빼면 나머지는 "oxoo"입니다. 첫 x를 맨 앞으로, 둘째 x를 맨 뒤로 보내면 T가 됩니다.`,
    ranges: [[21, 53]],
    legend: [['path', '만들 수 있음 (true)'], ['cur', '지금 채우는 열'], ['dep', '옮길 두 동전']],
    gen() {
      const R = [...S].filter((_, k) => k !== I && k !== J2), a = S[I], b = S[J2];
      const sc = [...R, a, b];
      const dp = Array.from({ length: N + 1 }, () => [false, false, false]); dp[0][0] = true;
      const st = { dp: dp.map(r => r.slice()), i: 0, R };
      const rec = recorder();
      const vars = () => [['T의 앞 글자 수', st.i]];
      rec.push(32, `옮길 동전 '${a}'(${I}번째)와 '${b}'(${J2}번째)를 빼고 남은 순서는 "${R.join('')}"입니다.`, st, vars());
      for (let i = 1; i <= N; i++) {
        const t = T[i - 1], why = [];
        if (i <= N - 2 && dp[i - 1][0] && sc[i - 1] === t) { dp[i][0] = true; why.push(`R만으로 ${i}글자`); }
        if (i <= N - 1 && ((dp[i - 1][0] && a === t) || (i > 1 && dp[i - 1][1] && sc[i - 2] === t))) { dp[i][1] = true; why.push(`a를 쓰고 ${i}글자`); }
        if ((dp[i - 1][1] && b === t) || (i > 2 && dp[i - 1][2] && sc[i - 3] === t)) { dp[i][2] = true; why.push(`a, b를 다 쓰고 ${i}글자`); }
        st.dp = dp.map(r => r.slice()); st.i = i;
        rec.push(i <= 1 ? 37 : 46, `T의 ${i}번째 글자 '${t}': ${why.length ? why.join(', ') + '를 만들 수 있습니다' : '어떤 방법으로도 이어 만들 수 없습니다'}.`, st, vars());
      }
      rec.push(52, `dp[${N}][2]가 ${dp[N][2]}라서 ${dp[N][2] ? 'YES' : 'NO'}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S2 = 50, X0 = 110;
      let o = `<text class="cap" x="4" y="22" style="font-size:13px">S</text><text class="cap" x="4" y="64" style="font-size:13px">남은 R</text>`;
      [...S].forEach((c, k) => { o += `<g class="ac ${k === I || k === J2 ? 'dep' : ''}"><rect x="${X0 + k * S2 + 3}" y="4" width="${S2 - 6}" height="28" rx="5"/><text x="${X0 + k * S2 + S2 / 2}" y="23" text-anchor="middle" style="font-size:14px">${c}</text></g>`; });
      s.R.forEach((c, k) => { o += `<g class="ac"><rect x="${X0 + k * S2 + 3}" y="46" width="${S2 - 6}" height="28" rx="5"/><text x="${X0 + k * S2 + S2 / 2}" y="65" text-anchor="middle" style="font-size:14px">${c}</text></g>`; });
      const Y = 100;
      o += `<text class="cn" x="4" y="${Y + 14}">T</text>`;
      for (let i = 0; i <= N; i++) o += `<text class="cn" x="${X0 + i * S2 + S2 / 2}" y="${Y + 14}" text-anchor="middle">${i ? T[i - 1] : '·'}</text>`;
      ['a·b 0개', 'a만 씀', 'a, b 씀'].forEach((lb, k) => {
        const y = Y + 22 + k * 40;
        o += `<text class="cn" x="4" y="${y + 24}">${lb}</text>`;
        for (let i = 0; i <= N; i++) { const v = s.dp[i][k]; o += `<g class="ac ${i === s.i && i > 0 ? (v ? 'cur' : 'fresh') : v ? 'path' : i <= s.i ? '' : 'blank'}"><rect x="${X0 + i * S2 + 3}" y="${y}" width="${S2 - 6}" height="34" rx="5"/><text x="${X0 + i * S2 + S2 / 2}" y="${y + 23}" text-anchor="middle" style="font-size:13px">${i <= s.i ? (v ? 'T' : 'F') : ''}</text></g>`; }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + (N + 1) * S2 + 8} ${Y + 22 + 3 * 40 + 4}" role="img" aria-label="동전과 dp 표">${o}</svg>`;
    },
  };
}
