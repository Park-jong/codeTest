// ───────── 20210 파일 탐색기 ─────────
{
  const STRS = ['img12', 'img2', 'IMG2', 'img002', 'img2a', '1img'];
  const isD = c => c >= '0' && c <= '9';
  const units = s => { const u = []; let cur = s[0]; for (let i = 1; i < s.length; i++) { if (isD(s[i]) !== isD(s[i - 1])) { u.push(cur); cur = ''; } cur += s[i]; } u.push(cur); return u; };
  // 풀이의 compareTo와 같은 순서로 비교하고, 무엇으로 결정됐는지(단위 위치, 이유, 코드 줄)를 함께 돌려준다
  function cmp(a, b) {
    const A = units(a), B = units(b);
    for (let i = 0; i < A.length && i < B.length; i++) {
      const x = A[i], y = B[i], dx = isD(x[0]), dy = isD(y[0]);
      if (dx && dy) {
        const vx = BigInt(x), vy = BigInt(y);
        if (vx !== vy) return { r: vx < vy ? -1 : 1, i, line: 71, why: `숫자 ${J(x, "과/와")} ${J(y, "을/를")} 값으로 비교` };
        if (x.length !== y.length) return { r: x.length < y.length ? -1 : 1, i, line: 73, why: `값은 같고 앞의 0이 적은 ${J(x.length < y.length ? x : y, "이/가")} 앞` };
      } else if (!dx && !dy) {
        if (x === y) continue;
        for (let j = 0; j < x.length && j < y.length; j++) {
          if (x[j] === y[j]) continue;
          if (x[j].toLowerCase() === y[j].toLowerCase()) return { r: x[j] === x[j].toLowerCase() ? 1 : -1, i, line: 82, why: `'${x[j]}'와 '${y[j]}'는 같은 글자라 대문자가 앞` };
          return { r: x[j].toLowerCase() < y[j].toLowerCase() ? -1 : 1, i, line: 84, why: `글자 '${x[j]}'와 '${y[j]}'를 알파벳 순으로 비교` };
        }
        return { r: x.length < y.length ? -1 : 1, i, line: 86, why: `한쪽 글자 묶음이 다른 쪽의 앞부분이라 짧은 쪽이 앞` };
      } else return { r: a < b ? -1 : 1, i, line: 91, why: `숫자와 글자가 만나 원래 문자열로 비교하면 숫자가 앞` };
    }
    return { r: a < b ? -1 : a > b ? 1 : 0, i: -1, line: 91, why: `겹치는 단위가 모두 같아서 원래 문자열로 비교하면 짧은 쪽이 앞` };
  }

  SIMS['Main_20210_파일탐색기'] = {
    summary: `문자열을 윈도우 파일 탐색기처럼 정렬합니다. 이어진 숫자는 한 덩어리로 보고 값으로 비교하며(값이 같으면 앞의 0이 적은 쪽이 앞), 숫자가 글자보다 앞이고, 글자는 AaBb…Zz 순서입니다.`,
    idea: `각 문자열을 숫자 덩어리와 글자 덩어리로 잘라 두고, 앞에서부터 덩어리끼리 비교하는 compareTo를 만들어 정렬합니다. 숫자는 2^63을 넘을 수 있어 BigInteger로 비교하고, 숫자와 글자가 만나거나 겹치는 덩어리가 모두 같으면 원래 문자열 비교로 넘깁니다.`,
    input: `${STRS.length}\n${STRS.join('\n')}`,
    output: '1img\nIMG2\nimg2\nimg2a\nimg002\nimg12',
    inputNote: `숫자 크기(2와 12), 앞의 0(2와 002), 대소문자(IMG와 img), 뒤에 글자가 더 붙은 경우(img2와 img2a)를 한 번에 볼 수 있게 골랐습니다.`,
    ranges: [[23, 34], [41, 91]],
    legend: [['vis', '숫자 덩어리'], ['cur', '순서를 정한 덩어리'], ['fresh', '비교 중인 두 문자열']],
    gen() {
      const st = { rows: STRS.map(s => ({ s, u: null })), pair: [], at: -1, sorted: false };
      const rec = recorder();
      const vars = () => [['정렬', st.sorted ? '끝남' : '전']];
      st.rows.forEach((r, k) => { r.u = units(r.s); rec.push(55, `"${r.s}"를 숫자와 글자가 바뀌는 곳에서 잘라 ${r.u.map(x => `[${x}]`).join(' ')}로 나눕니다.`, st, vars()); });
      const order = [...STRS].sort((a, b) => cmp(a, b).r);
      st.rows = order.map(s => ({ s, u: units(s) })); st.sorted = true;
      rec.push(28, `compareTo로 정렬하면 ${order.join(', ')} 순서가 됩니다. 이웃한 두 문자열을 비교해 왜 이 순서인지 봅니다.`, st, vars());
      for (let k = 0; k + 1 < order.length; k++) {
        const c = cmp(order[k], order[k + 1]);
        st.pair = [k, k + 1]; st.at = c.i;
        rec.push(c.line, `"${order[k]}" vs "${order[k + 1]}": ${c.i >= 0 ? `${c.i + 1}번째 덩어리에서 ` : ''}${c.why}.`, st, vars());
      }
      st.pair = []; st.at = -1;
      rec.push(32, `정렬한 순서대로 출력하며, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, H = 44, CW = 15;
      let o = `<text class="cap" x="4" y="18">${s.sorted ? '정렬한 뒤' : '입력 순서'}</text>`;
      s.rows.forEach((r, k) => {
        const y = 30 + k * H, on = s.pair.includes(k);
        o += `<g class="ac ${on ? 'fresh' : ''}"><rect x="4" y="${y}" width="120" height="${H - 8}" rx="7"/><text x="64" y="${y + 23}" text-anchor="middle" style="font-size:14px">${r.s}</text></g>`;
        let x = 140;
        (r.u || []).forEach((u, i) => {
          const w = Math.max(28, u.length * CW + 12), cls = on && i === s.at ? 'cur' : isD(u[0]) ? 'vis' : '';
          o += `<g class="ac ${cls}"><rect x="${x}" y="${y + 3}" width="${w}" height="${H - 14}" rx="6"/><text x="${x + w / 2}" y="${y + 23}" text-anchor="middle" style="font-size:14px">${u}</text></g>`;
          x += w + 6;
        });
      });
      return `<svg class="anim-svg" viewBox="0 0 420 ${30 + s.rows.length * H}" role="img" aria-label="문자열과 덩어리">${o}</svg>`;
    },
  };
}
