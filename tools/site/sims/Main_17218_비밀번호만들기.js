// ───────── 17218 비밀번호 만들기 ─────────
{
  const A = 'BANANA', B = 'ANTENNA', N = A.length, M = B.length;

  SIMS['Main_17218_비밀번호만들기'] = {
    summary: `두 문자열이 주어질 때, 두 문자열에 모두 순서대로 들어 있는 가장 긴 공통 부분 수열(LCS)을 출력합니다(답이 하나뿐인 입력만 주어집니다).`,
    idea: `dp[i][j] = 첫 문자열 앞 i글자와 두 번째 문자열 앞 j글자의 LCS 길이입니다. 두 글자가 같으면 왼쪽 위 + 1, 다르면 왼쪽과 위 중 큰 값입니다. 표를 다 채운 뒤 오른쪽 아래에서 거꾸로 걸어가며, 값이 왼쪽이나 위와 같으면 그쪽으로 옮기고, 둘 다 다르면 그 글자가 LCS에 들어간 것이니 기록하고 왼쪽 위로 갑니다.`,
    input: `${A}\n${B}`,
    output: 'ANNA',
    inputNote: `BANANA와 ANTENNA의 공통 부분 수열 중 가장 긴 것은 ANNA 하나뿐입니다.`,
    ranges: [[16, 51]],
    legend: [['cur', '지금 채우는 줄 / 지금 위치'], ['vis', '채운 칸'], ['pathsoft', '되짚어 온 길'], ['path', 'LCS에 넣은 글자']],
    gen() {
      const dp = Array.from({ length: N + 1 }, () => Array(M + 1).fill(0));
      const st = { dp: dp.map(r => r.slice()), row: 0, pos: null, trail: [], take: [], out: '' };
      const rec = recorder();
      const vars = () => [['찾은 글자', st.out || '-']];
      for (let i = 1; i <= N; i++) {
        for (let j = 1; j <= M; j++) dp[i][j] = A[i - 1] === B[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i][j - 1], dp[i - 1][j]);
        st.dp = dp.map(r => r.slice()); st.row = i;
        const same = [...B].map((c, j) => c === A[i - 1] ? j + 1 : 0).filter(Boolean);
        rec.push(23, `${i}번째 줄('${A[i - 1]}'): ${same.length ? `두 번째 문자열의 ${same.join(', ')}번째 글자와 같아 그 칸은 왼쪽 위 + 1, 나머지는` : '같은 글자가 없어 모두'} 왼쪽과 위 중 큰 값입니다.`, st, vars());
      }
      st.row = 0;
      let i = N, j = M, out = [];
      st.pos = [i, j]; st.trail = [[i, j]];
      rec.push(38, `오른쪽 아래 dp[${N}][${M}] = ${J(dp[N][M], '이/가')} LCS 길이입니다. 여기서부터 거꾸로 되짚습니다.`, st, vars());
      while (i > 0 && j > 0) {
        let msg, line;
        if (dp[i][j] === dp[i][j - 1]) { msg = `왼쪽 값이 같으니(${dp[i][j]}) 왼쪽으로 갑니다.`; j--; line = 41; }
        else if (dp[i][j] === dp[i - 1][j]) { msg = `위쪽 값이 같으니(${dp[i][j]}) 위로 갑니다.`; i--; line = 43; }
        else { out.unshift(A[i - 1]); st.take = [...st.take, [i, j]]; msg = `왼쪽도 위도 더 작으니 '${A[i - 1]}' 글자가 LCS에 들어갑니다. 기록하고 왼쪽 위로 갑니다.`; i--; j--; line = 45; }
        st.pos = [i, j]; st.trail = [...st.trail, [i, j]]; st.out = out.join('');
        rec.push(line, msg, st, vars());
      }
      st.pos = null;
      rec.push(50, `표의 가장자리에 닿았습니다. 모은 글자를 이으면 답은 ${st.out}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 44, X0 = 60, Y0 = 50;
      let o = '';
      [...B].forEach((c, j) => { o += `<text x="${X0 + (j + 1) * S + S / 2}" y="${Y0 - 14}" text-anchor="middle" style="font-size:15px;font-weight:700">${c}</text>`; });
      [...A].forEach((c, i) => { o += `<text x="${X0 - 18}" y="${Y0 + (i + 1) * S + S / 2 + 5}" text-anchor="middle" style="font-size:15px;font-weight:700">${c}</text>`; });
      const filled = (i) => i <= (s.row || (f.line === 23 ? 0 : N));
      s.dp.forEach((r, i) => r.forEach((v, j) => {
        const on = (a) => a.some(([x, y]) => x === i && y === j);
        const cls = s.pos && s.pos[0] === i && s.pos[1] === j ? 'cur' : on(s.take) ? 'path' : on(s.trail) ? 'pathsoft' : s.row && i === s.row && j > 0 ? 'cur' : i && j && filled(i) ? 'vis' : '';
        const show = !i || !j || filled(i);
        o += `<g class="ac ${cls}"><rect x="${X0 + j * S + 2}" y="${Y0 + i * S + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X0 + j * S + S / 2}" y="${Y0 + i * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${show ? v : ''}</text></g>`;
      }));
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + (M + 1) * S + 8} ${Y0 + (N + 1) * S + 6}" role="img" aria-label="LCS dp 표">${o}</svg>`;
    },
  };
}
