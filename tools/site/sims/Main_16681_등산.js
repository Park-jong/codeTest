// ───────── 16681 등산 ─────────
{
  const N = 6, D = 2, E = 5, H = [1, 4, 6, 3, 8, 1];
  const ROADS = [[1, 2, 3], [2, 3, 2], [1, 4, 2], [4, 3, 4], [3, 5, 3], [2, 5, 6], [5, 6, 5], [3, 6, 4], [4, 6, 2], [2, 6, 7]];
  const POS = [[80, 230], [180, 160], [290, 115], [210, 225], [390, 70], [470, 230]];

  SIMS['Main_16681_등산'] = {
    summary: `지점마다 높이가 있고 양방향 길로 이어져 있습니다. 집(1번)에서 목표 지점까지는 높이가 계속 올라가게, 목표에서 학교(N번)까지는 계속 내려가게 이동합니다. 거리 1마다 체력 D를 쓰고, 높이 h인 목표에서 h×E의 성취감을 얻을 때 (성취감 - 체력)의 최댓값을 구합니다. 갈 수 없으면 Impossible입니다.`,
    idea: `길을 낮은 곳 → 높은 곳 방향으로만 남깁니다. 목표에서 학교로 내려가는 길은 거꾸로 보면 학교에서 목표로 올라가는 길이므로, 같은 오르막 그래프에서 집과 학교 각각을 출발점으로 다익스트라를 두 번 돌리면 됩니다. 두 거리가 모두 있는 지점마다 h×E - (집 거리 + 학교 거리)×D를 계산해 최댓값을 고릅니다.`,
    input: `${N} ${ROADS.length} ${D} ${E}\n${H.join(' ')}\n${ROADS.map(r => r.join(' ')).join('\n')}`,
    output: '14',
    inputNote: `D = 2, E = 5입니다. 가장 높은 5번(높이 8)은 오가는 길이 길지만 성취감이 커서, 가까운 3번(높이 6)보다 가치가 큽니다.`,
    ranges: [[38, 39], [45, 81]],
    legend: [['curn', '지금 보는 지점'], ['done', '거리가 확정된 지점 (계산 단계: 가장 좋은 목표)'], ['root', '출발점'], ['tree', '확정에 쓰인 오르막 길']],
    gen() {
      const up = Array.from({ length: N }, () => []);
      ROADS.forEach(([a, b, w]) => { a--; b--; if (H[a] > H[b]) up[b].push([a, w]); else if (H[a] < H[b]) up[a].push([b, w]); });
      const rec = recorder();
      const st = { phase: 'up', start: 0, dist: Array(N).fill(null), cur: -1, tree: [], upD: null, downD: null, best: null, val: Array(N).fill(null) };
      const vars = () => [['단계', st.phase === 'up' ? '집에서' : st.phase === 'down' ? '학교에서' : '가치 계산'], ['우선순위 큐', st.pq || '-']];
      st.pq = '-';
      rec.push(46, `높이가 같은 길은 버리고, 나머지 길은 낮은 쪽에서 높은 쪽으로만 남깁니다(화살표). 먼저 집(1번)에서 다익스트라를 돌립니다.`, st, vars());
      const run = (start, phase, line) => {
        const dist = Array(N).fill(Infinity); dist[start] = 0;
        const vis = Array(N).fill(false), tree = [];
        let stale = [];
        let pq = up[start].map(([g, w]) => ({ g, d: w, from: start }));
        Object.assign(st, { phase, start, dist: dist.map(x => x === Infinity ? null : x), cur: start, tree: [], pq: pq.slice().sort((a, b) => a.d - b.d).map(p => `${p.g + 1}번 ${p.d}`).join(', ') || '비어 있음' });
        rec.push(line, `${start + 1}번에서 출발합니다. 거리 0이고, 바로 올라갈 수 있는 길을 우선순위 큐에 넣습니다.`, st, vars());
        while (pq.length) {
          pq.sort((a, b) => a.d - b.d);
          const r = pq.shift();
          if (vis[r.g]) { stale.push(`${r.g + 1}번(${r.d})`); continue; }
          dist[r.g] = r.d; vis[r.g] = true; tree.push([r.from, r.g]);
          const pushed = [];
          for (const [g, w] of up[r.g]) { if (vis[g]) continue; pq.push({ g, d: r.d + w, from: r.g }); pushed.push(`${g + 1}번(${r.d + w})`); }
          Object.assign(st, { dist: dist.map(x => x === Infinity ? null : x), cur: r.g, tree: tree.slice(), pq: pq.slice().sort((a, b) => a.d - b.d).map(p => `${p.g + 1}번 ${p.d}`).join(', ') || '비어 있음' });
          const skip = stale.length ? `이미 확정된 ${stale.join(', ')}은 건너뛰고, ` : ''; stale = [];
          rec.push(72, `${skip}큐에서 가장 짧은 ${r.g + 1}번(거리 ${r.d})을 꺼내 확정합니다.${pushed.length ? ` 더 높은 ${pushed.join(', ')}을 큐에 넣습니다.` : ' 여기서 더 올라갈 길이 없습니다.'}`, st, vars());
        }
        return dist;
      };
      const upD = run(0, 'up', 46);
      st.upD = upD.map(x => x === Infinity ? null : x);
      const downD = run(N - 1, 'down', 47);
      st.downD = downD.map(x => x === Infinity ? null : x);
      let best = -Infinity, arg = -1;
      const val = Array(N).fill(null);
      Object.assign(st, { phase: 'eval', cur: -1, tree: [], pq: '-' });
      for (let i = 1; i < N - 1; i++) {
        if (upD[i] === Infinity || downD[i] === Infinity) {
          st.cur = i;
          rec.push(50, `${i + 1}번은 ${upD[i] === Infinity ? '집에서 올라올' : '학교로 내려갈'} 수 없어 목표가 될 수 없습니다.`, st, vars());
          continue;
        }
        const v = H[i] * E - (upD[i] + downD[i]) * D;
        val[i] = v;
        const improved = v > best;
        if (improved) { best = v; arg = i; }
        Object.assign(st, { cur: i, val: val.slice(), best: arg });
        rec.push(51, `${i + 1}번(높이 ${H[i]}): ${H[i]}×${E} - (${upD[i]} + ${downD[i]})×${D} = ${v}.${improved ? ` 최댓값을 ${J(v, '으로/로')} 바꿉니다.` : ` 최댓값 ${best}보다 작습니다.`}`, st, vars());
      }
      Object.assign(st, { cur: -1 });
      rec.push(39, best === -Infinity ? `목표로 삼을 지점이 없어 Impossible입니다.` : `${arg + 1}번을 목표로 할 때 가치가 ${best}로 가장 크고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const inTree = (a, b) => s.tree.some(([x, y]) => x === a && y === b);
      const edges = ROADS.filter(([a, b]) => H[a - 1] !== H[b - 1]).map(([a, b, w]) => {
        let u = a - 1, v = b - 1; if (H[u] > H[v]) [u, v] = [v, u];
        return { u, v, w, dir: true, cls: inTree(u, v) ? 'tree' : '' };
      });
      const inner = graphSvg(POS, edges, i => {
        let cls = '', badge = null, badgeCls = '';
        if (s.phase === 'eval') {
          cls = (i === s.best ? 'done ' : '') + (i === s.cur ? 'curn' : '');
          badge = s.val[i] != null ? s.val[i] : null; badgeCls = i === s.best ? 'done' : '';
        } else {
          cls = i === s.cur && i !== s.start ? 'done curn' : i === s.start ? 'root' : s.dist[i] != null ? 'done' : '';
          badge = s.dist[i] != null ? s.dist[i] : null;
        }
        return { label: i + 1, cls, badge, badgeCls };
      }, 310).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      let hl = '';
      POS.forEach(([x, y], i) => { hl += `<text class="cn" x="${x - 22}" y="${y - 18}" text-anchor="end" style="font-weight:700">높이 ${H[i]}</text>`; });
      const cap = s.phase === 'eval' ? '배지 = 그 지점을 목표로 할 때의 가치' : `배지 = ${s.phase === 'up' ? '집(1번)' : '학교(6번)'}에서의 오르막 최단 거리`;
      return `<svg class="anim-svg" viewBox="0 0 500 290" role="img" aria-label="오르막 그래프">${inner}${hl}<text class="cap" x="6" y="18" style="font-size:12px">${cap}</text></svg>`;
    },
  };
}
