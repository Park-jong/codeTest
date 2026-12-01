// ───────── 1460 진욱이의 농장 ─────────
{
  const N = 6, SEEDS = [[0, 1, 5, 2], [2, 0, 4, 3], [1, 3, 2, 4], [4, 4, 2, 5]], M = SEEDS.length;

  SIMS['Main_1460_진욱이의농장'] = {
    summary: `N×N 농장은 처음에 모두 0번 과일입니다. 씨앗을 M번 정사각형 모양(왼쪽 위 X, Y, 변 L, 종류 F)으로 뿌리면 그 칸이 F번 과일로 바뀝니다(나중에 뿌린 것이 덮어씀). 0번 과일이 없고 과일 종류가 두 가지 이하인 정사각형 중 가장 넓은 것의 넓이를 구합니다.`,
    idea: `먼저 각 칸을 마지막으로 덮은 씨앗으로 농장을 채우고, 과일 종류(0~7)마다 2차원 누적합을 만들어 둡니다. 그러면 어떤 정사각형에 각 종류가 있는지 O(1)에 알 수 있습니다. 왼쪽 위 칸마다 변의 길이를 이분 탐색합니다. 정사각형이 커질수록 종류 수는 줄지 않으므로 "0이 없고 종류가 1~2개"인 최대 길이를 찾을 수 있고, 지금까지 찾은 최대 길이부터 탐색해 범위를 줄입니다.`,
    input: `${N} ${M}\n${SEEDS.map(s => s.join(' ')).join('\n')}`,
    output: '16',
    inputNote: `씨앗 4번을 뿌리면 왼쪽 위 (0, 0), (1, 0) 두 칸만 0번 과일로 남습니다. 위쪽 2번 과일 구역에서는 변 3까지만 되고, 왼쪽 아래 3번 구역에서 4번 과일 한 칸을 끼운 4×4 정사각형이 가장 큽니다.`,
    ranges: [[19, 35], [41, 80]],
    legend: [['cur', '조건을 만족하는 정사각형'], ['trybad2', '조건을 어기는 정사각형'], ['path', '지금까지 가장 큰 정사각형'], ['blank', '0번 과일']],
    gen() {
      const farm = Array.from({ length: N }, () => Array(N).fill(0));
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++)
        for (let k = M - 1; k >= 0; k--) { const [x, y, l, t] = SEEDS[k]; if (x <= i && y <= j && x + l > i && y + l > j) { farm[i][j] = t; break; } }
      const cs = Array.from({ length: 8 }, () => Array.from({ length: N + 1 }, () => Array(N + 1).fill(0)));
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        for (let t = 0; t < 8; t++) cs[t][i + 1][j + 1] = cs[t][i + 1][j] + cs[t][i][j + 1] - cs[t][i][j];
        cs[farm[i][j]][i + 1][j + 1]++;
      }
      const cnt = (t, x, y, m) => cs[t][x + m][y + m] - cs[t][x][y + m] - cs[t][x + m][y] + cs[t][x][y];
      const rec = recorder();
      let best = 0, bestSq = null, skipped = 0;
      const st = { sq: null, ok: false, best: null, x: -1, y: -1 };
      const vars = () => [['왼쪽 위', st.x < 0 ? '-' : `(${st.x}, ${st.y})`], ['변 mid', st.mid ?? '-'], ['최대 변', best]];
      rec.push(32, `씨앗 ${M}개를 뿌린 결과입니다. 각 칸은 자신을 덮는 씨앗 중 가장 나중 것을 따르고, 과일 종류마다 누적합을 만들어 둡니다.`, st, vars());
      for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) {
        if (farm[x][y] === 0) continue;
        let left = best, right = Math.min(N - x, N - y), res = 1;
        const steps = [];
        while (left <= right) {
          const mid = (left + right) >> 1;
          let count = 0;
          const types = [];
          if (mid > 0 && cnt(0, x, y, mid) > 0) count = -1;
          if (count !== -1) for (let t = 1; t < 8; t++) if (mid > 0 && cnt(t, x, y, mid) > 0) { count++; types.push(t); }
          const ok = count > 0 && count < 3;
          steps.push({ mid, ok, count, types, left, right });
          if (ok) { res = mid; left = mid + 1; } else right = mid - 1;
        }
        if (res > best) {
          const pre = skipped ? `그사이 ${skipped}개 칸에서는 지금 최대보다 큰 정사각형을 만들 수 없었습니다. ` : '';
          skipped = 0;
          steps.forEach((s, k) => {
            Object.assign(st, { x, y, mid: s.mid, sq: [x, y, s.mid], ok: s.ok, best: bestSq });
            const why = s.mid === 0 ? '변이 0이라 과일이 없어 실패로 칩니다' : s.count === -1 ? '0번 과일이 들어 있어 안 됩니다' : s.ok ? `과일이 ${s.types.join(', ')}번 ${s.count}종류라 됩니다` : `과일이 ${s.types.join(', ')}번 ${s.count}종류라 너무 많습니다`;
            rec.push(s.ok ? 75 : 77, `${k === 0 ? pre + `(${x}, ${y})에서 시작하는 정사각형의 변을 ${s.left}~${s.right}에서 이분 탐색합니다. ` : ''}변 ${s.mid}: ${why}.${s.ok ? ' 더 크게 해 봅니다.' : ' 더 작게 해 봅니다.'}`, st, vars());
          });
          best = res; bestSq = [x, y, res];
          Object.assign(st, { sq: null, best: bestSq, mid: undefined });
          rec.push(46, `(${x}, ${y})에서는 변 ${res}까지 됩니다. 최대 변을 ${J(res, '으로/로')} 늘립니다.`, st, vars());
        } else skipped++;
      }
      Object.assign(st, { sq: null, x: -1, y: -1, mid: undefined });
      rec.push(49, `${skipped ? `남은 ${skipped}개 칸에서도 더 큰 정사각형은 없었습니다. ` : ''}가장 큰 정사각형의 변은 ${best}이고 넓이는 ${best * best}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      st.farm = farm;
      rec.frames.forEach(f => { f.s.farm = farm; });
      return rec.frames;
    },
    draw(f) {
      const s = f.s, farm = s.farm;
      const inSq = (q, r, c) => q && r >= q[0] && r < q[0] + q[2] && c >= q[1] && c < q[1] + q[2];
      return gridSvg(N, N, k => {
        const r = Math.floor(k / N), c = k % N;
        const cls = inSq(s.sq, r, c) ? (s.ok ? 'cur' : 'trybad2') : inSq(s.best, r, c) ? 'path' : farm[r][c] === 0 ? 'blank' : '';
        return { cls, t: farm[r][c], corner: s.x === r && s.y === c ? '◤' : null };
      });
    },
  };
}
