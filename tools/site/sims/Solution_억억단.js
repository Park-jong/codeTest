// ───────── 억억단을 외우자 ─────────
{
  const E = 10, STARTS = [1, 5, 9];

  SIMS['Solution_억억단'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/138475',
    summary: `억억단(1억×1억 곱셈표)에서 e 이하의 수가 몇 번 나오는지를 기준으로, 각 s마다 s 이상 e 이하인 수 중 가장 많이 나오는 수(같으면 작은 수)를 구합니다.`,
    idea: `어떤 수가 곱셈표에 나오는 횟수는 약수의 개수와 같습니다. i의 배수마다 1씩 더해 약수 개수를 한 번에 세고, e부터 거꾸로 내려오며 "i 이상에서 가장 많이 나오는 수"를 미리 채워 두면 각 질문은 바로 답할 수 있습니다.`,
    call: `new Solution_억억단().solution(${E}, new int[]{${STARTS.join(', ')}})`,
    input: `e = ${E}\nstarts = [${STARTS.join(', ')}]`,
    output: '[6, 6, 10]',
    inputNote: `e = 10이면 6, 8, 10이 4번씩 나와 가장 많습니다. 시작점에 따라 답이 6이 되기도, 10이 되기도 합니다.`,
    ranges: [[2, 19]],
    legend: [['cur', '지금 보는 수'], ['fresh', '1 늘어난 칸 · 비교하는 칸'], ['path', '답으로 고른 칸']],
    gen() {
      const count = Array(E + 1).fill(0), num = Array(E + 1).fill(null), answer = [];
      const st = { count, num, i: 0, row: 'count', fresh: [], pick: -1, answer, q: -1 };
      const rec = recorder();
      const vars = () => [['i', st.i || '-'], ['answer', `[${answer.join(', ')}]`]];
      rec.push(3, `count[k]에 k가 곱셈표에 나오는 횟수(약수의 개수)를 셉니다.`, st, vars());
      for (let i = 1; i <= E; i++) {
        st.i = i; st.fresh = [];
        for (let j = 1; j <= Math.floor(E / i); j++) { count[i * j]++; st.fresh.push(i * j); }
        rec.push(6, `i = ${i}: ${i}의 배수 ${st.fresh.join(', ')}에 1씩 더합니다. ${J(i, '은/는')} 이 수들의 약수입니다.`, st, vars());
      }
      st.fresh = []; st.row = 'num'; num[E] = E; st.i = E;
      rec.push(10, `num[i] = i 이상 e 이하에서 가장 많이 나오는 수. 맨 끝 num[${E}]는 ${E} 자신입니다.`, st, vars());
      for (let i = E - 1; i > 0; i--) {
        st.i = i; const nx = num[i + 1], keep = count[i] >= count[nx];
        num[i] = keep ? i : nx;
        rec.push(12, keep ? `count[${i}] = ${count[i]} ≥ count[${nx}] = ${count[nx]}이라 같거나 많으니 더 작은 ${J(i, '을/를')} 고릅니다.` : `count[${i}] = ${count[i]} < count[${nx}] = ${count[nx]}이라 num[${i + 1}] = ${J(nx, '을/를')} 그대로 씁니다.`, st, vars());
      }
      st.row = 'ans'; st.i = 0;
      STARTS.forEach((s, k) => {
        st.q = k; st.pick = s; answer.push(num[s]);
        rec.push(16, `s = ${s}: num[${s}] = ${num[s]}. ${s}~${E}에서 ${J(num[s], '이/가')} ${count[num[s]]}번으로 가장 많이 나옵니다.`, st, vars());
      });
      st.q = -1; st.pick = -1;
      rec.push(18, `반환값 [${answer.join(', ')}]이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 44, LX = 64, W = LX + E * S + 8;
      let o = '';
      for (let k = 1; k <= E; k++) o += `<text class="cn" x="${LX + (k - 1) * S + S / 2}" y="16" text-anchor="middle">${k}</text>`;
      const row = (y, name, vals, cls) => {
        o += `<text class="cap" x="4" y="${y + 26}">${name}</text>`;
        for (let k = 1; k <= E; k++) o += `<g class="ac ${cls(k)}"><rect x="${LX + (k - 1) * S + 1.5}" y="${y}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${LX + (k - 1) * S + S / 2}" y="${y + S / 2 + 3}" text-anchor="middle">${vals[k] ?? ''}</text></g>`;
      };
      row(24, 'count', s.count, k => s.row === 'count' ? (k === s.i ? 'cur' : s.fresh.includes(k) ? 'fresh' : '') : s.row === 'num' && s.num[s.i] === k ? 'path' : s.row === 'ans' && s.pick > 0 && s.num[s.pick] === k ? 'path' : '');
      row(84, 'num', s.num, k => s.row === 'num' && k === s.i ? 'cur' : s.row === 'num' && k === s.i + 1 ? 'fresh' : s.row === 'ans' && k === s.pick ? 'cur' : s.num[k] == null ? 'blank' : '');
      if (s.row === 'ans' || s.answer.length) o += `<text class="cap" x="4" y="164">starts = [${STARTS.join(', ')}] → answer = [${s.answer.join(', ')}]</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${W} 176" role="img" aria-label="약수 개수와 구간 최댓값 배열">${o}</svg>`;
    },
  };
}
