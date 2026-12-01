// ───────── 1765 닭싸움 팀 정하기 ─────────
{
  const N = 8;
  const REL = [['F', 1, 2], ['E', 2, 3], ['E', 2, 4], ['E', 5, 3], ['F', 6, 7], ['E', 7, 4]];
  const POS = [[60, 70], [170, 70], [280, 150], [170, 230], [390, 70], [60, 250], [60, 160], [440, 230]];

  SIMS['Main_1765_닭싸움팀정하기'] = {
    summary: `학생 n명 사이의 관계가 "친구(F)" 또는 "원수(E)"로 주어집니다. 내 친구의 친구는 내 친구이고, 내 원수의 원수도 내 친구입니다. 친구끼리는 같은 팀이 되도록 팀을 나눌 때, 만들 수 있는 팀 수의 최댓값을 구합니다.`,
    idea: `친구 관계는 바로 유니온 파인드로 합칩니다. 원수 관계는 사람마다 원수 목록에 모아 두었다가, 한 사람의 원수들은 "원수의 원수"끼리라 모두 친구이므로 목록의 첫 사람과 나머지를 전부 합칩니다. 마지막에 서로 다른 대표의 개수가 팀 수입니다.`,
    input: `${N}\n${REL.length}\n${REL.map(r => r.join(' ')).join('\n')}`,
    output: '3',
    inputNote: `학생 8명입니다. 2번의 원수인 3, 4번은 서로 친구가 되고, 3번의 원수인 2, 5번, 4번의 원수인 2, 7번도 친구가 됩니다. 8번은 아무 관계가 없어 혼자 한 팀입니다.`,
    ranges: [[16, 82]],
    legend: [['tree', '친구 관계'], ['skip', '원수 관계 (점선)'], ['curn', '방금 같은 팀으로 합친 학생']],
    gen() {
      const set = Array.from({ length: N }, (_, i) => i), en = Array.from({ length: N }, () => []);
      const find = a => a === set[a] ? a : (set[a] = find(set[a]));
      const union = (a, b) => { const ra = find(a), rb = find(b); if (ra === rb) return false; set[rb] = ra; return true; };
      const root = a => { while (set[a] !== a) a = set[a]; return a; };
      const rec = recorder();
      const st = { shown: 0, hl: [], badge: [] };
      const vars = () => [['팀 수', new Set(st.badge).size]];
      const snap = (line, msg, hl = []) => { Object.assign(st, { hl, badge: Array.from({ length: N }, (_, i) => root(i) + 1) }); rec.push(line, msg, st, vars()); };
      snap(16, `모두 자기 자신이 대표인 집합으로 시작합니다. 배지는 그 학생이 속한 팀의 대표 번호입니다.`);
      REL.forEach(([r, a, b], k) => {
        st.shown = k + 1;
        if (r === 'F') { union(a - 1, b - 1); snap(25, `${a}번과 ${b}번은 친구이므로 바로 같은 팀으로 합칩니다.`, [a - 1, b - 1]); }
        else { en[a - 1].push(b - 1); en[b - 1].push(a - 1); snap(27, `${a}번과 ${b}번은 원수입니다. 서로의 원수 목록에 넣어 둡니다(${a}번: ${en[a - 1].map(x => x + 1).join(', ')} / ${b}번: ${en[b - 1].map(x => x + 1).join(', ')}).`); }
      });
      for (let i = 0; i < N; i++) {
        if (en[i].length > 1) {
          for (let j = 1; j < en[i].length; j++) union(en[i][0], en[i][j]);
          snap(37, `${i + 1}번의 원수 ${en[i].map(x => x + 1).join(', ')}번은 원수의 원수끼리라 서로 친구입니다. 모두 같은 팀으로 합칩니다.`, en[i].slice());
        }
      }
      const teams = new Set(); for (let i = 0; i < N; i++) teams.add(find(i));
      snap(78, `대표가 서로 다른 팀은 ${teams.size}개이고, 실제 실행 결과와 같습니다.`);
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const edges = REL.slice(0, s.shown).map(([r, a, b]) => ({ u: a - 1, v: b - 1, cls: r === 'F' ? 'tree' : 'skip' }));
      return graphSvg(POS, edges, i => ({ label: i + 1, cls: s.hl.includes(i) ? 'curn' : '', badge: s.badge[i] }), 310);
    },
  };
}
