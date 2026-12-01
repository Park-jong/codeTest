// ───────── 2437 저울 ─────────
{
  const W = [6, 1, 15, 2, 1, 3], N = W.length;

  SIMS['Main_2437_greedy_저울'] = {
    summary: `무게가 양의 정수인 저울추 N개가 있습니다. 추들을 한쪽 접시에만 올려 잴 수 없는 양의 정수 무게 중 가장 작은 값을 구합니다.`,
    idea: `추를 가벼운 순으로 정렬하고, "지금까지의 추로 1 ~ sum-1을 모두 잴 수 있다"는 상태를 유지합니다(처음 sum = 1). 다음 추 w가 sum 이하라면 기존 무게에 w를 더해 sum-1+w까지 빈틈없이 잴 수 있으므로 sum += w입니다. w가 sum보다 크면 sum은 어떻게 해도 만들 수 없으니 그 값이 답입니다.`,
    input: `${N}\n${W.join(' ')}`,
    output: '14',
    inputNote: `추 6개를 정렬하면 1, 1, 2, 3, 6, 15입니다. 앞의 다섯 개로 1~13을 모두 잴 수 있지만 마지막 추 15가 14보다 커서 14는 잴 수 없습니다.`,
    ranges: [[17, 23]],
    legend: [['path', '이어 붙인 추'], ['cur', '지금 보는 추'], ['trybad2', 'sum보다 커서 빈틈이 생기는 추']],
    gen() {
      const w = W.slice().sort((a, b) => a - b);
      const rec = recorder();
      let sum = 1;
      const st = { w, k: -1, bad: false, sum };
      const vars = () => [['sum (잴 수 없는 첫 후보)', sum]];
      rec.push(18, `추를 정렬하면 ${w.join(', ')}입니다. 아직 아무 추도 없어 잴 수 있는 무게는 0뿐이고 sum = 1입니다.`, st, vars());
      for (let i = 0; i < N; i++) {
        if (sum >= w[i]) { const prev = sum; sum += w[i]; Object.assign(st, { k: i, bad: false, sum }); rec.push(20, `추 ${w[i]} ≤ sum ${J(prev, '이라/라')} ${prev === 1 ? `이 추로 1까지` : `1 ~ ${prev - 1}에 ${J(w[i], '을/를')} 더해 ${sum - 1}까지`} 빈틈없이 잴 수 있습니다. sum = ${sum}.`, st, vars()); }
        else { Object.assign(st, { k: i, bad: true, sum }); rec.push(21, `추 ${w[i]} > sum ${J(sum, '이라/라')} ${sum}은 어떻게 해도 잴 수 없습니다.`.replace(`${sum}은`, J(sum, '은/는')), st, vars()); break; }
      }
      rec.push(23, `잴 수 없는 가장 작은 무게는 ${sum}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(s.w, { base: 0, caption: `정렬한 추 (지금까지 1 ~ ${s.sum - 1}을 잴 수 있음)`, cls: i => i === s.k ? (s.bad ? 'trybad2' : 'cur') : i < s.k ? 'path' : '' });
    },
  };
}
