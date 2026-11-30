// ───────── 보물 찾기 ─────────
{
  const D = [2, 5, 1, 3, 4, 1], W = D.length, TREASURE = 5, MONEY = 8;
  const rng = (l, r) => l === r ? `${l + 1}열` : `${l + 1}~${r + 1}열`;

  SIMS['Solution_보물찾기'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/468378',
    summary: `열마다 파는 비용(깊이)이 다르고, 한 열을 파면 보물이 그 열에 있는지, 아니면 왼쪽인지 오른쪽인지 알려 줍니다. 보물이 어디 있든 money 안에서 반드시 찾아내는 전략으로 excavate를 호출해 보물이 있는 열을 반환합니다.`,
    idea: `dp[l][r] = 보물이 l~r열 중 어디에 있어도 반드시 찾는 데 드는 최소 비용입니다. 구간 안의 한 열 p를 먼저 파면, 최악의 경우는 depth[p] + max(왼쪽 구간 비용, 오른쪽 구간 비용)입니다. 짧은 구간부터 채우며 가장 싼 p를 choice에 적어 두고, 실제로 팔 때는 choice를 따라 구간을 좁힙니다.`,
    call: `new Solution_보물찾기().solution(new int[]{${D.join(', ')}}, ${MONEY}, x -> Integer.compare(${TREASURE}, x))`,
    input: `depth = [${D.join(', ')}]\nmoney = ${MONEY}\n(보물은 ${TREASURE}열에 있음)`,
    output: String(TREASURE),
    inputNote: `excavate는 보물 열보다 작은 열을 받으면 1(오른쪽), 큰 열을 받으면 -1(왼쪽), 같으면 0을 돌려줍니다. 어디에 있어도 찾는 최소 비용이 8이라 money를 8로 두었습니다.`,
    ranges: [[5, 41]],
    legend: [['cur', '지금 채우는 구간'], ['dep', '참고한 왼쪽·오른쪽 구간'], ['path', '파는 열 / 남은 구간']],
    gen() {
      const dp = Array.from({ length: W }, () => Array(W).fill(null)), choice = Array.from({ length: W }, () => Array(W).fill(null));
      for (let i = 0; i < W; i++) { dp[i][i] = D[i]; choice[i][i] = i; }
      const st = { dp, choice, cell: null, refs: [], dig: null, lr: null, cost: 0 };
      const rec = recorder();
      const vars = () => [['dp[1][6]', dp[0][W - 1] ?? '-'], ['쓴 비용', st.cost]];
      rec.push(11, `한 열짜리 구간은 그 열을 파면 끝이라 dp[i][i] = depth[i]입니다.`, st, vars());
      for (let size = 1; size < W; size++) for (let l = 0, r = size; r < W; l++, r++) {
        let best = Infinity, bp = -1, bl = 0, br = 0;
        for (let p = l; p <= r; p++) { const a = l < p ? dp[l][p - 1] : 0, b = p < r ? dp[p + 1][r] : 0, c = D[p] + Math.max(a, b); if (c < best) { best = c; bp = p; bl = a; br = b; } }
        dp[l][r] = best; choice[l][r] = bp; st.cell = [l, r];
        st.refs = [bp > l ? [l, bp - 1] : null, bp < r ? [bp + 1, r] : null].filter(Boolean);
        rec.push(22, `${rng(l, r)}: ${bp + 1}열을 먼저 파는 게 가장 쌉니다. ${D[bp]} + max(${bl}, ${br}) = ${best}.`, st, vars());
      }
      st.cell = null; st.refs = [];
      let l = 0, r = W - 1;
      while (l <= r) {
        const p = choice[l][r], res = Math.sign(TREASURE - (p + 1));
        st.cost += D[p]; st.dig = p; st.lr = [l, r];
        if (res === 0) { rec.push(34, `${rng(l, r)}에서 choice대로 ${p + 1}열을 팝니다(비용 ${D[p]}). 보물이 나왔습니다! 총비용 ${st.cost} ≤ ${MONEY}, ${J(p + 1, '을/를')} 반환하고 실제 실행 결과와 같습니다.`, st, vars()); break; }
        rec.push(res < 0 ? 36 : 38, `${rng(l, r)}에서 choice대로 ${p + 1}열을 팝니다(비용 ${D[p]}). 보물은 ${res < 0 ? '왼쪽' : '오른쪽'}에 있다고 알려 줍니다.`, st, vars());
        if (res < 0) r = p - 1; else l = p + 1;
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52, X0 = 56, BY = 66;
      let o = `<text class="cap" x="4" y="16">열별 깊이</text>`;
      for (let i = 0; i < W; i++) {
        const x = X0 + i * S, h = D[i] * 10, inLR = s.lr && i >= s.lr[0] && i <= s.lr[1];
        o += `<g class="ac ${s.dig === i ? 'path' : inLR ? 'pathsoft' : s.lr ? 'blank' : ''}"><rect x="${x + 6}" y="${BY - h}" width="${S - 12}" height="${h}" rx="4"/></g><text class="cn" x="${x + S / 2}" y="${BY + 14}" text-anchor="middle">${i + 1}열 (${D[i]})</text>`;
      }
      const TY = BY + 40;
      o += `<text class="cap" x="4" y="${TY + 4}">dp</text>`;
      for (let a = 0; a < W; a++) {
        o += `<text class="cn" x="${X0 - 14}" y="${TY + 18 + a * S + S / 2}" text-anchor="middle">${a + 1}</text>`;
        for (let b = a; b < W; b++) {
          const x = X0 + b * S, y = TY + 18 + a * S, v = s.dp[a][b];
          const cur = s.cell && s.cell[0] === a && s.cell[1] === b, ref = s.refs.some(([p, q]) => p === a && q === b), lr = s.lr && s.lr[0] === a && s.lr[1] === b;
          o += `<g class="ac ${cur ? 'cur' : ref ? 'dep' : lr ? 'path' : v == null ? 'blank' : ''}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${x + S / 2}" y="${y + S / 2 + 2}" text-anchor="middle">${v ?? ''}</text>${v != null ? `<text class="cn" x="${x + S - 7}" y="${y + S - 7}" text-anchor="end" style="font-size:10px">${s.choice[a][b] + 1}열</text>` : ''}</g>`;
        }
      }
      for (let b = 0; b < W; b++) o += `<text class="cn" x="${X0 + b * S + S / 2}" y="${TY + 12}" text-anchor="middle">${b + 1}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + W * S + 8} ${TY + 22 + W * S}" role="img" aria-label="깊이와 구간 dp 표">${o}</svg>`;
    },
  };
}
