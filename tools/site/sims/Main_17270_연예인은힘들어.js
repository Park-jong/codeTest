// ───────── 17270 연예인은 힘들어 ─────────
{
  const V = 5, ROADS = [[1, 2, 2], [2, 3, 3], [1, 4, 4], [4, 3, 1], [2, 5, 1], [5, 3, 2], [4, 5, 3]], JJ = 1, SS = 3;

  SIMS['Main_17270_연예인은힘들어'] = {
    summary: `장소와 양방향 길(걸리는 시간)이 주어지고, 지헌이는 J, 성하는 S에서 출발합니다. 두 출발지가 아닌 곳 중 두 사람의 최단 시간 합이 가장 작고, 지헌이가 성하보다 늦지 않으며, 그중 지헌이에게 가장 가까운(같으면 번호가 작은) 약속 장소를 구합니다.`,
    idea: `장소가 100개 이하라서 플로이드-워셜로 모든 쌍의 최단 시간을 구합니다. 그다음 장소를 번호순으로 보며 합이 더 작은 곳이 나오면 후보를 새로 시작하고, 합이 같은 곳 중 지헌이가 늦지 않는 곳에서 지헌이와의 거리가 가장 짧은 곳을 고릅니다.`,
    input: `${V} ${ROADS.length}\n${ROADS.map(r => r.join(' ')).join('\n')}\n${JJ} ${SS}`,
    output: '2',
    inputNote: `지헌이는 1번, 성하는 3번에서 출발합니다. 2·4·5번 모두 합이 5분인데, 4·5번은 지헌이가 성하보다 늦게 도착해서 2번이 약속 장소가 됩니다.`,
    ranges: [[36, 64]],
    legend: [['path', '이번에 줄어든 거리'], ['cur', '거쳐 가는 장소 k'], ['vis', '약속 장소 후보']],
    gen() {
      const INF = Infinity, d = Array.from({ length: V + 1 }, () => Array(V + 1).fill(INF));
      ROADS.forEach(([a, b, c]) => { d[a][b] = Math.min(d[a][b], c); d[b][a] = Math.min(d[b][a], c); });
      const st = { d: d.map(r => r.slice()), k: 0, upd: [], phase: 'fw', cand: [], at: 0, pick: -1 };
      const rec = recorder();
      const vars = () => [['k', st.k || '-']];
      rec.push(36, `길로 바로 이어진 장소끼리의 시간만 채운 상태입니다.`, st, vars());
      for (let i = 1; i <= V; i++) {
        const upd = [];
        for (let j = 1; j <= V; j++) { if (i === j) continue; for (let k = 1; k <= V; k++) { if (i === k || j === k) continue; if (d[j][k] > d[j][i] + d[i][k]) { d[j][k] = d[j][i] + d[i][k]; upd.push([j, k]); } } }
        Object.assign(st, { d: d.map(r => r.slice()), k: i, upd });
        rec.push(44, `${i}번을 거쳐 가는 길을 봅니다. ${upd.length ? `줄어든 거리: ${upd.filter(([a, b]) => a < b).map(([a, b]) => `${a}–${b} = ${d[a][b]}`).join(', ')}.` : '더 짧아지는 거리가 없습니다.'}`, st, vars());
      }
      st.phase = 'pick'; st.upd = []; st.k = 0;
      let dist = INF, sum = INF, result = -1;
      for (let i = 1; i <= V; i++) {
        st.at = i;
        const a = d[JJ][i], b = d[i][SS];
        let msg, line = 52;
        if (i === JJ || i === SS) msg = `${i}번은 출발지라 후보가 될 수 없습니다.`;
        else if (sum < a + b) msg = `${i}번: 합 ${a} + ${b} = ${a + b}가 지금 최소 ${sum}보다 커서 넘어갑니다.`;
        else {
          let pre = '';
          if (sum > a + b) { sum = a + b; dist = INF; result = -1; pre = `합 ${a} + ${b} = ${J(sum, '이/가')} 가장 작아 후보를 새로 시작합니다. `; line = 54; }
          if (a > b) { msg = `${i}번: ${pre}지헌이(${a}분)가 성하(${b}분)보다 늦어서 안 됩니다.`; line = 58; }
          else if (dist > a) { dist = a; result = i; st.pick = i; msg = `${i}번: ${pre}지헌이 ${a}분, 성하 ${b}분. 지헌이에게 가장 가까워 약속 장소로 고릅니다.`; line = 61; }
          else msg = `${i}번: ${pre}지헌이 ${a}분으로 지금 후보(${dist}분)보다 멀어서 그대로입니다.`;
          if (a <= b) st.cand.push(i);
        }
        rec.push(line, msg, st, vars());
      }
      st.at = 0;
      rec.push(64, `약속 장소는 ${result}번이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 46, X0 = 40, Y0 = 34;
      let o = `<text class="cap" x="4" y="18">${s.phase === 'fw' ? '최단 시간 표' : '최단 시간 표 (1행 = 지헌, 3열 = 성하)'}</text>`;
      for (let a = 1; a <= V; a++) {
        o += `<text class="cn" x="${X0 + (a - 1) * S + S / 2}" y="${Y0 - 6}" text-anchor="middle">${a}</text><text class="cn" x="${X0 - 14}" y="${Y0 + (a - 1) * S + S / 2 + 4}" text-anchor="middle">${a}</text>`;
        for (let b = 1; b <= V; b++) {
          const v = s.d[a][b], up = s.upd.some(([x, y]) => x === a && y === b);
          const hl = s.phase === 'fw' ? (up ? 'path' : (a === s.k || b === s.k) ? 'cur' : '') : (s.at && ((a === JJ && b === s.at) || (a === s.at && b === SS)) ? 'cur' : (a === JJ || b === SS) && (s.cand.includes(b) || s.cand.includes(a)) ? 'vis' : '');
          o += `<g class="ac ${a === b ? 'blank' : hl}"><rect x="${X0 + (b - 1) * S + 1.5}" y="${Y0 + (a - 1) * S + 1.5}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${X0 + (b - 1) * S + S / 2}" y="${Y0 + (a - 1) * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${a === b ? '' : v === Infinity ? '∞' : v}</text></g>`;
        }
      }
      if (s.pick > 0) o += `<text class="cn" x="${X0 + V * S + 16}" y="${Y0 + 20}">약속 장소 후보: ${s.pick}번</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + V * S + 150} ${Y0 + V * S + 6}" role="img" aria-label="최단 시간 표">${o}</svg>`;
    },
  };
}
