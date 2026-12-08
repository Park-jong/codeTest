// ───────── 1956 운동 ─────────
{
  const V = 4, ROADS = [[1, 2, 1], [2, 3, 2], [3, 1, 3], [2, 4, 3], [4, 2, 4], [4, 3, 5]];
  const POS = [[90, 70], [410, 70], [250, 250], [410, 250]];

  SIMS['Main_1956_운동'] = {
    summary: `마을 V개가 일방통행 도로 E개로 이어져 있습니다. 한 마을에서 출발해 도로를 따라 다시 그 마을로 돌아오는 사이클 중, 도로 길이의 합이 가장 작은 것을 구합니다. 두 마을을 오가는 것도 사이클이고, 사이클이 없으면 -1을 출력합니다.`,
    idea: `플로이드-워셜로 모든 쌍의 최단 거리를 구하되, 거리 표의 대각선 dist[j][j]를 0이 아니라 ∞로 시작합니다. 그러면 경유지 i를 거치며 갱신할 때 j → … → i → … → j처럼 자기 자신으로 돌아오는 가장 짧은 길이가 dist[j][j]에 쌓입니다. 끝나고 대각선의 최솟값이 최소 사이클이고, 모두 ∞면 -1입니다.`,
    input: `${V} ${ROADS.length}\n${ROADS.map(r => r.join(' ')).join('\n')}`,
    output: '6',
    inputNote: `마을 4개, 도로 6개입니다. 2와 4를 오가는 사이클은 3 + 4 = 7이지만, 1 → 2 → 3 → 1은 1 + 2 + 3 = 6으로 더 짧습니다.`,
    ranges: [[13, 43]],
    legend: [['curn', '경유지 i'], ['dep', 'j → i, i → k 거리'], ['path', '방금 줄어든 거리 / 최소 사이클'], ['vis', '경유지의 행·열']],
    gen() {
      const INF = Infinity, d = Array.from({ length: V }, () => Array(V).fill(INF));
      for (const [a, b, c] of ROADS) d[a - 1][b - 1] = c;
      const st = { d, via: -1, j: -1, k: -1, best: -1 };
      const rec = recorder();
      const fmt = x => x === INF ? '∞' : x;
      const vars = calc => [['경유지 i', st.via < 0 ? '-' : st.via + 1], ['계산', calc || '-']];
      rec.push(22, `도로가 있는 칸만 길이를 넣고 나머지는 ∞입니다. 대각선(자기 자신으로 가는 거리)도 0이 아니라 ∞로 둡니다.`, st, vars());
      for (let i = 0; i < V; i++) {
        Object.assign(st, { via: i, j: -1, k: -1 });
        let changed = 0;
        for (let j = 0; j < V; j++) {
          if (j === i) continue;
          for (let k = 0; k < V; k++) {
            if (k === i) continue;
            const nd = d[j][i] + d[i][k];
            if (nd < d[j][k]) {
              const old = d[j][k]; d[j][k] = nd; changed++;
              Object.assign(st, { j, k });
              rec.push(35, `${j + 1} → ${i + 1} → ${k + 1}: ${d[j][i]} + ${d[i][k]} = ${nd} < ${fmt(old)}. ${J(`dist[${j + 1}][${k + 1}]`, '을/를')} ${J(nd, '으로')} 줄입니다.${j === k ? ` ${j + 1}번에서 출발해 돌아오는 사이클입니다.` : ''}`, st, vars(`min(${fmt(old)}, ${d[j][i]} + ${d[i][k]})`));
            }
          }
        }
        if (!changed) { Object.assign(st, { j: -1, k: -1 }); rec.push(35, `${i + 1}번을 거쳐 더 짧아지는 쌍이 없습니다.`, st, vars()); }
      }
      let result = INF, at = -1;
      for (let i = 0; i < V; i++) if (d[i][i] < result) { result = d[i][i]; at = i; }
      Object.assign(st, { via: -1, j: -1, k: -1, best: at });
      rec.push(41, `대각선 ${d.map((r, i) => fmt(r[i])).join(', ')} 중 가장 작은 값은 ${fmt(result)}입니다(${at + 1}번에서 출발해 돌아오는 사이클).`, st, vars(`min(${d.map((r, i) => fmt(r[i])).join(', ')})`));
      rec.push(43, `최소 사이클의 길이는 ${result === INF ? -1 : result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const g = graphSvg(POS, ROADS.map(([a, b, w]) => ({ u: a - 1, v: b - 1, w, dir: true })), i => ({ label: i + 1, cls: i === s.via ? 'curn' : '' }), 300)
        .replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      let o = `<g transform="translate(0,24) scale(0.64)">${g}</g>`;
      const MX = 330, C = 44;
      o += `<text class="cn" x="${MX + 32 + C * V / 2}" y="22" text-anchor="middle">거리 표 (행 → 열)</text>`;
      for (let a = 0; a < V; a++) {
        o += `<text class="cap" x="${MX + 32 + a * C + C / 2}" y="46" text-anchor="middle">${a + 1}</text><text class="cap" x="${MX + 14}" y="${58 + a * C + C / 2 + 5}" text-anchor="middle">${a + 1}</text>`;
        for (let b = 0; b < V; b++) {
          const v = s.d[a][b], x = MX + 32 + b * C, y = 58 + a * C;
          const upd = a === s.j && b === s.k, dep = s.j >= 0 && ((a === s.j && b === s.via) || (a === s.via && b === s.k));
          const cls = s.best >= 0 ? (a === b && a === s.best ? 'path' : a === b ? 'vis' : '') : upd ? 'path' : dep ? 'dep' : (a === s.via || b === s.via) ? 'vis' : '';
          o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y + 2}" width="${C - 4}" height="${C - 4}" rx="6"/><text x="${x + C / 2}" y="${y + C / 2 + 5}" text-anchor="middle" style="font-size:14px">${v === Infinity ? '∞' : v}</text></g>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${MX + 32 + V * C + 8} 250" role="img" aria-label="도로 그래프와 거리 표">${o}</svg>`;
    },
  };
}
