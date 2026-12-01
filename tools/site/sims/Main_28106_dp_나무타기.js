// ───────── 28106 나무 타기 ─────────
{
  const P = [0, 1, 1, 2, 2, 3, 6], A = [2, 1, 2, 0, 0, 1, 0], N = P.length;
  const POS = [[250, 40], [150, 120], [350, 120], [90, 210], [210, 210], [330, 210], [430, 285]];

  SIMS['Main_28106_dp_나무타기'] = {
    summary: `루트가 있는 트리의 정점마다 강도 Aᵢ가 있습니다. 루트에서 시작해, 지금 정점의 서브트리 안에서 거리 1 이상 Aᵢ 이하인 정점으로 점프하기를 반복해 리프에 도착하는 놀이를 합니다. 방문한 정점 집합이 다른 놀이의 수를 구합니다.`,
    idea: `정점마다 한 번에 점프할 수 있는 정점 목록(next)을 서브트리 DFS로 미리 만들어 둡니다(거리 1 ~ Aᵢ). play(v) = v에서 출발해 리프까지 가는 방법 수이고, 리프는 1, 그 밖에는 next 정점들의 play 합입니다. 같은 정점을 여러 번 묻게 되므로 결과를 저장해 두고 다시 씁니다.`,
    input: `${N}\n${P.join(' ')}\n${A.join(' ')}`,
    output: '7',
    inputNote: `정점 7개짜리 트리입니다. 루트 1번은 강도가 2라 손자 정점까지 바로 뛸 수 있고, 6번은 강도 1이라 자식 7번으로만 갑니다.`,
    ranges: [[34, 67]],
    legend: [['curn', '방금 계산한 정점'], ['done', '계산을 마친 정점 (배지 = 방법 수)'], ['tree', '한 번에 점프할 수 있는 관계 (방금 계산한 정점 기준)']],
    gen() {
      const ch = Array.from({ length: N }, () => []);
      P.forEach((p, i) => { if (p) ch[p - 1].push(i); });
      const next = Array.from({ length: N }, () => []);
      for (let i = 0; i < N; i++) { const go = (v, d) => { if (d > 0 && d <= A[i]) next[i].push(v); if (d === A[i]) return; for (const c of ch[v]) go(c, d + 1); }; go(i, 0); }
      const cnt = Array(N).fill(0);
      const rec = recorder();
      const st = { cnt: cnt.slice(), cur: -1, jumps: [] };
      const vars = () => [['정점', st.cur < 0 ? '-' : `${st.cur + 1}번`]];
      rec.push(35, `정점마다 한 번에 점프할 수 있는 정점을 구했습니다: ${next.map((l, i) => `${i + 1}→{${l.map(v => v + 1).join(',')}}`).join(' ')}.`, st, vars());
      const done = Array(N).fill(false);
      const play = v => {
        if (cnt[v] !== 0) return cnt[v];
        if (!ch[v].length) { cnt[v] = 1; done[v] = true; Object.assign(st, { cnt: cnt.slice(), cur: v, jumps: [], done: done.slice() }); rec.push(45, `${v + 1}번은 리프라 방법 수 1입니다.`, st, vars()); return 1; }
        let r = 0;
        for (const nx of next[v]) r += play(nx);
        cnt[v] = r; done[v] = true;
        Object.assign(st, { cnt: cnt.slice(), cur: v, jumps: next[v], done: done.slice() });
        rec.push(53, next[v].length ? `${v + 1}번에서 점프할 수 있는 ${next[v].map(x => `${x + 1}번(${cnt[x]})`).join(', ')}의 방법 수를 더하면 ${r}입니다.` : `${v + 1}번은 리프가 아닌데 강도가 0이라 점프할 곳이 없어 방법 수 0입니다.`, st, vars());
        return r;
      };
      const ans = play(0);
      Object.assign(st, { cur: -1, jumps: [] });
      rec.push(37, `루트에서 시작하는 놀이는 ${ans}가지이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, done = s.done || [];
      const edges = P.map((p, i) => p ? { u: p - 1, v: i, cls: '' } : null).filter(Boolean);
      s.jumps.forEach(v => { if (P[v] - 1 !== s.cur) edges.push({ u: s.cur, v, cls: 'tree', dir: true }); else edges.find(e => e.u === s.cur && e.v === v).cls = 'tree'; });
      const inner = graphSvg(POS, edges, i => ({ label: i + 1, cls: i === s.cur ? 'done curn' : done[i] ? 'done' : '', badge: done[i] ? s.cnt[i] : null }), 330).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      let t = '';
      POS.forEach(([x, y], i) => { t += `<text class="cn" x="${x + 24}" y="${y + 18}">A=${A[i]}</text>`; });
      return `<svg class="anim-svg" viewBox="0 0 500 330" role="img" aria-label="트리">${inner}${t}</svg>`;
    },
  };
}
