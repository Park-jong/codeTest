// ───────── 12907 동물원 ─────────
{
  const ANS = [0, 1, 0, 2, 1, 3, 2], N = ANS.length;

  SIMS['Main_12907_동물원'] = {
    summary: `토끼와 고양이만 있는 동물원에서 모든 동물이 "같은 종 중 나보다 키 큰 동물 수"를 대답했습니다. 각 대답을 토끼와 고양이 중 누가 했는지 정하는 가능한 조합의 수를 구합니다.`,
    idea: `한 종에서 대답은 0, 1, 2, …처럼 0부터 빠짐없이 하나씩 나옵니다. 그래서 대답 k의 개수는 2 이하이고, k가 커질수록 개수가 늘면 안 됩니다. 대답 0이 1~2개면 시작 조합은 2가지(어느 종이 0을 말했는지)이고, k의 개수가 2이면 두 대답을 두 종에 나누는 방법이 2배가 됩니다. 앞이 2개였는데 지금 1개면, 이 대답을 어느 종 줄에 이을지 2가지라 또 2배가 됩니다.`,
    input: `${N}\n${ANS.join(' ')}`,
    output: '16',
    inputNote: `대답 7개입니다. 0, 1, 2가 두 번씩, 3이 한 번 나와서 한 종은 0~3, 다른 종은 0~2까지 대답했습니다.`,
    ranges: [[22, 60]],
    legend: [['cur', '지금 보는 대답 k의 개수'], ['vis', '확인한 대답'], ['trybad2', '조건을 어긴 곳']],
    gen() {
      const size = Array(41).fill(0);
      ANS.forEach(a => size[a]++);
      const maxK = Math.max(...ANS) + 1;
      const rec = recorder();
      let result = size[0] === 1 || size[0] === 2 ? 2 : 0;
      const st = { k: 0, bad: -1 };
      const vars = () => [['result', result]];
      rec.push(23, `대답을 값별로 셉니다. 대답 0이 ${size[0]}개라 ${result ? '어느 종이 0을 말했는지에 따라 시작 조합은 2가지' : '조합을 만들 수 없어 0'}입니다.`, st, vars());
      for (let i = 1; i <= maxK; i++) {
        const prev = size[i - 1], cur = size[i];
        let msg, line;
        if (prev < cur) { result = 0; msg = `대답 ${i}이 ${cur}개로 ${i - 1}의 ${prev}개보다 많아 불가능합니다. 0이 됩니다.`; line = 51; st.bad = i; }
        else if (cur === 2) { result *= 2; msg = `대답 ${i}이 2개라 두 종이 하나씩 말했습니다. 어느 쪽이 누구인지 2가지라 ×2 → ${result}.`; line = 54; }
        else if (prev === 2 && cur === 1) { result *= 2; msg = `대답 ${i - 1}은 2개, ${i}은 1개라 한 종의 줄만 이어집니다. 어느 종의 줄인지 2가지라 ×2 → ${result}.`; line = 57; }
        else { msg = cur === 0 ? `대답 ${i}은 없습니다. 여기서부터 끝(40)까지는 개수가 0이라 조합 수가 그대로입니다.` : `대답 ${i}이 1개이고 앞도 1개라 이어지는 줄이 정해져 있어 그대로입니다.`; line = 59; }
        st.k = i;
        rec.push(line, msg.replace(/대답 (\d+)이/g, (m, d) => `대답 ${J(d, '이/가')}`).replace(/대답 (\d+)은/g, (m, d) => `대답 ${J(d, '은/는')}`).replace(/(\d+)의 /g, (m, d) => `${d}의 `), st, vars());
        if (cur === 0 || result === 0) break;
      }
      st.k = -1;
      rec.push(24, `가능한 조합의 수는 ${result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      st.size = size;
      rec.frames.forEach(f => { f.s.size = size.slice(0, maxK + 1); });
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(s.size, { base: 0, caption: '대답 값별 개수', cls: k => k === s.bad ? 'trybad2' : k === s.k ? 'cur' : s.k < 0 || k < s.k ? 'vis' : '' });
    },
  };
}
