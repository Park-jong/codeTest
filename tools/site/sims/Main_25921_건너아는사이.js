// ───────── 25921 건너 아는 사이 ─────────
{
  const N = 15;

  SIMS['Main_25921_건너아는사이'] = {
    summary: `1~N번 사람 중 두 사람이 함께 식사하면 친구가 되는데, 가격은 두 번호가 서로소이면 큰 번호, 아니면 최대공약수입니다. 모든 사람이 친구 관계로 이어지도록(건너 아는 사이) 할 때 가격 합의 최솟값을 구합니다.`,
    idea: `k ≥ 2인 사람마다 한 번씩은 다른 사람과 이어져야 합니다. k를 가장 싸게 잇는 방법은 k의 가장 작은 소인수 p와 이어 가격 p를 내는 것이고(최대공약수가 p), p가 소수 자신이면 1번과 이어 가격 p를 냅니다. 그래서 답은 2~N의 "가장 작은 소인수" 합입니다. 에라토스테네스의 체로 작은 수부터 지우며, 아직 안 지워진 배수에 그 수를 더하면 됩니다.`,
    input: `${N}`,
    output: '59',
    inputNote: `N = 15입니다. 2의 배수에는 2, 그다음 남은 3의 배수에는 3을 더하는 식으로 체를 돌립니다.`,
    ranges: [[14, 34]],
    legend: [['cur', '지금 체로 거르는 수'], ['fresh', '이번에 지운 배수 (아래 = 더한 가격)'], ['vis', '앞에서 이미 지운 수']],
    gen() {
      const done = Array(N + 1).fill(false), cost = Array(N + 1).fill(null);
      let result = 0;
      const rec = recorder();
      const st = { cost: cost.slice(), cur: -1, fresh: [] };
      const vars = () => [['result', result]];
      rec.push(17, `2부터 ${N}까지 차례로, 아직 지워지지 않은 수를 만나면 그 수의 배수 중 남은 것들을 지우며 가격을 더합니다.`, st, vars());
      for (let i = 2; i <= N; i++) {
        if (done[i]) continue;
        const fresh = [];
        for (let k = i; k <= N; k += i) if (!done[k]) { done[k] = true; cost[k] = i; fresh.push(k); result += i; }
        Object.assign(st, { cost: cost.slice(), cur: i, fresh });
        rec.push(29, `${i}은 아직 남아 있으니 소수입니다. 남은 배수 ${fresh.join(', ')}의 가장 작은 소인수가 ${i}이므로 ${fresh.length}명 × ${i} = ${fresh.length * i}을 더합니다.`.replace(`${i}은`, J(i, '은/는')).replace(`${fresh.length * i}을`, J(fresh.length * i, '을/를')), st, vars());
      }
      Object.assign(st, { cur: -1, fresh: [] });
      rec.push(19, `2~${N}의 가장 작은 소인수를 모두 더한 ${J(result, '이/가')} 최소 가격이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const vals = Array.from({ length: N - 1 }, (_, k) => k + 2);
      let svg = arraySvg(vals, { base: 2, caption: '사람 번호 (아래 = 가장 작은 소인수로 낸 가격)', cls: k => { const v = k + 2; return v === s.cur ? 'cur' : s.fresh.includes(v) ? 'fresh' : s.cost[v] != null ? 'vis' : ''; } });
      // 인덱스 대신 가격을 아래에 표시
      const S = Math.min(46, Math.floor(472 / (N - 1)));
      let extra = '';
      vals.forEach((v, k) => { if (s.cost[v] != null) extra += `<text x="${4 + k * S + S / 2}" y="${34 + S + 30}" text-anchor="middle" style="font-size:12px;font-weight:700">+${s.cost[v]}</text>`; });
      return svg.replace('</svg>', `${extra}</svg>`);
    },
  };
}
