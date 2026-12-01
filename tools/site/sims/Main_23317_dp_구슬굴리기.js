// ───────── 23317 구슬 굴리기 ─────────
{
  const N = 6, MUST = [[4, 3], [2, 1]], M = MUST.length;

  SIMS['Main_23317_dp_구슬굴리기'] = {
    summary: `장애물이 삼각형 모양으로 n행에 놓여 있고, 구슬은 (0, 0)에서 출발해 한 행 내려갈 때마다 왼쪽 아래나 오른쪽 아래 공간으로 굴러갑니다. 주어진 m개의 공간을 모두 지나면서 n-1번 행까지 굴러가는 경우의 수를 구합니다.`,
    idea: `dp[j][k] = (j, k) 공간에 도달하는 경우의 수이고, 아래로 dp[j+1][k]와 dp[j+1][k+1]에 더해 퍼뜨립니다(파스칼의 삼각형). 반드시 지나야 하는 공간을 행 순서로 정렬한 뒤, 그 행까지 채우고 나면 그 행의 다른 공간 값을 모두 0으로 지워 "반드시 그 공간을 지난 경우"만 남깁니다. 마지막 행의 합이 답입니다.`,
    input: `${N}\n${M}\n${MUST.map(p => p.join(' ')).join('\n')}`,
    output: '4',
    inputNote: `6행이고 (2, 1)과 (4, 3)을 꼭 지나야 합니다(입력 순서와 상관없이 행 순으로 처리합니다).`,
    ranges: [[21, 22], [28, 55]],
    legend: [['cur', '방금 채운 행'], ['path', '꼭 지나야 하는 공간'], ['dead', '지운 칸 (0)'], ['vis', '채운 칸']],
    gen() {
      const dp = Array.from({ length: N }, () => Array(N).fill(0)); dp[0][0] = 1;
      const pos = [[0, 0], ...MUST].sort((a, b) => a[0] - b[0]);
      const rec = recorder();
      const st = { dp: dp.map(r => r.slice()), upto: 0, row: -1, dead: [] };
      const vars = () => [['채운 행', st.upto]];
      rec.push(29, `(0, 0)에 1을 두고, 꼭 지나야 하는 공간을 행 순서로 정렬했습니다: ${pos.slice(1).map(p => `(${p[0]}, ${p[1]})`).join(', ')}.`, st, vars());
      const fill = (a, b) => { for (let j = a; j < b; j++) for (let k = 0; k <= j; k++) { dp[j + 1][k] += dp[j][k]; dp[j + 1][k + 1] += dp[j][k]; } };
      const dead = [];
      for (let i = 1; i <= M; i++) {
        const [r, c] = pos[i];
        fill(pos[i - 1][0], r);
        Object.assign(st, { dp: dp.map(x => x.slice()), upto: r, row: r, dead: dead.slice() });
        rec.push(33, `${pos[i - 1][0]}행부터 ${r}행까지 아래로 퍼뜨립니다. ${r}행: ${dp[r].slice(0, r + 1).join(', ')}.`, st, vars());
        const removed = [];
        for (let j = 0; j <= r; j++) { if (j === c) continue; if (dp[r][j]) removed.push(j); dp[r][j] = 0; dead.push([r, j]); }
        Object.assign(st, { dp: dp.map(x => x.slice()), dead: dead.slice() });
        rec.push(53, `(${r}, ${c})를 꼭 지나야 하므로 ${r}행의 나머지 칸을 0으로 지웁니다. 이제 ${r}행에는 (${r}, ${c})의 ${dp[r][c]}가지만 남습니다.`.replace(`(${r}, ${c})를`, J(`(${r}, ${c})`, '을/를')), st, vars());
      }
      fill(pos[M][0], N - 1);
      const sum = dp[N - 1].reduce((a, b) => a + b, 0);
      Object.assign(st, { dp: dp.map(x => x.slice()), upto: N - 1, row: N - 1 });
      rec.push(36, `마지막 행까지 퍼뜨리면 ${N - 1}행이 ${dp[N - 1].join(', ')}입니다.`, st, vars());
      rec.push(22, `${N - 1}행의 합 ${sum}이 경우의 수이고, 실제 실행 결과와 같습니다.`.replace(`합 ${sum}이`, `합 ${J(sum, '이/가')}`), st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(N, N, k => {
        const j = Math.floor(k / N), c = k % N;
        if (c > j) return { cls: 'blank', t: '' };
        const must = MUST.some(([a, b]) => a === j && b === c);
        const isDead = s.dead.some(([a, b]) => a === j && b === c);
        if (j > s.upto) return { cls: must ? 'path' : '', t: '' };
        const cls = must ? 'path' : isDead ? 'dead' : j === s.row ? 'cur' : s.dp[j][c] ? 'vis' : '';
        return { cls, t: s.dp[j][c] };
      });
    },
  };
}
