// ───────── 17222 위스키 거래 ─────────
{
  const N = 2, M = 3, JR = [3, 4], MR = [5, 2, 4], LIST = [[1, 4], [2], [1, 2]];
  const NM = N + M + 2, SNK = NM - 1, INF = 1e9;
  const NAME = i => i === 0 ? '명진' : i === SNK ? '주은' : i <= N ? `주친${i}` : `명친${i - N}`;
  const POS = [[40, 150], [320, 95], [320, 205], [170, 55], [170, 150], [170, 245], [455, 150]];

  SIMS['Main_17222_최대유량_위스키거래'] = {
    summary: `명진이(위스키 공급)가 친구들에게 위스키를 보내고, 친구들은 서로 연락해 주은이의 친구들에게 넘기며, 주은이의 친구들은 받은 것을 모두 주은이에게 줍니다. 각 친구는 한 사람에게서 받을 수 있는 양이 정해져 있습니다. 주은이가 한 번에 받을 수 있는 최대 양을 구합니다.`,
    idea: `사람을 정점, "한 사람에게서 받을 수 있는 양"을 그 사람으로 들어가는 간선 용량으로 둔 최대 유량 문제입니다. 명진이 → 명진 친구 → (연락 가능한 사람) → 주은 친구 → 주은이로 간선을 만들고, BFS로 남은 용량이 있는 경로를 찾을 때마다 그 경로의 최소 용량만큼 흘려보냅니다(에드먼즈-카프). 흘린 만큼 역방향 용량을 늘려 두면 나중에 흐름을 되돌릴 수도 있습니다.`,
    input: `${N} ${M}\n${JR.join(' ')}\n${MR.join(' ')}\n${LIST.map(l => `${l.length} ${l.join(' ')}`).join('\n')}`,
    output: '11',
    inputNote: `주은 친구 2명(받을 수 있는 양 3, 4), 명진 친구 3명(5, 2, 4). 명친1은 주친1·명친2, 명친2는 주친2, 명친3은 주친1·주친2에게 연락할 수 있습니다.`,
    ranges: [[42, 59]],
    legend: [['try', '이번에 찾은 경로'], ['tree', '흐르고 있는 간선 (흐름/용량)'], ['done', '경로 위의 사람']],
    gen() {
      const cap = Array.from({ length: NM }, () => Array(NM).fill(0)), E = [];
      for (let i = 1; i <= N; i++) { cap[i][SNK] = INF; E.push([i, SNK]); }
      for (let j = 0; j < M; j++) { cap[0][N + 1 + j] = MR[j]; E.push([0, N + 1 + j]); }
      LIST.forEach((l, j) => l.forEach(num => { cap[N + 1 + j][num] = num <= N ? JR[num - 1] : MR[num - N - 1]; E.push([N + 1 + j, num]); }));
      const orig = cap.map(r => [...r]), res = cap.map(r => [...r]);
      const st = { E, orig, res, path: [], result: 0, min: null };
      const rec = recorder();
      const vars = () => [['찾은 경로', st.path.length ? st.path.map(NAME).join(' → ') : '-'], ['이번에 흘린 양', st.min ?? '-'], ['총 유량', st.result]];
      rec.push(44, '명진이에서 주은이까지 남은 용량이 있는 경로를 BFS로 찾아 흘려보내기를 반복합니다. 간선의 숫자는 받을 수 있는 양(용량)입니다.', st, vars());
      for (;;) {
        const prev = Array(NM).fill(-1), q = [0]; let found = false;
        while (q.length && !found) { const u = q.shift(); for (let v = 1; v < NM; v++) { if (res[u][v] <= 0 || prev[v] !== -1) continue; prev[v] = u; if (v === SNK) { found = true; break; } q.push(v); } }
        if (!found) break;
        const path = [SNK]; while (path[0] !== 0) path.unshift(prev[path[0]]);
        let mn = INF; for (let k = 1; k < path.length; k++) mn = Math.min(mn, res[path[k - 1]][path[k]]);
        for (let k = 1; k < path.length; k++) { res[path[k - 1]][path[k]] -= mn; res[path[k]][path[k - 1]] += mn; }
        st.result += mn; st.path = path; st.min = mn;
        rec.push(55, `경로 ${J(path.map(NAME).join(' → '), '을/를')} 찾았습니다. 가장 좁은 곳의 남은 용량 ${mn}만큼 흘려보냅니다. 총 ${st.result}병.`, st, vars());
      }
      st.path = []; st.min = null;
      rec.push(58, `더 이상 명진이에서 주은이까지 남은 용량이 있는 경로가 없습니다. 최대 ${st.result}병이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const onPath = (a, b) => s.path.some((v, k) => k > 0 && s.path[k - 1] === a && v === b);
      return graphSvg(POS, s.E.map(([a, b]) => {
        const c = s.orig[a][b], fl = c - s.res[a][b];
        return { u: a, v: b, dir: true, w: c >= INF ? (fl ? fl : null) : `${fl}/${c}`, cls: onPath(a, b) ? 'try' : fl > 0 ? 'tree' : '' };
      }), i => ({ label: NAME(i).replace('명친', 'M').replace('주친', 'J').replace('명진', 'S').replace('주은', 'T'), cls: s.path.includes(i) ? 'done' : '' }), 300)
        .replace(/class="w" x="([\d.]+)" y="([\d.]+)"/g, 'class="w" x="$1" y="$2" style="font-size:11px"').replace(/width="22" height="20"/g, 'width="34" height="20" transform="translate(-6 0)"');
    },
  };
}
