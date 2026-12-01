// ───────── 2157 여행 ─────────
{
  const N = 5, M = 3;
  const ROUTES = [[1, 2, 4], [1, 3, 2], [2, 3, 3], [2, 5, 5], [3, 4, 6], [4, 5, 7], [1, 5, 6], [3, 5, 8], [1, 2, 3], [5, 1, 20]];
  const POS = [[40, 110], [150, 40], [250, 150], [350, 40], [460, 110]];

  SIMS['Main_2157_여행'] = {
    summary: `1번부터 N번까지 도시가 일렬로 있고, 번호가 커지는 방향으로만 비행기를 탑니다. 항로마다 기내식 점수가 있을 때, 1번에서 출발해 N번에 도착하되 들르는 도시가 M개 이하인 여행 중 기내식 점수 합의 최댓값을 구합니다.`,
    idea: `dp[i][j] = 비행기를 i번 타서 j번 도시에 왔을 때의 최대 점수입니다. j로 들어오는 항로(시작 도시 < j)를 모두 보며 dp[i-1][시작] + 점수 중 최댓값을 고릅니다. 같은 도시 쌍의 항로는 점수가 가장 큰 것만 남기고, 번호가 줄어드는 항로는 버립니다. 답은 비행 1~M-1번 중 N번 도시의 최댓값입니다.`,
    input: `${N} ${M} ${ROUTES.length}\n${ROUTES.map(r => r.join(' ')).join('\n')}`,
    output: '10',
    inputNote: `도시를 3개까지만 들를 수 있어서, 점수가 더 큰 1→3→4→5(15점)는 도시가 4개라 안 됩니다. 1→2 항로는 두 개라 4점짜리만 쓰고, 5→1(20점)은 거꾸로 가는 항로라 버립니다.`,
    ranges: [[41, 63]],
    legend: [['curn', '지금 채우는 도시'], ['try', '들어오는 항로'], ['tree', '가장 좋은 항로'], ['cur', '지금 채운 칸'], ['path', '답 후보 (N번 도시)']],
    gen() {
      const best = {};
      ROUTES.forEach(([a, b, c]) => { if (a < b) best[`${a}-${b}`] = Math.max(best[`${a}-${b}`] || 0, c); });
      const into = Array.from({ length: N + 1 }, () => []);
      Object.entries(best).forEach(([k, c]) => { const [a, b] = k.split('-').map(Number); into[b].push([a, c]); });
      into.forEach(l => l.sort((x, y) => x[0] - y[0]));
      const NEG = null, dp = Array.from({ length: M }, () => Array(N + 1).fill(NEG)); dp[0][1] = 0;
      const st = { dp: dp.map(r => r.slice()), i: -1, j: -1, tried: [], pick: null };
      const rec = recorder();
      const vars = () => [['비행 횟수 i', st.i < 0 ? '-' : st.i], ['도시 j', st.j < 0 ? '-' : st.j]];
      rec.push(47, `같은 도시 쌍은 점수가 큰 항로만(1→2는 4점), 번호가 줄어드는 5→1은 버립니다. 비행 0번으로는 1번 도시에만 있을 수 있어 dp[0][1] = 0입니다.`, st, vars());
      for (let i = 1; i < M; i++) for (let j = 2; j <= N; j++) {
        const cand = into[j].filter(([a]) => dp[i - 1][a] != null).map(([a, c]) => [a, c, dp[i - 1][a] + c]);
        let pick = null;
        cand.forEach(x => { if (!pick || x[2] > pick[2]) pick = x; });
        dp[i][j] = pick ? pick[2] : NEG;
        Object.assign(st, { dp: dp.map(r => r.slice()), i, j, tried: into[j].map(([a]) => a), pick: pick ? pick[0] : null });
        const msg = !into[j].length ? '들어오는 항로가 없습니다.'
          : !cand.length ? `들어오는 항로(${into[j].map(([a]) => a).join(', ')}번에서)가 있지만, 비행 ${i - 1}번으로 그 도시${into[j].length > 1 ? '들' : ''}에 갈 수 없어 비워 둡니다.`
          : `${cand.map(([a, c, v]) => `${a}번에서 ${dp[i - 1][a]} + ${c} = ${v}`).join(', ')} ${cand.length > 1 ? `중 최댓값 ${pick[2]}` : ''}입니다.`.replace(' 입니다', '입니다');
        rec.push(54, `비행 ${i}번으로 ${j}번 도시: ${msg}`, st, vars());
      }
      let res = 0; for (let i = 1; i < M; i++) if (dp[i][N] != null) res = Math.max(res, dp[i][N]);
      Object.assign(st, { i: -1, j: N, tried: [], pick: null });
      rec.push(60, `${N}번 도시 열에서 비행 1~${M - 1}번 중 가장 큰 값 ${J(res, '을/를')} 고르고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, edges = [];
      const seen = new Set();
      ROUTES.forEach(([a, b, c]) => {
        const k = `${a}-${b}`; if (a > b || seen.has(k)) return; seen.add(k);
        const w = Math.max(...ROUTES.filter(r => r[0] === a && r[1] === b).map(r => r[2]));
        const into = b === s.j && s.tried.includes(a);
        edges.push({ u: a - 1, v: b - 1, w, dir: true, cls: into ? (a === s.pick ? 'tree' : 'try') : s.j > 0 ? 'faded' : '' });
      });
      const g = graphSvg(POS, edges, i => ({ label: `${i + 1}`, cls: i + 1 === s.j && s.i > 0 ? 'curn' : i === 0 ? 'root' : '' }), 200).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const S = 54, X0 = 120, Y0 = 220;
      let o = `<text class="cn" x="${X0 - 8}" y="${Y0 - 6}" text-anchor="end">도시 →</text>`;
      for (let j = 1; j <= N; j++) o += `<text class="cn" x="${X0 + (j - 1) * S + S / 2}" y="${Y0 - 6}" text-anchor="middle">${j}</text>`;
      s.dp.forEach((r, i) => {
        const y = Y0 + i * S;
        o += `<text class="cap" x="20" y="${y + S / 2 + 4}" style="font-size:13px">비행 ${i}번</text>`;
        for (let j = 1; j <= N; j++) {
          const v = r[j], cls = i === s.i && j === s.j ? 'cur' : f.line === 60 && j === N && i > 0 ? 'path' : v != null ? 'vis' : '';
          o += `<g class="ac ${cls}"><rect x="${X0 + (j - 1) * S + 3}" y="${y + 3}" width="${S - 6}" height="${S - 6}" rx="6"/><text x="${X0 + (j - 1) * S + S / 2}" y="${y + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${v ?? ''}</text></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 500 ${Y0 + M * S + 6}" role="img" aria-label="항로 그래프와 dp 표">${g}${o}</svg>`;
    },
  };
}
