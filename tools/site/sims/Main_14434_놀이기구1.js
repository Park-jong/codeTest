// ───────── 14434 놀이기구1 ─────────
{
  const N = 3, M = 2, K = 6;
  const LIMIT = [3, 5];
  const GROW = [1, 2, 1, 3, 2, 1];            // d일째 키가 자라는 아이
  const Q = [[1, 2, 2], [2, 3, 1], [1, 3, 1], [2, 3, 2]];
  const children = Array.from({ length: N + 1 }, () => []);
  GROW.forEach((kid, i) => children[kid].push(i + 1));
  const heightOn = (kid, day) => children[kid].filter(d => d <= day).length;

  SIMS['Main_14434_놀이기구1'] = {
    summary: `처음 키가 모두 0인 아이 N명 중 매일 한 명의 키가 1씩 자랍니다. "아이 i와 j가 함께 놀이기구 k를 타려고 매일 시도한다"는 질의가 여러 개 있고, 두 아이 키의 합이 놀이기구 키제한 이상이면 탈 수 있습니다. 날마다 탑승이 모두 몇 번 일어나는지 구합니다.`,
    idea: `키는 줄지 않으므로 한 질의는 어느 날부터 탈 수 있게 되면 그 뒤로 계속 탑니다. 그래서 질의마다 "처음 탈 수 있는 날"을 이분 탐색으로 찾고, 그날에 +1을 적은 뒤 누적합으로 날마다의 횟수를 만듭니다. mid일의 키는 아이별로 자란 날 목록(children)에서 mid 이하인 날의 개수를 다시 이분 탐색(searchGrow)으로 셉니다.`,
    input: `${N} ${M} ${K} ${Q.length}\n${LIMIT.join(' ')}\n${GROW.join(' ')}\n${Q.map(q => q.join(' ')).join('\n')}`,
    output: '0\n0\n0\n1\n2\n3',
    inputNote: `아이 3명, 놀이기구 2개(키제한 3과 5), 6일, 질의 4개. 마지막 질의는 6일 안에 끝내 못 탑니다.`,
    ranges: [[41, 49], [54, 69]],
    legend: [['cur', 'mid (확인하는 날)'], ['gone', '탐색 범위 밖'], ['dep', '질의한 두 아이의 그날 키'], ['path', '탈 수 있음'], ['dead', '못 탐']],
    gen() {
      const st = { qi: -1, lo: 0, hi: 0, mid: 0, res: null, checks: {}, diff: Array(K).fill(0), ans: Array(K).fill(null), bump: -1, ansAt: -1 };
      const rec = recorder();
      const vars = () => {
        const q = Q[st.qi];
        return [
          ['질의', q ? `아이 ${q[0]} + 아이 ${q[1]} ≥ 놀이기구 ${q[2]} 제한 ${LIMIT[q[2] - 1]}` : '-'],
          ['left / right', q && st.res === null ? `${st.lo} / ${st.hi}` : '-'],
          ['result[]', st.diff.join(' ')],
        ];
      };
      rec.push(41, `아이별로 키가 자란 날을 모아 둡니다. 아이 1: ${children[1].join(', ')}일 · 아이 2: ${children[2].join(', ')}일 · 아이 3: ${children[3].join(', ')}일. 표의 숫자는 그날 키입니다.`, st, vars());
      Q.forEach(([a, b, k], qi) => {
        const L = LIMIT[k - 1];
        Object.assign(st, { qi, lo: 1, hi: K, mid: 0, res: null, checks: {}, bump: -1 });
        rec.push(44, `질의 ${qi + 1}: 아이 ${a}와 아이 ${b}의 키 합이 ${L} 이상이 되는 첫날을 1~${K}일 사이에서 이분 탐색합니다.`, st, vars());
        let result = K + 1, first = qi === 0;
        while (st.lo <= st.hi) {
          st.mid = (st.lo + st.hi) >> 1;
          const c1 = heightOn(a, st.mid), c2 = heightOn(b, st.mid), sum = c1 + c2;
          st.checks[st.mid] = sum;
          const how = first ? ' (각 키는 자란 날 목록에서 mid 이하인 날 수를 searchGrow로 셉니다)' : '';
          first = false;
          if (sum >= L) {
            result = st.mid;
            rec.push(63, `${st.mid}일: 키 ${c1} + ${c2} = ${sum} ≥ ${L}, 탈 수 있습니다${how}. 더 이른 날이 있는지 right = ${st.mid - 1}로 줄입니다.`, st, vars());
            st.hi = st.mid - 1;
          } else {
            rec.push(66, `${st.mid}일: 키 ${c1} + ${c2} = ${sum} < ${L}, 아직 못 탑니다${how}. left = ${st.mid + 1}로 늘립니다.`, st, vars());
            st.lo = st.mid + 1;
          }
        }
        st.res = result; st.mid = 0;
        if (result <= K) {
          st.diff[result - 1]++; st.bump = result - 1;
          rec.push(46, `처음 타는 날은 ${result}일입니다. 그날부터 매일 타므로 result[${result}일]에만 1을 더해 두고, 나중에 누적합으로 펼칩니다.`, st, vars());
        } else {
          rec.push(45, `${K}일까지 키 합이 ${L}에 못 미쳐 한 번도 못 탑니다. Query가 ${K + 1}을 돌려줘서 세지 않습니다.`, st, vars());
        }
      });
      Object.assign(st, { qi: -1, res: null, checks: {}, bump: -1 });
      for (let d = 0; d < K; d++) {
        st.ans[d] = (d ? st.ans[d - 1] : 0) + st.diff[d]; st.ansAt = d;
        rec.push(49, d ? `${d + 1}일 = 전날 ${st.ans[d - 1]} + 이날 새로 타기 시작한 ${st.diff[d]} = ${st.ans[d]}` : `1일 = 이날 새로 타기 시작한 ${st.diff[0]} = ${st.ans[0]}. 이제 result[]를 앞에서부터 누적합니다.`, st, vars());
      }
      st.ansAt = -1;
      rec.push(49, `날마다 탑승 횟수는 ${st.ans.join(', ')}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, q = Q[s.qi], LX = 128, CW = (496 - LX) / K, RH = 34;
      const cx = d => LX + (d - 1) * CW, inRange = d => q && s.res === null && d >= s.lo && d <= s.hi;
      const rows = { head: 8, kid: 46, sum: 46 + N * (RH + 4) + 6 };
      rows.diff = rows.sum + RH + 26; rows.ans = rows.diff + RH + 6;
      let o = `<text class="cap" x="6" y="${rows.head + 21}">날짜</text>`;
      const cell = (x, y, cls, t, corner) => `<g class="ac ${cls}"><rect x="${x + 2}" y="${y}" width="${CW - 4}" height="${RH}" rx="6"/><text x="${x + CW / 2}" y="${y + RH / 2 + 5}" text-anchor="middle">${t ?? ''}</text>${corner ? `<text class="cn" x="${x + 8}" y="${y + 12}">${corner}</text>` : ''}</g>`;
      for (let d = 1; d <= K; d++) {
        const cls = q && s.res === null && d === s.mid ? 'cur' : q && s.res !== null && d === s.res ? 'path' : q && s.res === null && !inRange(d) ? 'gone' : '';
        o += cell(cx(d), rows.head, cls, `${d}일`);
      }
      for (let kid = 1; kid <= N; kid++) {
        const y = rows.kid + (kid - 1) * (RH + 4), on = q && (q[0] === kid || q[1] === kid);
        o += `<text class="cap${q && !on ? ' faded' : ''}" x="6" y="${y + 15}">아이 ${kid}</text><text class="cn${q && !on ? ' faded' : ''}" x="6" y="${y + 29}">자란 날 ${children[kid].join(',')}</text>`;
        for (let d = 1; d <= K; d++) {
          const cls = q && !on ? 'gone' : on && s.res === null && d === s.mid ? 'dep' : '';
          o += cell(cx(d), y, cls, heightOn(kid, d), GROW[d - 1] === kid ? '+1' : '');
        }
      }
      o += `<text class="cap" x="6" y="${rows.sum + 15}">두 아이 키 합</text><text class="cn" x="6" y="${rows.sum + 29}">${q ? `${LIMIT[q[2] - 1]} 이상이면 탐` : '질의마다 확인'}</text>`;
      for (let d = 1; d <= K; d++) {
        const v = s.checks[d];
        o += cell(cx(d), rows.sum, v == null ? 'blank' : v >= LIMIT[q[2] - 1] ? 'path' : 'dead', v);
      }
      o += `<text class="cap" x="6" y="${rows.diff + 15}">result[]</text><text class="cn" x="6" y="${rows.diff + 29}">그날 타기 시작한 수</text>`;
      for (let d = 1; d <= K; d++) o += cell(cx(d), rows.diff, d - 1 === s.bump ? 'cur' : s.diff[d - 1] ? 'vis' : '', s.diff[d - 1]);
      o += `<text class="cap" x="6" y="${rows.ans + 15}">출력 (누적)</text><text class="cn" x="6" y="${rows.ans + 29}">그날 탑승 횟수</text>`;
      for (let d = 1; d <= K; d++) o += cell(cx(d), rows.ans, d - 1 === s.ansAt ? 'cur' : s.ans[d - 1] != null ? 'vis' : 'blank', s.ans[d - 1]);
      return `<svg class="anim-svg" viewBox="0 0 500 ${rows.ans + RH + 8}" role="img" aria-label="날짜별 키 표">${o}</svg>`;
    },
  };
}
