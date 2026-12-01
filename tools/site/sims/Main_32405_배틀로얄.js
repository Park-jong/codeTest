// ───────── 32405 배틀 로얄 ─────────
{
  const D = [3, 1, 2, 4], H = [5, 8, 4, 9], N = D.length;
  const POS = [[250, 50], [420, 150], [250, 250], [80, 150]];

  SIMS['Main_32405_배틀로얄'] = {
    summary: `N명이 원형으로 돌아가며, 자기 차례에 체력이 남아 있으면 다른 모두의 체력을 자기 공격력만큼 깎습니다. 체력이 0 이하인 사람은 아무것도 하지 않고, 한 명만 남으면 그 사람이 승자입니다.`,
    idea: `공격할 때마다 모든 사람의 체력을 깎으면 느리므로, 지금까지의 공격력 총합 totalAttack 하나만 관리합니다. 어떤 사람이 받은 피해는 totalAttack에서 자기 공격만큼 뺀 값입니다. 차례가 온 사람이 이미 그만큼 맞아 쓰러졌다면 방금 더한 공격을 되돌리고 원형 연결 리스트에서 빼서, 다음부터는 건너뜁니다.`,
    input: `${N}\n${D.join(' ')}\n${H.join(' ')}`,
    output: '4',
    inputNote: `공격력 3, 1, 2, 4와 체력 5, 8, 4, 9인 네 명입니다. 체력이 4인 3번이 먼저 쓰러지고, 공격력이 큰 4번이 끝까지 남습니다.`,
    ranges: [[30, 61]],
    legend: [['cur', '지금 차례'], ['done', '살아 있음 (위 = 남은 체력)'], ['curn', '방금 쓰러져 빠짐']],
    gen() {
      const alive = Array(N).fill(true), visit = Array(N).fill(0);
      let total = 0, count = N, p = 0;
      const left = i => H[i] - (total - D[i] * visit[i]);
      const st = { alive: alive.slice(), cur: -1, gone: -1, hp: H.slice() };
      const snap = () => { st.alive = alive.slice(); st.hp = H.map((_, i) => left(i)); };
      const rec = recorder();
      const vars = () => [['totalAttack', total], ['남은 사람', count]];
      snap(); rec.push(31, `공격 총합 0에서 1번부터 시작합니다.`, st, vars());
      const nextAlive = i => { let j = (i + 1) % N; while (!alive[j]) j = (j + 1) % N; return j; };
      while (count > 1) {
        total += D[p]; visit[p]++;
        const got = total - D[p] * visit[p];
        st.cur = p; st.gone = -1;
        if (H[p] <= got) { total -= D[p]; alive[p] = false; count--; st.gone = p; snap(); rec.push(38, `${p + 1}번 차례: 이미 ${got}만큼 맞아 체력 ${J(H[p], "이/가")} 바닥났습니다. 방금 더한 공격 ${J(D[p], "을/를")} 되돌리고 원에서 뺍니다.`, st, vars()); }
        else { snap(); rec.push(34, `${p + 1}번 차례: 받은 피해 ${got} < 체력 ${J(H[p], "이라/라")} 살아 있어 모두에게 ${D[p]}만큼 공격합니다. 공격 총합 ${total}.`, st, vars()); }
        p = nextAlive(p);
      }
      st.cur = p; st.gone = -1;
      rec.push(42, `${p + 1}번만 남아 승자입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, E = [];
      const al = [...Array(N).keys()].filter(i => s.alive[i]);
      al.forEach((i, k) => E.push({ u: i, v: al[(k + 1) % al.length], dir: true, cls: '' }));
      if (al.length < 2) E.length = 0;
      return graphSvg(POS, E, i => ({ label: `${i + 1}`, cls: i === s.gone ? 'cmp' : i === s.cur ? 'cur' : s.alive[i] ? 'done' : 'faded', badge: i === s.gone ? '0' : s.alive[i] ? `${Math.max(0, s.hp[i])}` : null }), 300);
    },
  };
}
