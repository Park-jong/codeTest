// ───────── 1082 방 번호 ─────────
{
  const COST = [5, 4, 6, 7], N = COST.length, MONEY = 22;

  SIMS['Main_1082_greedy_방번호'] = {
    summary: `숫자 0 ~ N-1을 사는 가격이 각각 정해져 있고, 같은 숫자를 여러 번 살 수 있습니다. 가진 돈 M원 안에서 숫자를 사 만들 수 있는 가장 큰 방 번호를 구합니다(0으로 시작하면 안 되고, 0 하나는 가능).`,
    idea: `큰 수는 자릿수가 많을수록 큽니다. 첫 자리는 0이 될 수 없으니 1 이상 중 가장 싼 숫자를 하나 사고, 남은 돈으로 전체에서 가장 싼 숫자를 최대한 사면 최대 자릿수가 나옵니다. 그다음 앞자리부터 큰 숫자를 먼저 시도해, 그 숫자를 사도 남은 자리를 가장 싼 숫자로 채울 돈이 남으면 확정합니다.`,
    input: `${N}\n${COST.join(' ')}\n${MONEY}`,
    output: '21111',
    inputNote: `숫자 0~3의 가격이 5, 4, 6, 7이고 22원이 있습니다. 1이 가장 싸서 1로만 채우면 5자리이고, 남는 돈으로 앞자리를 더 큰 숫자로 바꿀 수 있는지 봅니다.`,
    ranges: [[29, 64]],
    legend: [['path', '확정한 자리'], ['cur', '지금 고른 숫자']],
    gen() {
      const rec = recorder();
      let min = Infinity; for (let i = 1; i < N; i++) min = Math.min(min, COST[i]);
      const st = { digits: [], cur: -1, len: 0 };
      const vars = () => [['남은 돈', st.remain ?? MONEY]];
      if (min > MONEY) { rec.push(36, `1 이상인 숫자를 하나도 살 수 없어 0입니다.`, st, vars()); return rec.frames; }
      const minAll = Math.min(COST[0], min);
      const len = Math.floor((MONEY - min) / minAll) + 1;
      Object.assign(st, { len, remain: MONEY });
      rec.push(41, `첫 자리용으로 1 이상 중 가장 싼 숫자(${min}원)를 하나 사고, 남은 ${MONEY - min}원으로 가장 싼 숫자(${minAll}원)를 ${Math.floor((MONEY - min) / minAll)}개 더 살 수 있으니 최대 ${len}자리입니다.`, st, vars());
      let remain = MONEY, count = len - 1;
      const digits = [];
      while (count >= 0) {
        const tried = [];
        for (let i = N - 1; i >= 0; i--) {
          if (minAll * count <= remain - COST[i]) { digits.push(i); remain -= COST[i]; Object.assign(st, { digits: digits.slice(), cur: digits.length - 1, remain }); rec.push(52, `${digits.length}번째 자리: ${tried.length ? `더 큰 ${J(tried.join(', '), '은/는')} 사면 돈이 모자라고, ` : ''}${i}을 사도 남은 ${count}자리를 ${minAll}원씩 채울 수 있어 ${i}로 정합니다(남은 돈 ${remain}).`.replace(/, (\d)을 사도/, (m, d) => `, ${J(d, '을/를')} 사도`).replace(/^(\d+번째 자리: )(\d)을 사도/, (m, a, d) => `${a}${J(d, '을/를')} 사도`).replace(` ${i}로 정합니다`, ` ${J(i, '으로/로')} 정합니다`), st, vars()); count--; break; }
          tried.push(i);
        }
      }
      Object.assign(st, { cur: -1 });
      rec.push(59, `만들 수 있는 가장 큰 방 번호는 ${digits.join('')}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52;
      let o = `<text class="cap" x="6" y="18" style="font-size:12px">숫자별 가격</text>`;
      COST.forEach((c, i) => { o += `<g class="ac"><rect x="${6 + i * S}" y="26" width="${S - 6}" height="40" rx="6"/><text x="${6 + i * S + (S - 6) / 2}" y="44" text-anchor="middle" style="font-weight:700">${i}</text><text class="cn" x="${6 + i * S + (S - 6) / 2}" y="60" text-anchor="middle">${c}원</text></g>`; });
      o += `<text class="cap" x="6" y="94" style="font-size:12px">방 번호 (${s.len}자리)</text>`;
      for (let k = 0; k < s.len; k++) { const d = s.digits[k]; o += `<g class="ac ${k === s.cur ? 'cur' : d != null ? 'path' : ''}"><rect x="${6 + k * S}" y="102" width="${S - 6}" height="44" rx="6"/><text x="${6 + k * S + (S - 6) / 2}" y="130" text-anchor="middle" style="font-size:20px">${d ?? ''}</text></g>`; }
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(12 + N * S, 12 + Math.max(s.len, 1) * S)} 156" role="img" aria-label="방 번호 만들기">${o}</svg>`;
    },
  };
}
