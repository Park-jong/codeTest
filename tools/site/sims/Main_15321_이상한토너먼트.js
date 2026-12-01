// ───────── 15321 이상한 토너먼트 ─────────
{
  const P = [40, 10, 60, 30, 50], N = P.length;

  SIMS['Main_15321_이상한토너먼트'] = {
    summary: `참가자 N명이 일렬로 서 있고, 이웃한 두 그룹끼리만 대결하는 토너먼트 대진표를 만듭니다(선이 교차하면 안 됨). 대결에서는 코딩력이 높은 쪽이 이기고, 한 경기의 지루함은 두 사람의 코딩력 차이입니다. 지루함 합의 최솟값을 구합니다.`,
    idea: `구간 DP입니다. 구간 [l, r]의 승자는 그 구간의 최댓값(range)이고, 이 구간의 마지막 경기는 어떤 mid에서 [l, mid]와 [mid+1, r]의 승자끼리 붙는 경기입니다. 그래서 sub[l][r] = min(sub[l][mid] + sub[mid+1][r] + |range[l][mid] - range[mid+1][r]|)이고, 길이가 짧은 구간부터 채웁니다.`,
    input: `${N}\n${P.join('\n')}`,
    output: '80',
    inputNote: `참가자 5명입니다. 작은 사람끼리 먼저 붙이고 강한 60, 50은 마지막에 만나게 하는 것이 유리합니다.`,
    ranges: [[19, 35]],
    legend: [['cur', '지금 채우는 구간 [l, r]'], ['fresh', '가장 좋은 mid로 나눈 두 구간'], ['vis', '채운 구간 (아래 = 구간 승자)']],
    gen() {
      const range = Array.from({ length: N }, () => Array(N).fill(0)), sub = Array.from({ length: N }, () => Array(N).fill(null));
      for (let i = 0; i < N; i++) { range[i][i] = P[i]; sub[i][i] = 0; }
      const rec = recorder();
      const st = { sub: sub.map(r => r.slice()), range: range.map(r => r.slice()), cur: null, parts: [] };
      const vars = () => [['구간', st.cur ? `[${st.cur[0] + 1}, ${st.cur[1] + 1}]` : '-'], ['sub', st.cur ? sub[st.cur[0]][st.cur[1]] : '-']];
      rec.push(24, `혼자인 구간은 경기가 없어 지루함 0이고 승자는 자기 자신입니다. 표의 (l, r) 칸이 l~r번째 참가자 구간입니다.`, st, vars());
      for (let len = 1; len < N; len++) {
        for (let l = 0, r = len; r < N; l++, r++) {
          let best = Infinity, bm = -1;
          const tries = [];
          for (let mid = l; mid < r; mid++) {
            range[l][r] = Math.max(range[l][mid], range[mid + 1][r]);
            const v = sub[l][mid] + sub[mid + 1][r] + Math.abs(range[l][mid] - range[mid + 1][r]);
            tries.push(`mid ${mid + 1}: ${sub[l][mid]} + ${sub[mid + 1][r]} + |${range[l][mid]} - ${range[mid + 1][r]}| = ${v}`);
            if (v < best) { best = v; bm = mid; }
          }
          sub[l][r] = best;
          Object.assign(st, { sub: sub.map(x => x.slice()), range: range.map(x => x.slice()), cur: [l, r], parts: [[l, bm], [bm + 1, r]] });
          rec.push(31, `구간 [${l + 1}, ${r + 1}](${P.slice(l, r + 1).join(', ')}): ${tries.length > 1 ? tries.join(' / ') : tries[0]}. ${tries.length > 1 ? '가장 작은 ' : '나누는 방법이 하나뿐이라 '}${J(best, '을/를')} 저장합니다.`, st, vars());
        }
      }
      Object.assign(st, { cur: null, parts: [] });
      rec.push(35, `전체 구간 [1, ${N}]의 값 ${sub[0][N - 1]}이 지루함 합의 최솟값이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 64, OX = 36, OY = 40;
      const inner = gridSvg(N, N, k => {
        const r = Math.floor(k / N), c = k % N;
        if (c < r) return { cls: 'blank', t: '' };
        const is = p => p && p[0] === r && p[1] === c;
        const cls = is(s.cur) ? 'cur' : s.parts.some(is) ? 'fresh' : s.sub[r][c] != null ? 'vis' : '';
        return { cls, t: s.sub[r][c] ?? '', sub: s.sub[r][c] != null ? `승 ${s.range[r][c]}` : null };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / N));
      let lab = `<text class="cap" x="${OX}" y="14" style="font-size:13px">r →  (위: 참가자 코딩력)</text>`;
      for (let c = 0; c < N; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${c + 1} (${P[c]})</text>`;
      for (let r = 0; r < N; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">l=${r + 1}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + N * cs + 16} ${OY + N * cs + 12}" role="img" aria-label="구간 DP 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
