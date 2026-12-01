// ───────── 2026 소풍 ─────────
{
  const K = 3, N = 6;
  const FR = [[1, 2], [1, 3], [1, 5], [2, 4], [3, 4], [3, 5], [4, 5], [5, 6], [4, 6]];
  const POS = [[90, 70], [250, 40], [170, 215], [400, 90], [330, 230], [460, 240]];

  SIMS['Main_2026_소풍'] = {
    summary: `학생 N명과 친구 관계 F개가 있습니다. 서로 모두 친구인 K명을 골라 소풍을 보내려고 할 때, 가능한 조합 중 번호를 오름차순으로 나열한 것이 사전순으로 가장 앞선 것을 출력합니다. 없으면 -1입니다.`,
    idea: `친구 관계를 작은 번호 → 큰 번호 방향으로만 저장하면, 번호가 커지는 순서로만 학생을 더하게 되어 같은 조합을 여러 번 보지 않습니다. 작은 번호부터 시작해 DFS로 한 명씩 더하는데, 새 학생은 지금까지 고른 모든 학생과 친구여야 합니다. 남은 친구 수가 모자라면(친구 수 + 지금 인원 < K) 바로 돌아오고, 처음 K명을 채운 순간이 사전순으로 가장 앞선 답입니다.`,
    input: `${K} ${N} ${FR.length}\n${FR.map(f => f.join(' ')).join('\n')}`,
    output: '1\n3\n5',
    inputNote: `3명을 고릅니다. 1번에서 시작해 2번을 넣으면 1, 2번 모두와 친구인 세 번째 학생이 없어 되돌아가고, 3번을 넣은 뒤 5번에서 완성됩니다.`,
    ranges: [[50, 82]],
    legend: [['done', '지금까지 고른 학생'], ['curn', '지금 넣어 보는 학생'], ['tree', '고른 학생끼리의 친구 관계'], ['front', '이미 고른 학생과 친구가 아니라 건너뛴 학생']],
    gen() {
      const isF = Array.from({ length: N + 1 }, () => Array(N + 1).fill(false));
      const list = Array.from({ length: N + 1 }, () => []);
      FR.forEach(([a, b]) => { const s = Math.min(a, b), g = Math.max(a, b); isF[s][g] = true; list[s].push(g); });
      list.forEach(l => l.sort((a, b) => a - b));
      const res = [];
      const rec = recorder();
      const st = { group: [], cur: -1, skip: -1 };
      const vars = () => [['고른 학생', st.group.join(', ') || '-']];
      rec.push(52, `친구 관계를 작은 번호 → 큰 번호로만 저장했습니다. 1번부터 차례로 첫 학생으로 삼아 DFS를 시작합니다.`, st, vars());
      const go = (num, depth) => {
        res[depth - 1] = num; res.length = depth;
        Object.assign(st, { group: res.slice(), cur: num, skip: -1 });
        if (depth === K) { rec.push(64, `${num}번을 넣어 ${K}명(${res.join(', ')})이 모두 서로 친구가 되었습니다. 처음 찾은 조합이 사전순으로 가장 앞섭니다.`, st, vars()); return true; }
        if (list[num].length + depth < K) { rec.push(67, `${num}번을 넣었지만 ${num}번보다 큰 친구가 ${list[num].length}명뿐이라 ${K}명을 채울 수 없어 되돌아갑니다.`, st, vars()); return false; }
        rec.push(62, `${num}번을 넣습니다(${depth}명). 이제 ${num}번보다 큰 친구 ${list[num].join(', ')} 중 지금까지 고른 모두와 친구인 학생을 찾습니다.`, st, vars());
        outer: for (const i of list[num]) {
          for (let j = 0; j < depth; j++) if (!isF[res[j]][i]) {
            Object.assign(st, { group: res.slice(0, depth), cur: -1, skip: i });
            rec.push(74, `${i}번은 이미 고른 ${res[j]}번과 친구가 아니라 건너뜁니다.`, st, vars());
            continue outer;
          }
          if (go(i, depth + 1)) return true;
          res.length = depth;
        }
        Object.assign(st, { group: res.slice(0, depth), cur: -1, skip: -1 });
        rec.push(81, `${num}번 다음으로 넣을 학생이 없어 되돌아갑니다.`, st, vars());
        return false;
      };
      let ok = false;
      for (let i = 1; i <= N && !ok; i++) ok = go(i, 1);
      Object.assign(st, { cur: -1, skip: -1 });
      rec.push(58, ok ? `답은 ${res.join(', ')}이고, 한 줄에 하나씩 출력합니다. 실제 실행 결과와 같습니다.` : `조건을 만족하는 조합이 없어 -1입니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, g = s.group;
      const edges = FR.map(([a, b]) => ({ u: a - 1, v: b - 1, cls: g.includes(a) && g.includes(b) ? 'tree' : (s.skip > 0 && (a === s.skip || b === s.skip) && g.includes(a === s.skip ? b : a)) ? '' : '' }));
      return graphSvg(POS, edges, i => ({ label: i + 1, cls: i + 1 === s.cur ? 'done curn' : g.includes(i + 1) ? 'done' : i + 1 === s.skip ? 'front' : '' }), 290);
    },
  };
}
