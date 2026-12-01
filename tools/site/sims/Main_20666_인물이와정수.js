// ───────── 20666 인물이와 정수 ─────────
{
  const N = 5, M = 3, C = [4, 2, 6, 3, 5], TIPS = [[2, 3, 5], [4, 5, 4], [1, 2, 3]];

  SIMS['Main_20666_인물이와정수'] = {
    summary: `몬스터 N마리 중 M마리를 하나씩 잡으면 게임을 깹니다. i번 몬스터를 잡으면 i번 아이템을 얻고, 팁 (a, b, t)는 a번 아이템 없이 b번 몬스터를 잡으면 난이도가 t만큼 오른다는 뜻입니다. 게임 난이도는 잡은 몬스터 난이도의 최댓값일 때, 이를 최소로 하는 값을 구합니다.`,
    idea: `처음에는 아이템이 하나도 없으니 모든 팁을 미리 더해 둡니다. 그다음 지금 가장 쉬운 몬스터를 우선순위 큐에서 꺼내 잡고(최댓값 갱신), 그 몬스터의 아이템 덕분에 쉬워지는 몬스터의 난이도를 빼서 새 값으로 다시 넣습니다. 이미 잡은 몬스터나 예전 값으로 들어 있는 항목은 꺼낼 때 건너뜁니다. 항상 가장 쉬운 것부터 잡는 것이 최댓값을 가장 작게 만듭니다.`,
    input: `${N} ${M}\n${C.join(' ')}\n${TIPS.length}\n${TIPS.map(t => t.join(' ')).join('\n')}`,
    output: '4',
    inputNote: `팁 때문에 처음에는 2번(+3), 3번(+5), 5번(+4) 몬스터가 어렵습니다. 4번, 1번 몬스터를 먼저 잡으면 5번과 2번이 다시 쉬워집니다.`,
    ranges: [[26, 59]],
    legend: [['cur', '지금 잡는 몬스터'], ['vis', '이미 잡은 몬스터'], ['fresh', '아이템 덕분에 쉬워진 몬스터']],
    gen() {
      const level = C.slice(), items = Array.from({ length: N }, () => []);
      TIPS.forEach(([a, b, t]) => { level[b - 1] += t; items[a - 1].push([b - 1, t]); });
      const pq = level.map((v, i) => [v, i]), vis = Array(N).fill(false);
      let loop = 0, max = 0;
      const rec = recorder();
      const st = { level: level.slice(), vis: vis.slice(), cur: -1, fresh: [] };
      const vars = () => [['잡은 수', loop], ['max', max]];
      const snap = (line, msg, cur = -1, fresh = []) => { Object.assign(st, { level: level.slice(), vis: vis.slice(), cur, fresh }); rec.push(line, msg, st, vars()); };
      snap(31, `아이템이 없는 상태라 팁의 증가량을 모두 미리 더합니다: ${TIPS.map(([a, b, t]) => `${b}번 +${t}`).join(', ')}.`, -1, TIPS.map(t => t[1] - 1));
      while (loop < M) {
        pq.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
        const [lv, cur] = pq.shift();
        if (vis[cur]) { snap(46, `${cur + 1}번 몬스터(예전 값 ${lv})는 이미 잡아서 건너뜁니다.`, cur); continue; }
        vis[cur] = true; max = Math.max(max, lv);
        const fr = [];
        for (const [b, t] of items[cur]) { level[b] -= t; if (vis[b]) continue; pq.push([level[b], b]); fr.push(`${b + 1}번 ${level[b] + t} → ${level[b]}`); }
        loop++;
        snap(48, `가장 쉬운 ${cur + 1}번 몬스터(난이도 ${lv})를 잡습니다. max = ${max}.${fr.length ? ` ${cur + 1}번 아이템을 얻어 ${J(fr.join(', '), '으로')} 쉬워집니다.` : ''}`, cur, items[cur].map(x => x[0]).filter(b => !vis[b]));
      }
      snap(59, `${M}마리를 잡았습니다. 게임 난이도의 최솟값은 ${max}이고, 실제 실행 결과와 같습니다.`);
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(s.level, { base: 1, caption: `팁: ${TIPS.map(([a, b, t]) => `${a}번 없이 ${b}번 +${t}`).join(' · ')}`, cls: i => i === s.cur ? 'cur' : s.fresh.includes(i) ? 'fresh' : s.vis[i] ? 'vis' : '' });
    },
  };
}
