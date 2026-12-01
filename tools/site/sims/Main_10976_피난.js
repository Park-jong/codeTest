// ───────── 10976 피난 ─────────
{
  const N = 6, ROADS = [[1, 2], [1, 3], [2, 4], [3, 4], [2, 5], [4, 6], [5, 6]];
  const POS = [[50, 150], [180, 60], [180, 240], [320, 150], [320, 40], [450, 150]];

  SIMS['Main_10976_피난'] = {
    summary: `체크포인트 1번에서 N번까지 높은 곳에서 낮은 곳으로만 가는 길이 있고, 각 길은 개미 한 마리만 지날 수 있습니다. 1번에서 N번까지 보낼 수 있는 여왕개미의 최대 수를 구합니다(테스트 케이스 여러 개).`,
    idea: `길마다 용량 1인 최대 유량입니다. BFS로 1번에서 N번까지 남은 용량이 있는 증가 경로를 찾을 때마다 경로의 용량을 줄이고 역방향 용량을 늘립니다. 나중에 찾은 경로가 역방향 간선을 지나면 앞에서 보낸 개미의 길을 바꾼 것과 같아서, 처음에 길을 잘못 골라도 최댓값을 얻습니다.`,
    input: `1\n${N} ${ROADS.length}\n${ROADS.map(r => r.join(' ')).join('\n')}`,
    output: '2',
    inputNote: `처음 BFS는 1-2-4-6을 고르는데, 그러면 3번에서 갈 곳이 4번뿐이라 막힙니다. 두 번째 경로가 4→2 역방향을 타서 첫 개미를 2-5-6으로 돌리고 두 마리를 보냅니다.`,
    ranges: [[36, 75]],
    legend: [['try', '이번에 찾은 증가 경로'], ['tree', '지금 개미가 지나는 길'], ['skip', '역방향으로 취소된 길']],
    gen() {
      const road = Array.from({ length: N + 1 }, () => Array(N + 1).fill(0));
      ROADS.forEach(([a, b]) => { road[a][b] = 1; });
      const st = { cur: null, flow: [], canceled: [] };
      const rec = recorder();
      let result = 0;
      const vars = () => [['result', result]];
      rec.push(38, `길마다 용량 1을 두고 증가 경로를 찾습니다.`, st, vars());
      for (;;) {
        const par = Array(N + 1).fill(-1); par[1] = 0; const q = [1];
        while (q.length) { const c = q.shift(); for (let i = 1; i <= N; i++) if (road[c][i] > 0 && par[i] === -1) { q.push(i); par[i] = c; } if (par[N] !== -1) break; }
        if (par[N] === -1) break;
        const path = []; for (let i = N; i !== 1; i = par[i]) { road[par[i]][i]--; road[i][par[i]]++; path.push(i); }
        path.push(1); path.reverse(); result++;
        const back = path.slice(1).map((c, k) => [path[k], c]).filter(([a, b]) => a > b);
        st.cur = path;
        st.flow = ROADS.filter(([a, b]) => road[a][b] === 0).map(r => r.join('-'));
        st.canceled = back.map(([a, b]) => `${b}-${a}`);
        rec.push(51, `${result}번째 증가 경로 ${path.join(' → ')}.${back.length ? ` ${back.map(([a, b]) => `${a}→${b}`).join(', ')}는 역방향이라, 앞에서 쓴 ${back.map(([a, b]) => `${b}→${a}`).join(', ')} 길을 취소하고 개미의 길을 바꿉니다.` : ''} 보낼 수 있는 개미 ${result}마리.`, st, vars());
      }
      st.cur = null; st.canceled = [];
      rec.push(41, `증가 경로가 더 없어 최대 ${result}마리이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, onCur = (a, b) => s.cur && s.cur.some((c, k) => k && ((s.cur[k - 1] === a && c === b) || (s.cur[k - 1] === b && c === a)));
      return graphSvg(POS, ROADS.map(([a, b]) => { const key = `${a}-${b}`; return { u: a - 1, v: b - 1, dir: true, cls: s.canceled.includes(key) ? 'skip' : onCur(a, b) ? 'try' : s.flow.includes(key) ? 'tree' : '' }; }),
        i => ({ label: `${i + 1}`, cls: i === 0 || i === N - 1 ? 'root' : 'done' }), 300);
    },
  };
}
