// ───────── 28069 김밥천국의 계단 ─────────
{
  const N = 10, K = 7;

  SIMS['Main_28069_김밥천국의계단'] = {
    summary: `0번 계단에서 출발해 한 번에 "한 칸 오르기" 또는 "지팡이로 i번 계단에서 i + ⌊i/2⌋번 계단으로 순간이동" 중 하나를 합니다. 정확히 K번째 행동에서 N번 계단에 도착할 수 있는지 판단합니다.`,
    idea: `stair[i] = i번 계단에 오는 최소 행동 수입니다. 계단 i에서 i+1과 i + i/2로 가는 값을 앞에서부터 갱신하면 됩니다. 0번 계단에서 지팡이를 쓰면 제자리(0 + 0)라서 남는 행동은 처음에 버릴 수 있으므로, 최소 횟수가 K 이하이기만 하면 가능합니다.`,
    input: `${N} ${K}`,
    output: 'minigimbob',
    inputNote: `10번 계단까지는 최소 7번이 필요합니다(예: 한 칸씩 0→1→2→3→4, 지팡이로 4→6→9, 한 칸 올라 10). K = 7이므로 가능합니다.`,
    ranges: [[19, 31]],
    legend: [['cur', '지금 계단 i'], ['fresh', 'i에서 갈 수 있는 계단'], ['vis', '최소 횟수가 정해진 계단']],
    gen() {
      const s = Array(N + 1).fill(Infinity); s[0] = 0;
      const st = { s: s.slice(), i: -1, to: [] };
      const rec = recorder();
      const vars = () => [['i', st.i < 0 ? '-' : st.i]];
      rec.push(22, `0번 계단은 0번 만에 있습니다. 나머지는 아직 모릅니다(∞).`, st, vars());
      for (let i = 0; i < N; i++) {
        const notes = [];
        if (s[i] + 1 < s[i + 1]) { s[i + 1] = s[i] + 1; notes.push(`한 칸 올라 ${i + 1}번 계단을 ${s[i + 1]}번 만에`); }
        const nx = i + Math.floor(i / 2);
        if (nx <= N && nx !== i + 1 && s[i] + 1 < s[nx]) { s[nx] = s[i] + 1; notes.push(`지팡이로 ${nx}번 계단을 ${s[nx]}번 만에`); }
        Object.assign(st, { s: s.slice(), i, to: [i + 1, nx].filter(x => x <= N && x !== i) });
        const tap = nx === i ? ` 지팡이는 제자리(${i} + ${Math.floor(i / 2)})라 쓸모없습니다.` : nx === i + 1 ? ` 지팡이도 ${nx}번이라 한 칸 오르기와 같습니다.` : nx > N ? ` 지팡이로는 ${nx}번이라 N을 넘습니다.` : '';
        rec.push(27, `${i}번 계단(${s[i]}번 만에 도착)에서: ${notes.length ? notes.join(', ') + ' 갈 수 있게 됩니다.' : '더 줄일 수 있는 계단이 없습니다.'}${tap}`, st, vars());
      }
      Object.assign(st, { i: -1, to: [] });
      rec.push(30, `${N}번 계단의 최소 횟수 ${s[N]}${s[N] <= K ? ' ≤' : ' >'} K = ${K}이므로 ${s[N] <= K ? 'minigimbob' : 'water'}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(s.s.map(v => v === Infinity ? '∞' : v), {
        base: 0, caption: '계단 번호별 최소 행동 수',
        cls: i => i === s.i ? 'cur' : s.to.includes(i) ? 'fresh' : s.s[i] !== Infinity ? 'vis' : '',
      });
    },
  };
}
