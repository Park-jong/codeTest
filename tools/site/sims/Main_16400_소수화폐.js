// ───────── 16400 소수 화폐 ─────────
{
  const N = 12;

  SIMS['Main_16400_소수화폐'] = {
    summary: `N 이하의 모든 소수 금액짜리 화폐가 무한히 있을 때, 금액 N을 만드는 방법의 수를 구합니다. 같은 화폐들을 순서만 바꾼 것은 같은 방법으로 셉니다(123,456,789로 나눈 나머지).`,
    idea: `먼저 에라토스테네스의 체로 N 이하의 소수를 구합니다. 그다음 동전 교환 DP처럼 dp[j] = 금액 j를 만드는 방법 수로 두고, 소수를 하나씩 추가하며 dp[j] += dp[j - 소수]를 j가 커지는 방향으로 갱신합니다. 화폐를 바깥 반복에 두기 때문에 같은 조합을 순서만 바꿔 여러 번 세지 않습니다.`,
    input: `${N}`,
    output: '7',
    inputNote: `N = 12입니다. 소수 2, 3, 5, 7, 11을 차례로 써 보며 각 금액을 만드는 방법 수가 늘어나는 모습을 봅니다.`,
    ranges: [[18, 44]],
    legend: [['cur', '이번 소수로 값이 늘어난 금액'], ['vis', '지금까지 만들 수 있는 금액']],
    gen() {
      const isNot = Array(N + 1).fill(false), primes = [];
      for (let i = 2; i <= N; i++) { if (isNot[i]) continue; primes.push(i); for (let j = i; j <= N; j += i) isNot[j] = true; }
      const dp = Array(N + 1).fill(0); dp[0] = 1;
      const rec = recorder();
      const st = { dp: dp.slice(), ch: [], p: null };
      const vars = () => [['소수', st.p ?? '-'], ['dp[N]', dp[N]]];
      rec.push(36, `체로 구한 ${N} 이하의 소수는 ${primes.join(', ')}입니다. dp[0] = 1(아무것도 안 쓰는 방법)에서 시작합니다.`, st, vars());
      for (const p of primes) {
        const before = dp.slice();
        for (let j = p; j <= N; j++) dp[j] = (dp[j] + dp[j - p]) % 123456789;
        const ch = dp.map((v, j) => v !== before[j] ? j : -1).filter(j => j >= 0);
        Object.assign(st, { dp: dp.slice(), ch, p });
        rec.push(39, `${p}원 화폐를 추가합니다. j = ${p}부터 ${J(`dp[j] += dp[j - ${p}]`, '으로/로')} 갱신하면 ${ch.length ? `금액 ${ch.join(', ')}의 방법 수가 늘어납니다` : '늘어나는 금액이 없습니다'}. 지금 dp[${N}] = ${dp[N]}입니다.`, st, vars());
      }
      Object.assign(st, { ch: [], p: null });
      rec.push(43, `금액 ${J(N, '을/를')} 만드는 방법은 ${dp[N]}가지이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(s.dp, { base: 0, caption: '금액 j를 만드는 방법 수 dp[j]', cls: j => s.ch.includes(j) ? 'cur' : s.dp[j] ? 'vis' : '' });
    },
  };
}
