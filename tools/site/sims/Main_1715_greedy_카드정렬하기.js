// ───────── 1715 카드 정렬하기 ─────────
{
  const CARDS = [30, 10, 40, 20, 50];

  SIMS['Main_1715_greedy_카드정렬하기'] = {
    summary: `정렬된 카드 묶음 N개가 있고 각 묶음의 카드 수가 주어집니다. 두 묶음 A, B를 합치려면 A + B번 비교해야 합니다. 묶음을 두 개씩 계속 합쳐 하나로 만들 때 필요한 비교 횟수 합의 최솟값을 구합니다.`,
    idea: `먼저 합친 묶음은 그 뒤 합칠 때마다 다시 비교에 들어가므로, 작은 묶음일수록 먼저 합쳐야 합니다(허프만 코드와 같은 원리). 우선순위 큐에서 가장 작은 두 묶음을 꺼내 합치고, 그 합을 비용에 더한 뒤 다시 큐에 넣는 일을 하나가 남을 때까지 반복합니다.`,
    input: `${CARDS.length}\n${CARDS.join('\n')}`,
    output: '330',
    inputNote: `묶음 5개(30, 10, 40, 20, 50장)입니다. 순서대로 합치면 비교가 훨씬 많아집니다.`,
    ranges: [[10, 21]],
    legend: [['cur', '이번에 꺼낸 가장 작은 두 묶음'], ['fresh', '방금 합쳐 다시 넣은 묶음']],
    gen() {
      const pq = CARDS.slice().sort((a, b) => a - b);
      let result = 0;
      const rec = recorder();
      const st = { pq: pq.slice(), pick: [], fresh: -1 };
      const vars = () => [['result', result]];
      rec.push(12, `묶음 크기를 모두 우선순위 큐에 넣습니다(작은 순으로 보임).`, st, vars());
      while (pq.length > 1) {
        Object.assign(st, { pq: pq.slice(), pick: [0, 1], fresh: -1 });
        const a = pq.shift(), b = pq.shift(), sum = a + b;
        rec.push(16, `가장 작은 두 묶음 ${a}, ${J(b, '을/를')} 꺼냅니다.`, st, vars());
        result += sum; pq.push(sum); pq.sort((x, y) => x - y);
        Object.assign(st, { pq: pq.slice(), pick: [], fresh: pq.indexOf(sum) });
        rec.push(19, `합치는 데 ${sum}번 비교합니다(누적 ${result}). 합친 ${sum}장 묶음을 다시 큐에 넣습니다.`, st, vars());
      }
      rec.push(21, `묶음이 하나만 남았습니다. 최소 비교 횟수는 ${result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(s.pq, { caption: '우선순위 큐 (작은 순)', cls: i => s.pick.includes(i) ? 'cur' : i === s.fresh ? 'fresh' : '' });
    },
  };
}
