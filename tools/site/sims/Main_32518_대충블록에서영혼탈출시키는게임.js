// ───────── 32518 대충 블록에서 영혼 탈출시키는 게임 ─────────
{
  const NB = 16;

  SIMS['Main_32518_대충블록에서영혼탈출시키는게임'] = {
    summary: `블록 N개가 일렬로 사슬에 이어져 있습니다. 길이 3 이상인 체인을 골라, 길이 4 이하면 블록 1개, 아니면 이웃하지 않은 블록 2개를 양 끝이 아닌 곳에서 빼는데, 새로 생기는 체인 중 가장 짧은 것이 최대한 길어지게 해야 합니다. 뺄 수 있는 블록 수의 최댓값을 구합니다.`,
    idea: `길이 x(≥ 5)인 체인에서 블록 2개를 빼면 남은 x − 2개가 체인 3개로 나뉘고, "가장 짧은 체인을 최대로" 하려면 최대한 고르게 3등분해야 합니다. 그러면 답은 f(x) = f(y) + f(z) + f(w) + 2라는 재귀가 되고(1·2는 0개, 3·4는 1개), 나머지가 2일 때는 (y, y, y+2)로 나누는 경우도 가장 짧은 길이가 같아서 함께 비교합니다. 같은 길이가 반복해서 나오므로 HashMap에 기억해 둡니다.`,
    input: `${NB}`,
    output: '7',
    inputNote: `블록 16개짜리 체인.`,
    ranges: [[18, 40]],
    legend: [['cur', '지금 계산하는 체인 길이'], ['vis', '값을 구한 체인 (→ 뺄 수 있는 블록 수)'], ['dep', '기억해 둔 값을 바로 꺼냄'], ['path', '(y, y, y+2)로 나누는 다른 경우']],
    gen() {
      const memo = new Map([[1, 0], [2, 0], [3, 1], [4, 1]]);
      const nodes = [], st = { nodes, cur: -1 };
      const rec = recorder();
      const vars = () => [['기억한 값', [...memo].sort((a, b) => a[0] - b[0]).map(([k, v]) => `f(${k})=${v}`).join(' ')]];
      const call = (x, parent, alt) => {
        const id = nodes.length; nodes.push({ x, parent, val: null, memo: false, alt }); st.cur = id;
        if (memo.has(x)) {
          nodes[id].val = memo.get(x); nodes[id].memo = true;
          rec.push(28, x <= 4 ? `길이 ${x}: 기본값 f(${x}) = ${memo.get(x)} (3·4는 가운데 블록 1개, 1·2는 뺄 수 없음).` : `길이 ${x}: 이미 구해 둔 f(${x}) = ${J(memo.get(x), '을/를')} 바로 씁니다.`, st, vars());
          return memo.get(x);
        }
        const x_ = x - 2, y = Math.floor(x_ / 3), z = y + (x_ % 3 > 1 ? 1 : 0), w = y + (x_ % 3 > 0 ? 1 : 0);
        rec.push(33, `길이 ${x}: 블록 2개를 빼고 남은 ${x_}개를 ${y}, ${z}, ${w}로 최대한 고르게 나눕니다.`, st, vars());
        let sum = call(y, id) + call(z, id) + call(w, id) + 2;
        if (x_ % 3 === 2) {
          st.cur = id;
          rec.push(36, `나머지가 2라서 ${y}, ${y}, ${y + 2}로 나누는 경우도 가장 짧은 체인이 ${y}로 같습니다. 이쪽도 계산해 큰 값을 고릅니다.`, st, vars());
          sum = Math.max(sum, call(y, id, true) + call(y, id, true) + call(y + 2, id, true) + 2);
        }
        memo.set(x, sum); nodes[id].val = sum; st.cur = id;
        rec.push(38, `f(${x}) = ${J(sum, '을/를')} 기억해 둡니다.`, st, vars());
        return sum;
      };
      const ans = call(NB, -1);
      st.cur = 0;
      rec.push(23, `블록 ${NB}개에서 최대 ${ans}개를 뺄 수 있습니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, ns = s.nodes, kids = ns.map(() => []);
      ns.forEach((n, i) => { if (n.parent >= 0) kids[n.parent].push(i); });
      const leaves = i => kids[i].length ? kids[i].reduce((a, c) => a + leaves(c), 0) : 1;
      const total = ns.length ? leaves(0) : 1, W = Math.max(500, total * 56), pos = {};
      let maxD = 0;
      const place = (i, left, d) => { const w = leaves(i) / total * (W - 20); pos[i] = [10 + left + w / 2, 30 + d * 76]; maxD = Math.max(maxD, d); let l = left; for (const c of kids[i]) { place(c, l, d + 1); l += leaves(c) / total * (W - 20); } };
      if (ns.length) place(0, 0, 0);
      let o = '';
      ns.forEach((n, i) => { if (n.parent >= 0) { const [x1, y1] = pos[n.parent], [x2, y2] = pos[i]; o += `<line class="gridl${n.alt ? ' altl' : ''}" x1="${x1}" y1="${y1 + 18}" x2="${x2}" y2="${y2 - 18}"/>`; } });
      ns.forEach((n, i) => {
        const [x, y] = pos[i], cls = i === s.cur ? 'cur' : n.memo ? 'dep' : n.alt ? 'path' : n.val != null ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${x - 25}" y="${y - 18}" width="50" height="36" rx="8"/><text x="${x}" y="${y + 1}" text-anchor="middle" style="font-size:13px">${n.x}</text><text class="cn" x="${x}" y="${y + 13}" text-anchor="middle">${n.val != null ? '→' + n.val : '…'}</text></g>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${W} ${30 + maxD * 76 + 30}" role="img" aria-label="재귀 호출 트리">${o}</svg>`;
    },
  };
}
