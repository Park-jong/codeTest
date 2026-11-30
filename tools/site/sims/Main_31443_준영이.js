// ───────── 31443 준영이 ─────────
{
  const N = 5, M = 4; // 가로 N, 세로 M

  SIMS['Main_31443_준영이'] = {
    summary: `가로 N, 세로 M인 초코바를 직사각형 조각들로 원하는 만큼 쪼갭니다(각 변은 정수). 남은 조각들의 넓이를 모두 곱한 값이 최대가 되도록 할 때 그 값을 구합니다.`,
    idea: `넓이의 합이 정해져 있을 때 곱을 크게 하려면 조각을 넓이 3 위주로(나머지는 2로) 나누는 것이 가장 좋습니다(4는 2×2와 같음). 그래서 긴 변을 따라 줄마다 1×3 조각을 최대한 깔고, 남은 (긴 변 % 3) × 짧은 변 영역은 같은 방법으로 다시 나눕니다. 한 줄짜리(짧은 변 1)는 길이를 3으로 나눈 나머지에 따라 마지막을 2 또는 2·2로 맞춥니다.`,
    input: `${N} ${M}`,
    output: '1458',
    inputNote: `가로 5, 세로 4인 초코바. 넓이 20 = 3 × 6 + 2라서 최대 기쁨은 3⁶ × 2 = 1458입니다.`,
    ranges: [[19, 59]],
    legend: [['path', '이번 단계에 잘라 낸 조각'], ['vis', '이미 잘라 둔 조각'], ['dep', '다음에 나눌 남은 영역']],
    gen() {
      const st = { pieces: [], fresh: [], rest: null, product: 1 };
      const rec = recorder();
      const vars = () => [['조각 넓이', st.pieces.map(p => p.w * p.h).join(' × ') || '-'], ['곱', st.product]];
      const add = (x, y, w, h) => { const p = { x, y, w, h }; st.pieces.push(p); st.fresh.push(p); st.product *= w * h; };
      rec.push(20, `가로 ${N}, 세로 ${M}인 초코바 하나에서 시작합니다.`, st, vars());
      // 영역 (x, y, w, h)을 풀이와 같은 순서로 나눈다
      const solve = (x, y, w, h) => {
        const mx = Math.max(w, h), mn = Math.min(w, h), horiz = w >= h; // 긴 변이 가로인가
        st.fresh = []; st.rest = null;
        if (mn === 0) return;
        if (mx === 1 || mx === 2) {
          add(x, y, w, h);
          rec.push(mx === 1 ? 23 : 24, `${w}×${h} 영역은 더 쪼개도 곱이 커지지 않으니 통째로 한 조각(넓이 ${w * h})으로 둡니다.`, st, vars());
          return;
        }
        if (mn === 1) {
          const c = Math.floor(mx / 3), r = mx % 3, lens = r === 0 ? Array(c).fill(3) : r === 1 ? [...Array(c - 1).fill(3), 2, 2] : [...Array(c).fill(3), 2];
          let off = 0;
          for (const L of lens) { horiz ? add(x + off, y, L, 1) : add(x, y + off, 1, L); off += L; }
          rec.push(r === 0 ? 30 : r === 1 ? 39 : 46, `한 줄(길이 ${mx})은 3씩 자르고 ${r === 0 ? '딱 나누어떨어집니다' : r === 1 ? '남는 1은 3 하나와 합쳐 2 + 2로 만듭니다 (3×1보다 2×2가 큼)' : '남는 2는 한 조각으로 둡니다'}: ${lens.join(' + ')}.`, st, vars());
          return;
        }
        const c = Math.floor(mx / 3);
        for (let line = 0; line < mn; line++) for (let k = 0; k < c; k++) horiz ? add(x + k * 3, y + line, 3, 1) : add(x + line, y + k * 3, 1, 3);
        const rw = horiz ? w - c * 3 : w, rh = horiz ? h : h - c * 3, rx = horiz ? x + c * 3 : x, ry = horiz ? y : y + c * 3;
        st.rest = rw && rh ? { x: rx, y: ry, w: rw, h: rh } : null;
        rec.push(56, `긴 변(${mx})을 따라 짧은 변 ${mn}줄마다 1×3 조각을 ${c}개씩, 모두 ${mn * c}개 잘라 냅니다. 곱에 3^${mn * c}이 붙습니다.${st.rest ? ` 남은 ${rw}×${rh} 영역은 같은 방법으로 다시 나눕니다 (재귀 호출).` : ''}`, st, vars());
        if (st.rest) { const r = st.rest; solve(r.x, r.y, r.w, r.h); }
      };
      solve(0, 0, N, M);
      st.fresh = []; st.rest = null;
      rec.push(59, `조각 넓이를 모두 곱하면 ${st.pieces.map(p => p.w * p.h).join(' × ')} = ${st.product}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 64, O = 24;
      let o = `<g class="ac blank"><rect x="${O}" y="${O}" width="${N * U}" height="${M * U}" rx="4"/></g>`;
      for (const p of s.pieces) {
        const fresh = s.fresh.some(q => q.x === p.x && q.y === p.y);
        o += `<g class="ac ${fresh ? 'path' : 'vis'}"><rect x="${O + p.x * U + 3}" y="${O + p.y * U + 3}" width="${p.w * U - 6}" height="${p.h * U - 6}" rx="8"/><text x="${O + (p.x + p.w / 2) * U}" y="${O + (p.y + p.h / 2) * U + 5}" text-anchor="middle">${p.w * p.h}</text></g>`;
      }
      if (s.rest) o += `<g class="ac dep"><rect x="${O + s.rest.x * U + 3}" y="${O + s.rest.y * U + 3}" width="${s.rest.w * U - 6}" height="${s.rest.h * U - 6}" rx="8"/><text x="${O + (s.rest.x + s.rest.w / 2) * U}" y="${O + (s.rest.y + s.rest.h / 2) * U + 5}" text-anchor="middle" style="font-size:12px">${s.rest.w}×${s.rest.h}</text></g>`;
      for (let k = 0; k <= N; k++) o += `<text class="cn" x="${O + k * U}" y="${O - 8}" text-anchor="middle">${k}</text>`;
      for (let k = 0; k <= M; k++) o += `<text class="cn" x="${O - 10}" y="${O + k * U + 4}" text-anchor="middle">${k}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + N * U} ${O * 2 + M * U}" style="max-width:${(O * 2 + N * U) * 1.2}px" role="img" aria-label="초코바 조각">${o}</svg>`;
    },
  };
}
