// ───────── 14938 서강그라운드 ─────────
{
  const N = 5, M = 5, ITEMS = [4, 9, 3, 6, 5];
  const ROADS = [[1, 2, 2], [2, 3, 3], [3, 4, 2], [4, 5, 4], [5, 1, 7], [2, 4, 6]];
  const POS = Array.from({ length: N }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [125 + 92 * Math.cos(a), 150 + 92 * Math.sin(a)]; });

  SIMS['Main_14938_서강그라운드'] = {
    summary: `지역마다 아이템이 몇 개씩 있고 지역 사이는 길이가 있는 양방향 길로 이어져 있습니다. 한 지역에 낙하하면 거기서 거리 m 이내인 모든 지역의 아이템을 얻을 때, 얻을 수 있는 아이템의 최대 개수를 구합니다.`,
    idea: `모든 지역을 낙하 지점으로 시험해 봐야 하므로 모든 쌍의 최단 거리가 필요합니다. 플로이드-워셜로 "경유지 i를 거치면 j → k가 더 짧아지는가"를 모든 i에 대해 확인해 거리 표를 완성한 뒤, 출발 지역마다 거리 m 이하인 지역의 아이템을 더해 최댓값을 고릅니다.`,
    input: `${N} ${M} ${ROADS.length}\n${ITEMS.join(' ')}\n${ROADS.map(r => r.join(' ')).join('\n')}`,
    output: '23',
    inputNote: `지역 5개, 수색 범위 5, 길 6개. 원 안의 숫자가 아이템 수입니다. 아이템이 가장 많은 2번이 아니라 4번에 떨어지는 게 최선입니다.`,
    ranges: [[38, 55]],
    legend: [['curn', '경유지 i / 낙하 지점'], ['dep', 'j → i, i → k 거리'], ['path', '줄어든 거리 · 수색 범위 안'], ['gone', '수색 범위 밖']],
    gen() {
      const INF = Infinity, d = Array.from({ length: N }, (_, a) => Array.from({ length: N }, (_, b) => a === b ? 0 : INF));
      for (const [a, b, l] of ROADS) d[a - 1][b - 1] = d[b - 1][a - 1] = l;
      const st = { d, via: -1, j: -1, k: -1, phase: 'floyd', start: -1, count: null, best: 0, bestAt: -1 };
      const rec = recorder();
      const vars = calc => [['수색 범위 m', M], ['최대 아이템', st.best ? `${st.best} (지역 ${st.bestAt + 1})` : '-'], ['계산', calc || '-']];
      rec.push(38, '처음 거리 표에는 길로 바로 이어진 지역 사이의 거리만 있습니다(나머지는 ∞).', st, vars());
      for (let i = 0; i < N; i++) {
        Object.assign(st, { via: i, j: -1, k: -1 });
        rec.push(38, `경유지 ${i + 1}: 지역 ${i + 1}을 거쳐 가면 더 짧아지는 쌍이 있는지 모든 j, k를 확인합니다.`, st, vars());
        let changed = 0;
        for (let j = 0; j < N; j++) for (let k = j + 1; k < N; k++) {
          const nd = d[j][i] + d[i][k];
          if (nd < d[j][k]) {
            const old = d[j][k]; d[j][k] = d[k][j] = nd; changed++;
            Object.assign(st, { j, k });
            rec.push(41, `${j + 1} → ${i + 1} → ${k + 1}: ${d[j][i]} + ${d[i][k]} = ${nd} < ${old === INF ? '∞' : old}. 거리를 ${nd}로 줄입니다 (${k + 1} → ${j + 1}도 같이).`, st, vars(`min(${old === INF ? '∞' : old}, ${d[j][i]} + ${d[i][k]})`));
          }
        }
        if (!changed) { Object.assign(st, { j: -1, k: -1 }); rec.push(41, `지역 ${i + 1}을 거쳐서 더 짧아지는 쌍은 없습니다.`, st, vars()); }
      }
      Object.assign(st, { via: -1, j: -1, k: -1, phase: 'count' });
      for (let s = 0; s < N; s++) {
        let count = 0; for (let j = 0; j < N; j++) if (d[s][j] <= M) count += ITEMS[j];
        st.start = s; st.count = count;
        const better = count > st.best; if (better) { st.best = count; st.bestAt = s; }
        const reach = [...Array(N).keys()].filter(j => d[s][j] <= M).map(j => j + 1);
        rec.push(50, `지역 ${s + 1}에 떨어지면 거리 ${M} 이내인 지역 ${reach.join(', ')}의 아이템 ${count}개를 얻습니다.${better ? ' 지금까지 최대입니다.' : ''}`, st, vars(reach.map(j => ITEMS[j - 1]).join(' + ') + ` = ${count}`));
      }
      st.start = st.bestAt;
      let c = 0; for (let j = 0; j < N; j++) if (d[st.start][j] <= M) c += ITEMS[j]; st.count = c;
      rec.push(55, `지역 ${st.bestAt + 1}에 떨어질 때의 ${st.best}개가 최대입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, counting = s.phase === 'count';
      const reach = j => counting && s.start >= 0 && s.d[s.start][j] <= M;
      let o = '';
      for (const [a, b, l] of ROADS) {
        const [x1, y1] = POS[a - 1], [x2, y2] = POS[b - 1], mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        o += `<g class="ae"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><rect class="wbg" x="${mx - 10}" y="${my - 9}" width="20" height="18" rx="5"/><text class="w" x="${mx}" y="${my + 4.5}" text-anchor="middle">${l}</text></g>`;
      }
      POS.forEach(([x, y], i) => {
        const cls = [counting ? (reach(i) ? 'done' : 'faded') : '', (s.via === i || (counting && s.start === i)) ? 'curn' : ''].join(' ');
        const lx = x + (x - 125) * 0.32, ly = y + (y - 150) * 0.32 + 4;
        o += `<g class="an ${cls}"><circle cx="${x}" cy="${y}" r="20"/><text x="${x}" y="${y + 5}" text-anchor="middle">${ITEMS[i]}</text></g><text class="cap" x="${lx}" y="${ly}" text-anchor="middle">${i + 1}</text>`;
      });
      const MX = 270, C = 44;
      o += `<text class="cn" x="${MX + C * N / 2 + 20}" y="22" text-anchor="middle">거리 표 (행 → 열)</text>`;
      for (let a = 0; a < N; a++) {
        o += `<text class="cap" x="${MX + 32 + a * C + C / 2}" y="46" text-anchor="middle">${a + 1}</text><text class="cap" x="${MX + 14}" y="${58 + a * C + C / 2 + 5}" text-anchor="middle">${a + 1}</text>`;
        for (let b = 0; b < N; b++) {
          const v = s.d[a][b], x = MX + 32 + b * C, y = 58 + a * C;
          const upd = (a === s.j && b === s.k) || (a === s.k && b === s.j);
          const dep = s.j >= 0 && ((a === s.j && b === s.via) || (a === s.via && b === s.k));
          const cls = counting ? (a === s.start ? (v <= M ? 'path' : 'gone') : 'gone') : upd ? 'path' : dep ? 'dep' : (a === s.via || b === s.via) ? 'vis' : '';
          o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y + 2}" width="${C - 4}" height="${C - 4}" rx="6"/><text x="${x + C / 2}" y="${y + C / 2 + 5}" text-anchor="middle" style="font-size:14px">${v === Infinity ? '∞' : v}</text></g>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${MX + 32 + N * C + 8} 300" role="img" aria-label="지역 그래프와 거리 표">${o}</svg>`;
    },
  };
}
