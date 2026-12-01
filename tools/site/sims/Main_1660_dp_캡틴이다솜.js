// ───────── 1660 캡틴 이다솜 ─────────
{
  const N = 40, COLS = 10;

  SIMS['Main_1660_dp_캡틴이다솜'] = {
    summary: `대포알 N개로 사면체 모양 더미를 여러 개 만들려 합니다. k층 사면체에 드는 대포알 수는 1, 4, 10, 20, 35, …(삼각수의 누적합)입니다. 대포알을 남김없이 써서 만들 수 있는 사면체 더미 개수의 최솟값을 구합니다.`,
    idea: `사면체 수를 동전으로 보는 "최소 동전 개수" 문제입니다. 삼각수 triangle을 1, 3, 6, …으로 늘리며 그 누적합 tower(사면체 수)를 구하고, 각 tower마다 dp[j] = min(dp[j], dp[j - tower] + 1)을 j = tower부터 N까지 갱신합니다. 같은 사면체를 여러 번 써도 되므로 j를 앞에서부터 돕니다.`,
    input: `${N}`,
    output: '2',
    inputNote: `대포알 40개입니다. 가장 큰 사면체 35부터 쓰면 35 + 4 + 1로 3개가 되지만, 20 + 20이면 2개로 충분합니다. 그래서 욕심 대신 dp로 모든 조합을 따집니다.`,
    ranges: [[11, 20]],
    legend: [['cur', '이번 사면체로 줄어든 칸'], ['vis', '값이 정해진 칸 (값 = 최소 더미 수)'], ['path', '답 dp[N]']],
    gen() {
      const INF = 1e9, dp = Array(N + 1).fill(INF); dp[0] = 0;
      const rec = recorder();
      const st = { dp: dp.slice(), ch: [], fin: false, tower: '-' };
      const vars = () => [['tower', st.tower]];
      rec.push(14, `dp[0] = 0이고 나머지는 아직 만들 수 없는 큰 값으로 둡니다.`, st, vars());
      for (let i = 1, tri = 1, tower = 1; tower <= N; i++, tri += i, tower += tri) {
        const ch = [];
        for (let j = tower; j <= N; j++) if (dp[j - tower] + 1 < dp[j]) { dp[j] = dp[j - tower] + 1; ch.push(j); }
        Object.assign(st, { dp: dp.slice(), ch, tower });
        rec.push(17, `${i}층 사면체(대포알 ${tower}개)를 써 봅니다. dp[j - ${tower}] + 1이 더 작은 ${ch.length}칸이 줄었습니다${ch.length ? `(예: dp[${ch[ch.length - 1]}] = ${dp[ch[ch.length - 1]]})` : ''}.`, st, vars());
      }
      Object.assign(st, { ch: [], fin: true });
      rec.push(20, `다음 사면체는 ${N}개보다 커서 멈춥니다. dp[${N}] = ${dp[N]}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, R = Math.ceil((N + 1) / COLS);
      return gridSvg(R, COLS, k => {
        if (k > N) return { cls: 'blank', t: '' };
        const v = s.dp[k] >= 1e9 ? '∞' : s.dp[k];
        return { cls: s.fin && k === N ? 'path' : s.ch.includes(k) ? 'cur' : v !== '∞' ? 'vis' : '', t: v, corner: k };
      });
    },
  };
}
