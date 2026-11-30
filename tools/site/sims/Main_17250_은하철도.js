// ───────── 17250 은하철도 ─────────
{
  const PL = [2, 5, 1, 4, 3], LINKS = [[1, 2], [3, 4], [2, 1], [4, 5], [1, 3]], N = PL.length;
  const POS = Array.from({ length: N }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [250 + 110 * Math.cos(a), 140 + 110 * Math.sin(a)]; });

  SIMS['Main_17250_은하철도'] = {
    summary: `은하 N개에 행성이 각각 몇 개씩 있고, 철도가 하나씩 개통될 때마다 두 은하가 이어집니다. 철도가 생길 때마다 그 철도로 서로 오갈 수 있게 된 행성 수의 합을 출력합니다.`,
    idea: `이어진 은하들을 하나의 집합으로 보고 유니온 파인드로 합칩니다. 집합의 대표(루트)에 그 집합의 행성 수 합을 저장해 두면, 두 집합을 합칠 때 합만 더하면 됩니다. 이미 같은 집합이면 합은 그대로입니다.`,
    input: `${N} ${LINKS.length}\n${PL.join('\n')}\n${LINKS.map(l => l.join(' ')).join('\n')}`,
    output: '7\n5\n7\n8\n15',
    inputNote: `은하 5개(행성 2, 5, 1, 4, 3), 철도 5개. 세 번째 철도는 이미 이어진 1·2번을 다시 잇습니다.`,
    ranges: [[30, 58]],
    legend: [['try', '이번에 개통된 철도'], ['tree', '이전에 개통된 철도'], ['done', '집합의 대표 (위 숫자 = 행성 수 합)']],
    gen() {
      const par = Array.from({ length: N + 1 }, (_, i) => i), cnt = [0, ...PL], find = a => par[a] === a ? a : (par[a] = find(par[a]));
      const st = { par, cnt, used: [], cur: -1, out: [] };
      const rec = recorder();
      const vars = () => [['출력', st.out.join(', ') || '-']];
      rec.push(42, `처음에는 은하마다 혼자 한 집합이고, 행성 수는 ${PL.join(', ')}입니다.`, st, vars());
      LINKS.forEach(([a, b], k) => {
        st.cur = k; const ra = find(a), rb = find(b);
        if (ra === rb) { st.out.push(cnt[ra]); rec.push(56, `${a}–${b} 철도: 이미 같은 집합이라 오갈 수 있는 행성은 그대로 ${cnt[ra]}개입니다.`, st, vars()); }
        else { par[rb] = ra; cnt[ra] += cnt[rb]; st.out.push(cnt[ra]); rec.push(58, `${a}–${b} 철도: 두 집합을 합쳐 행성 ${cnt[ra] - cnt[rb]} + ${cnt[rb]} = ${cnt[ra]}개가 서로 오갈 수 있습니다.`, st, vars()); }
        st.used.push(k);
      });
      st.cur = -1;
      rec.push(35, `출력은 ${st.out.join(', ')}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, root = i => { let x = i; while (s.par[x] !== x) x = s.par[x]; return x; };
      const seen = new Set(); const edges = [];
      LINKS.forEach(([a, b], k) => { if (!s.used.includes(k) && k !== s.cur) return; const key = [Math.min(a, b), Math.max(a, b)].join('-'); if (seen.has(key) && k !== s.cur) return; seen.add(key); edges.push({ u: a - 1, v: b - 1, cls: k === s.cur ? 'try' : 'tree' }); });
      return graphSvg(POS, edges, i => ({ label: `${i + 1}`, cls: root(i + 1) === i + 1 ? 'done' : 'front', badge: root(i + 1) === i + 1 ? `${s.cnt[i + 1]}` : null }), 280);
    },
  };
}
