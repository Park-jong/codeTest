// 문제별 시뮬레이션. build-site.mjs가 site-template.html에 끼워 넣는다 (site-anim.js 다음).
// 각 항목은 직접 만든 작은 입력(input)과, 그 입력으로 내 풀이를 실제로 실행한 출력(output)을 담는다.
// gen()은 내 풀이의 흐름을 그대로 따라가며 프레임을 쌓고, frame.line은 풀이 파일의 실제 줄 번호다.
// 풀이를 고쳤다면 `node tools/check-sims.mjs`로 input을 다시 실행해 output과 맞는지 확인한다.
// (문제 원문은 저작권이 있어 옮기지 않고, 직접 쓴 요약과 원문 링크만 둔다)

const SIMS = {};

// ───────── 30985 직장인 파댕이의 사회생활 ─────────
{
  const N = 6, K = 3;
  const EDGES = [[1, 2, 2], [1, 3, 6], [2, 4, 5], [3, 4, 1], [4, 5, 3], [2, 5, 9], [5, 6, 2], [3, 6, 8]];
  const ELEV = [null, 9, -1, 2, -1, 1, -1];
  const POS = { 1: [60, 92], 2: [160, 52], 3: [160, 128], 4: [260, 92], 5: [360, 52], 6: [460, 92] };
  const LABEL_AT = { '2-5': 0.75 }; // 가중치 글자가 다른 배지와 겹치지 않게
  const BAND = [262, 6]; // e=0 → 1층(아래), e=1 → K층(위)
  const floorName = e => e ? `${K}층` : '1층';

  SIMS['Main_30985_직장인파댕이의사회생활'] = {
    summary: `모든 층의 방·복도 배치가 똑같은 K층 건물에서, 1층 1번 방부터 K층 N번 방(사장실)까지 가는 최소 시간을 구합니다. 복도마다 지나는 시간이 있고, 일부 방에는 한 층 올라갈 때마다 정해진 시간이 드는 엘리베이터가 있습니다.`,
    idea: `엘리베이터 비용은 올라가는 층 수에 비례하므로, 중간에 다른 엘리베이터로 갈아타기보다 가장 유리한 엘리베이터 하나로 1층에서 K층까지 한 번에 올라가는 것이 항상 낫습니다. 그래서 상태를 (방, 아직 1층 / 이미 K층) 두 겹으로만 나눠 다익스트라를 돌립니다.`,
    input: `6 8 3\n${EDGES.map(e => e.join(' ')).join('\n')}\n${ELEV.slice(1).join(' ')}`,
    output: '14',
    inputNote: `방 6개, 복도 8개, 3층 건물. 엘리베이터는 1번(층당 9), 3번(층당 2), 5번(층당 1) 방에만 있습니다.`,
    ranges: [[36, 60]],
    legend: [['done', '시간 확정'], ['curn', '지금 꺼낸 상태'], ['front', '큐에 들어 있음'], ['try', '방금 큐에 넣은 이동'], ['path', '사장실']],
    gen() {
      const adj = Array.from({ length: N + 1 }, () => []);
      for (const [u, v, c] of EDGES) { adj[u].push([v, c]); adj[v].push([u, c]); }
      const st = { vis: [Array(N + 1).fill(false), Array(N + 1).fill(false)], fin: [Array(N + 1).fill(null), Array(N + 1).fill(null)], pq: [], cur: null, hl: null, result: null };
      const rec = recorder(); let seq = 0;
      const pqText = () => st.pq.length ? [...st.pq].sort((a, b) => a[0] - b[0] || a[3] - b[3]).map(([t, r, e]) => `(${t}, ${r}번·${floorName(e)})`).join(' ') : '비어 있음';
      const vars = () => [['큐 (시간순)', pqText()], ['확정한 상태', `${st.vis[0].filter(Boolean).length + st.vis[1].filter(Boolean).length}개`]];
      const offer = (r, e, t) => st.pq.push([t, r, e, seq++]);
      offer(1, 0, 0);
      rec.push(37, '1층 1번 방에서 시간 0으로 출발합니다. queue에 Node(1, 0층 상태, 0)을 넣습니다.', st, vars());
      while (st.pq.length) {
        st.pq.sort((a, b) => a[0] - b[0] || a[3] - b[3]);
        const [t, r, e] = st.pq.shift(); st.cur = [r, e]; st.hl = null;
        if (st.vis[e][r]) { rec.push(44, `(${t}, ${r}번·${floorName(e)})을 꺼냈지만 이미 더 빠른 시간으로 확정된 상태라 건너뜁니다.`, st, vars()); continue; }
        st.vis[e][r] = true; st.fin[e][r] = t;
        if (e === 1 && r === N) {
          st.result = t;
          rec.push(47, `${K}층 ${N}번 방(사장실)을 꺼냈습니다. 가장 먼저 꺼낸 시간이 최소이므로 답은 ${t}입니다.`, st, vars());
          return rec.frames;
        }
        rec.push(45, `큐에서 가장 빠른 (${t}, ${r}번·${floorName(e)})을 꺼내 확정합니다.`, st, vars());
        for (const [v, c] of adj[r]) {
          if (st.vis[e][v]) continue;
          offer(v, e, t + c); st.hl = { type: 'edge', e, u: r, v };
          rec.push(54, `${floorName(e)} 복도 ${r} → ${v}: ${t} + ${c} = ${t + c}. 큐에 넣습니다.`, st, vars());
        }
        if (e === 0 && ELEV[r] !== -1 && !st.vis[1][r]) {
          const nt = t + ELEV[r] * (K - 1);
          offer(r, 1, nt); st.hl = { type: 'elev', r };
          rec.push(57, `${r}번 방 엘리베이터로 ${K}층까지: ${t} + ${ELEV[r]} × (${K} − 1) = ${nt}. K층 상태로 큐에 넣습니다.`, st, vars());
        }
        st.hl = null;
      }
      st.cur = null; st.result = -1;
      rec.push(60, '큐가 비었는데 사장실에 닿지 못했습니다. -1을 반환합니다.', st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, inPq = [new Set(), new Set()], best = [{}, {}];
      for (const [t, r, e] of s.pq) { inPq[e].add(r); if (best[e][r] == null || t < best[e][r]) best[e][r] = t; }
      const P = (r, e) => [POS[r][0], BAND[e] + POS[r][1]];
      let o = `<rect class="band" x="2" y="${BAND[1]}" width="506" height="152" rx="10"/><rect class="band" x="2" y="${BAND[0]}" width="506" height="152" rx="10"/>`;
      o += `<text class="cap" x="14" y="${BAND[1] + 20}">${K}층 (K층)</text><text class="cap" x="14" y="${BAND[0] + 20}">1층</text>`;
      o += `<text class="cn" x="260" y="${(BAND[1] + 152 + BAND[0]) / 2 + 4}" text-anchor="middle">2층 ~ K−1층: 엘리베이터로 통과</text>`;
      for (let r = 1; r <= N; r++) if (ELEV[r] !== -1) {
        const x = POS[r][0], y1 = BAND[1] + POS[r][1] + 20, y2 = BAND[0] + POS[r][1] - 44, on = s.hl?.type === 'elev' && s.hl.r === r;
        o += `<g class="ae shaft${on ? ' try' : ''}"><line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/><rect class="wbg" x="${x + 6}" y="${(y1 + y2) / 2 - 10}" width="${on ? 64 : 58}" height="20" rx="6"/><text class="w" x="${x + 10}" y="${(y1 + y2) / 2 + 4.5}">층당 ${ELEV[r]}</text></g>`;
      }
      for (const e of [0, 1]) for (const [u, v, c] of EDGES) {
        const [x1, y1] = P(u, e), [x2, y2] = P(v, e), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), at = LABEL_AT[`${u}-${v}`] ?? 0.5, lx = x1 + dx * at, ly = y1 + dy * at;
        const on = s.hl?.type === 'edge' && s.hl.e === e && ((s.hl.u === u && s.hl.v === v) || (s.hl.u === v && s.hl.v === u));
        o += `<g class="ae${on ? ' try' : ''}"><line x1="${x1 + dx / L * 18}" y1="${y1 + dy / L * 18}" x2="${x2 - dx / L * 18}" y2="${y2 - dy / L * 18}"/><rect class="wbg" x="${lx - 10}" y="${ly - 9}" width="20" height="18" rx="5"/><text class="w" x="${lx}" y="${ly + 4.5}" text-anchor="middle">${c}</text></g>`;
      }
      for (const e of [0, 1]) for (let r = 1; r <= N; r++) {
        const [x, y] = P(r, e), done = s.vis[e][r], cur = s.cur && s.cur[0] === r && s.cur[1] === e;
        const goal = e === 1 && r === N;
        const cls = [done ? (goal ? 'goal' : 'done') : inPq[e].has(r) ? 'front' : '', cur ? 'curn' : '', goal && !done ? 'goalmark' : ''].join(' ');
        const t = done ? s.fin[e][r] : best[e][r];
        o += `<g class="an ${cls}"><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y + 5}" text-anchor="middle">${r}</text>`;
        if (t != null) o += `<g class="badge${done ? ' done' : ''}"><rect x="${x - 17}" y="${y - 41}" width="34" height="18" rx="9"/><text x="${x}" y="${y - 28}" text-anchor="middle">${t}</text></g>`;
        o += '</g>';
        if (goal) o += `<text class="cn" x="${x}" y="${y + 33}" text-anchor="middle">사장실</text>`;
        if (e === 0 && r === 1) o += `<text class="cn" x="${x}" y="${y + 33}" text-anchor="middle">출발</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 510 420" role="img" aria-label="두 층으로 나눈 건물 그래프">${o}</svg>`;
    },
  };
}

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

// ───────── 1423 원숭이 키우기 ─────────
{
  const N = 4, D = 5;
  const CNT = [2, 1, 0, 0], POW = [1, 4, 5, 9];
  const inc = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => CNT[i] && j > i && POW[j] > POW[i] ? POW[j] - POW[i] : 0));

  SIMS['Main_1423_원숭이키우기'] = {
    summary: `레벨 1~N의 캐릭터가 레벨별로 몇 마리씩 있고, 레벨마다 힘이 정해져 있습니다. 하루에 한 마리를 골라 레벨을 1 올릴 수 있을 때(쉬어도 됨), D일 뒤 모든 캐릭터 힘의 합의 최댓값을 구합니다.`,
    idea: `한 마리를 레벨 i에서 i+k로 올리면 k일이 들고 힘이 power[i+k] − power[i]만큼 늘어납니다. 마리마다 "몇 레벨 올릴지" 하나를 고르는 배낭 문제로 보고, dp[r] = r일을 써서 늘릴 수 있는 힘의 최댓값을 채웁니다. 같은 마리를 두 번 쓰지 않도록 r을 큰 쪽부터 줄여 가며 갱신합니다. D일보다 많은 마리는 다 훈련시킬 수 없으므로 레벨마다 최대 D마리만 봅니다.`,
    input: `${N}\n${CNT.join(' ')}\n${POW.join(' ')}\n${D}`,
    output: '19',
    inputNote: `레벨 4까지, 레벨 1이 2마리·레벨 2가 1마리, 레벨별 힘 1·4·5·9, 훈련 기간 5일.`,
    ranges: [[36, 48], [50, 58]],
    legend: [['curn', '지금 고르는 마리'], ['done', '처리한 마리'], ['try', '비교 중인 훈련 (레벨 i → i+k)'], ['cur', '지금 보는 dp[range]'], ['dep', '참고하는 dp[range−k]'], ['path', '방금 갱신된 값']],
    gen() {
      const st = { dp: Array(D + 1).fill(0), lv: -1, copy: -1, range: -1, k: 0, upd: false, done: [], phase: '', base: null, best: null };
      const rec = recorder();
      const vars = cmp => [['처리 중', st.lv >= 0 ? `레벨 ${st.lv + 1}의 ${st.copy + 1}번째 마리` : '-'], ['dp', st.dp.join(' ')], ['비교', cmp || '-']];
      rec.push(36, `dp[r] = r일을 써서 늘릴 수 있는 힘의 최댓값. 처음에는 아무것도 안 했으니 모두 0입니다.`, st, vars());
      for (let i = 0; i < N; i++) {
        const l = Math.min(CNT[i], D);
        if (l === 0) { st.lv = -1; st.k = 0; st.range = -1; rec.push(39, `레벨 ${i + 1} 캐릭터는 ${CNT[i] ? '더 올라갈 레벨이 없어' : '한 마리도 없어'} 건너뜁니다.`, st, vars()); continue; }
        for (let j = 0; j < l; j++) {
          Object.assign(st, { lv: i, copy: j, range: -1, k: 0, upd: false });
          rec.push(40, `레벨 ${i + 1}의 ${j + 1}번째 마리를 몇 레벨 올릴지(또는 그대로 둘지) 정합니다. 이 마리로 고를 수 있는 훈련은 위 화살표들입니다.`, st, vars());
          let firstCmp = true;
          for (let range = D; range >= 0; range--) {
            for (let k = 1; i + k < N; k++) {
              if (inc[i][i + k] <= 0) continue;
              if (range < k) break;
              const old = st.dp[range], cand = st.dp[range - k] + inc[i][i + k];
              st.range = range; st.k = k; st.upd = cand > old;
              if (st.upd) st.dp[range] = cand;
              const note = firstCmp ? ' range를 큰 쪽부터 내려가므로 dp[range−k]는 아직 이 마리를 쓰기 전 값입니다.' : '';
              firstCmp = false;
              rec.push(45, `${range}일: 레벨 ${i + 1}→${i + 1 + k}(${k}일, +${inc[i][i + k]})를 쓰면 dp[${range - k}] ${cand - inc[i][i + k]} + ${inc[i][i + k]} = ${cand}${st.upd ? ` > ${old}, 갱신합니다.` : ` ≤ ${old}, 그대로 둡니다.`}${note}`,
                st, vars(`dp[${range}] = max(${old}, ${cand - inc[i][i + k]} + ${inc[i][i + k]}) = ${st.dp[range]}`));
            }
          }
          st.done.push(`${i}-${j}`);
        }
      }
      Object.assign(st, { lv: -1, copy: -1, range: -1, k: 0, upd: false });
      st.base = CNT.reduce((a, c, i) => a + c * POW[i], 0);
      rec.push(52, `처음 힘의 합 = ${CNT.map((c, i) => `${c}×${POW[i]}`).join(' + ')} = ${st.base}`, st, vars());
      st.best = Math.max(...st.dp);
      rec.push(58, `훈련으로 늘릴 수 있는 힘의 최댓값은 dp 중 가장 큰 ${st.best}입니다. 답은 ${st.base} + ${st.best} = ${st.base + st.best}로, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X = i => 70 + i * 120, YL = 150;
      let o = '';
      // 훈련 화살표 (레벨 i → i+k)
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        if (inc[i][j] <= 0) continue;
        const k = j - i, x1 = X(i), x2 = X(j), top = YL - 34 - k * 26;
        const on = s.lv === i && s.k === k && s.range >= 0, mine = s.lv === i;
        o += `<g class="ae arc${on ? ' try' : mine ? '' : ' faded'}"><path d="M${x1},${YL - 26} C${x1},${top} ${x2},${top} ${x2},${YL - 30}" fill="none" marker-end="url(#marr)"/>`;
        o += `<rect class="wbg" x="${(x1 + x2) / 2 - 34}" y="${top + 6 - 10}" width="68" height="19" rx="6"/><text class="w" x="${(x1 + x2) / 2}" y="${top + 9.5}" text-anchor="middle">+${inc[i][j]} · ${k}일</text></g>`;
      }
      for (let i = 0; i < N; i++) {
        o += `<text class="cap" x="${X(i)}" y="${YL - 6}" text-anchor="middle">레벨 ${i + 1}</text><text class="cn" x="${X(i)}" y="${YL + 8}" text-anchor="middle">힘 ${POW[i]} · ${CNT[i]}마리</text>`;
        for (let j = 0; j < CNT[i]; j++) {
          const cls = s.lv === i && s.copy === j ? 'curn' : s.done.includes(`${i}-${j}`) ? 'done' : '';
          o += `<g class="an ${cls}"><circle cx="${X(i) - (CNT[i] - 1) * 17 + j * 34}" cy="${YL + 34}" r="14"/><text x="${X(i) - (CNT[i] - 1) * 17 + j * 34}" y="${YL + 39}" text-anchor="middle" style="font-size:12px">${j + 1}</text></g>`;
        }
      }
      // dp 배열
      const S = 54, X0 = (500 - (D + 1) * S) / 2 + 20, Y = YL + 86;
      o += `<text class="cap" x="${X0 - 12}" y="${Y + S / 2}" text-anchor="end">dp</text>`;
      for (let r = 0; r <= D; r++) {
        const cls = r === s.range ? (s.upd ? 'path' : 'cur') : (s.range >= 0 && r === s.range - s.k) ? 'dep' : s.dp[r] ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${X0 + r * S + 2}" y="${Y}" width="${S - 4}" height="${S - 8}" rx="7"/><text x="${X0 + r * S + S / 2}" y="${Y + S / 2}" text-anchor="middle">${s.dp[r]}</text></g><text class="cn" x="${X0 + r * S + S / 2}" y="${Y + S + 6}" text-anchor="middle">${r}일</text>`;
      }
      if (s.base != null) o += `<text class="cap" x="250" y="${Y + S + 30}" text-anchor="middle">처음 힘 ${s.base}${s.best != null ? ` + 늘어난 힘 ${s.best} = ${s.base + s.best}` : ''}</text>`;
      const defs = `<defs><marker id="marr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead"/></marker></defs>`;
      return `<svg class="anim-svg" viewBox="0 0 500 ${Y + S + 40}" role="img" aria-label="레벨별 캐릭터와 dp 배열">${defs}${o}</svg>`;
    },
  };
}

// ───────── 25759 들판 건너가기 ─────────
{
  const A = [2, 7, 6, 1, 3, 9], VMAX = 9;

  SIMS['Main_25759_들판건너가기'] = {
    summary: `꽃 N송이가 일렬로 피어 있고 송이마다 아름다움 값이 있습니다. 왼쪽부터 걸으며 몇 송이를 따서, 딴 순서대로 놓았을 때 이웃한 두 꽃의 값 차이의 제곱을 모두 더한 값이 최대가 되게 합니다.`,
    idea: `꽃의 값은 1~100뿐이라, 꽃 위치 대신 "마지막으로 딴 꽃의 값"을 상태로 씁니다. dp[v] = 지금까지 본 꽃으로 만든, 값 v인 꽃으로 끝나는 꽃다발의 최대 아름다움입니다. 새 꽃 a를 볼 때마다 모든 v에 대해 dp[v] + (v − a)²의 최댓값으로 dp[a]를 갱신합니다. 꽃을 하나 더 붙여도 아름다움이 줄지 않으니 답은 마지막 꽃으로 끝나는 dp[A_N]입니다.`,
    input: `${A.length}\n${A.join(' ')}`,
    output: '125',
    inputNote: `꽃 6송이. 전부 따는 것보다 6과 3을 건너뛰는 편이 더 아름답습니다.`,
    ranges: [[16, 28]],
    legend: [['cur', '지금 보는 꽃 / 갱신할 dp[a]'], ['dep', '이어 붙여 보는 dp[v]'], ['vis', '이미 지나온 꽃 · 값이 있는 dp'], ['path', '방금 갱신된 값']],
    gen() {
      const st = { i: 0, dp: Array(VMAX + 1).fill(-1), j: -1, max: null, upd: -1, done: false };
      const rec = recorder();
      const vars = calc => [['지금 꽃', st.i < A.length ? `${st.i + 1}번째, 값 ${A[st.i]}` : '-'], ['max', st.max ?? '-'], ['계산', calc || '-']];
      st.dp[A[0]] = 0; st.upd = A[0];
      rec.push(18, `첫 꽃(값 ${A[0]})만 딴 꽃다발은 이웃이 없으니 아름다움 0입니다. dp[${A[0]}] = 0, 나머지는 아직 없음(-1).`, st, vars());
      for (let i = 1; i < A.length; i++) {
        const a = A[i];
        Object.assign(st, { i, j: -1, max: 0, upd: -1 });
        rec.push(20, `${i + 1}번째 꽃(값 ${a})을 지금까지의 꽃다발 뒤에 붙여 봅니다. 새로 시작하는 경우를 위해 max = 0에서 출발합니다.`, st, vars());
        for (let j = 1; j <= VMAX; j++) {
          if (st.dp[j] < 0) continue;
          const sub = j - a, cand = st.dp[j] + sub * sub, before = st.max;
          st.j = j; st.max = Math.max(cand, st.max);
          rec.push(24, `값 ${J(j, '으로/로')} 끝나는 꽃다발(${st.dp[j]}) 뒤에 ${J(a, '을/를')} 붙이면 ${st.dp[j]} + (${j} − ${a})² = ${cand}${cand > before ? ', max를 갱신합니다.' : `, max ${before} 그대로.`}`, st, vars(`${st.dp[j]} + ${sub * sub} = ${cand}`));
        }
        const old = st.dp[a]; st.j = -1;
        st.dp[a] = Math.max(st.max, old); st.upd = a;
        rec.push(26, old >= 0 && old >= st.max ? `dp[${a}]의 기존 값 ${J(old, '이/가')} 더 커서 그대로 둡니다.` : `dp[${a}] = max(${st.max}, ${old < 0 ? '없음' : old}) = ${st.dp[a]}. 값 ${J(a, '으로/로')} 끝나는 꽃다발의 최댓값입니다.`, st, vars());
      }
      Object.assign(st, { i: A.length, j: -1, upd: A.at(-1), done: true });
      rec.push(28, `마지막 꽃으로 끝나는 dp[${A.at(-1)}] = ${st.dp[A.at(-1)]}가 답입니다 (2 → 7 → 1 → 9, 6과 3은 건너뜀). 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52, X0 = 96;
      let o = `<text class="cap" x="8" y="38">꽃 (순서대로)</text>`;
      A.forEach((a, k) => {
        const cls = s.done ? ([0, 1, 3, 5].includes(k) ? 'path' : 'gone') : k === s.i ? 'cur' : k < s.i ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${X0 + k * S + 2}" y="14" width="${S - 4}" height="${S - 8}" rx="8"/><text x="${X0 + k * S + S / 2}" y="${14 + S / 2}" text-anchor="middle">${a}</text></g><text class="cn" x="${X0 + k * S + S / 2}" y="${14 + S + 6}" text-anchor="middle">${k + 1}번째</text>`;
      });
      const Y = 120, W = 44, XD = 60;
      o += `<text class="cap" x="8" y="${Y - 10}">dp[값] = 그 값의 꽃으로 끝나는 꽃다발의 최대 아름다움</text>`;
      for (let v = 1; v <= VMAX; v++) {
        const x = XD + (v - 1) * W, val = s.dp[v];
        const cls = v === s.upd ? (s.j < 0 ? 'path' : 'cur') : v === s.j ? 'dep' : (!s.done && s.i < A.length && v === A[s.i]) ? 'cur' : val >= 0 ? 'vis' : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${Y}" width="${W - 4}" height="${W}" rx="7"/><text x="${x + W / 2}" y="${Y + W / 2 + 5}" text-anchor="middle" style="font-size:${val >= 100 ? 13 : 15}px">${val >= 0 ? val : '−'}</text></g><text class="cn" x="${x + W / 2}" y="${Y + W + 14}" text-anchor="middle">${v}</text>`;
      }
      o += `<text class="cn" x="${XD - 8}" y="${Y + W + 14}" text-anchor="end">값</text>`;
      return `<svg class="anim-svg" viewBox="0 0 470 ${Y + W + 24}" role="img" aria-label="꽃과 dp 배열">${o}</svg>`;
    },
  };
}

// ───────── 17205 진우의 비밀번호 ─────────
{
  const N = 3, PW = 'cab', AB = 'abcdefghijklmnopqrstuvwxyz';

  SIMS['Main_17205_진우의비밀번호'] = {
    summary: `소문자로만 된 길이 1~N의 모든 문자열을 사전 순으로 하나씩(1초에 하나) 시도할 때, 주어진 비밀번호를 맞히기까지 몇 초가 걸리는지 구합니다.`,
    idea: `직접 세면 너무 많으니 "건너뛰는 덩어리"의 크기를 셉니다. count[k] = 길이 1~k인 문자열 수입니다. 비밀번호의 i번째 글자가 c라면, 그 자리에 c보다 앞선 글자가 오는 문자열들은 모두 먼저 시도되는데, 앞선 글자 하나마다 그 글자로 끝나는 접두사 1개 + 뒤에 붙일 수 있는 count[N − i − 1]개가 한 덩어리입니다. 덩어리들을 더하고, 접두사 자체를 시도하는 1초를 더해 가면 답이 됩니다.`,
    input: `${N}\n${PW}`,
    output: '1410',
    inputNote: `최대 길이 3, 비밀번호 "cab". 사전 순으로 a, aa, aaa, aab, …를 거쳐 1410번째에 맞힙니다.`,
    ranges: [[17, 27]],
    legend: [['win', '건너뛴 덩어리 (앞선 글자)'], ['cur', '비밀번호의 글자'], ['vis', '이미 정해진 자리']],
    gen() {
      const st = { count: Array(N + 1).fill(null), ci: -1, i: -1, phase: '', result: 0 };
      const rec = recorder();
      const vars = calc => [['result', st.result], ['계산', calc || '-']];
      st.count[0] = 0;
      for (let k = 1; k <= N; k++) {
        st.count[k] = (st.count[k - 1] + 1) * 26; st.ci = k;
        rec.push(20, `count[${k}] = (count[${k - 1}] + 1) × 26 = ${st.count[k]}. 길이 1~${k}인 문자열 수입니다 (빈 문자열 1개를 더해 26갈래로 늘린 것).`, st, vars(`(${st.count[k - 1]} + 1) × 26 = ${st.count[k]}`));
      }
      st.ci = -1;
      for (let i = 0; i < PW.length; i++) {
        const c = PW.charCodeAt(i) - 97, block = st.count[N - i - 1] + 1, prefix = PW.slice(0, i);
        st.i = i; st.phase = 'skip'; st.result += block * c;
        rec.push(24, c ? `${i + 1}번째 자리: '${PW[i]}'보다 앞선 글자 ${c}개(${AB.slice(0, c).split('').join(', ')})로 시작하는 "${prefix}?" 덩어리를 건너뜁니다. 덩어리 하나 = 접두사 1개 + 뒤에 붙는 count[${N - i - 1}] = ${block}개 → ${block} × ${c} = ${block * c}` : `${i + 1}번째 자리: '${PW[i]}'는 가장 앞선 글자라 건너뛸 덩어리가 없습니다.`, st, vars(`${block} × ${c} = ${block * c}`));
        st.phase = 'self'; st.result++;
        rec.push(25, `그다음 "${PW.slice(0, i + 1)}" 자체를 시도하므로 1초를 더합니다. 지금까지 ${st.result}번째 시도입니다.`, st, vars(`+1 → ${st.result}`));
      }
      st.phase = 'done';
      rec.push(27, `"${PW}"를 ${st.result}번째 시도에서 맞힙니다. 답은 ${st.result}초로, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, LX = 92, W = 15.4;
      let o = `<text class="cap" x="6" y="22">count[k]</text>`;
      for (let k = 0; k <= N; k++) {
        const x = LX + k * 96, cls = k === s.ci ? 'cur' : s.count[k] != null ? 'vis' : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x}" y="4" width="90" height="30" rx="7"/><text x="${x + 45}" y="24" text-anchor="middle" style="font-size:14px">${s.count[k] ?? ''}</text></g><text class="cn" x="${x + 45}" y="47" text-anchor="middle">k = ${k}</text>`;
      }
      for (let i = 0; i < PW.length; i++) {
        const y = 70 + i * 62, c = PW.charCodeAt(i) - 97, active = i === s.i, past = i < s.i || s.phase === 'done';
        o += `<text class="cap${active || past ? '' : ' faded'}" x="6" y="${y + 16}">${i + 1}번째</text><text class="cn${active || past ? '' : ' faded'}" x="6" y="${y + 31}">"${PW.slice(0, i)}" 다음</text>`;
        for (let k = 0; k < 26; k++) {
          const cls = !(active || past) ? 'gone' : k < c ? 'win' : k === c ? (active && s.phase === 'self' || past ? 'cur' : 'dep') : 'gone';
          o += `<g class="ac ${cls}"><rect x="${LX + k * W}" y="${y}" width="${W - 2}" height="24" rx="3"/><text x="${LX + k * W + (W - 2) / 2}" y="${y + 16}" text-anchor="middle" style="font-size:10.5px">${AB[k]}</text></g>`;
        }
        if (active || past) {
          const block = s.count[N - i - 1] + 1;
          o += `<text class="cn" x="${LX}" y="${y + 40}">${c ? `건너뜀: ${c}덩어리 × ${block}개 = ${c * block}` : '건너뛸 덩어리 없음'}  ·  "${PW.slice(0, i + 1)}" 시도 +1</text>`;
        }
      }
      const H = 70 + PW.length * 62 + 10;
      o += `<text class="cap" x="6" y="${H + 8}">시도 횟수 result = ${s.result}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 500 ${H + 18}" role="img" aria-label="자리별 건너뛰는 덩어리">${o}</svg>`;
    },
  };
}

// ───────── 1099 알 수 없는 문장 ─────────
{
  const SENT = 'tacbat', WORDS = ['ta', 'cat', 'ab', 'tab', 'cb'];
  const sorted = s => s.split('').sort().join('');
  const cost = (w, seg) => w.split('').filter((c, k) => c !== seg[k]).length;

  SIMS['Main_1099_알수없는문장'] = {
    summary: `단어들을 공백 없이 이어 붙인 문장이 있습니다. 각 단어는 글자 순서를 섞어서 쓸 수 있고, 원래 자리와 다른 글자 수만큼 비용이 듭니다. 문장을 단어들로 나눠 해석할 때 드는 비용의 최솟값을 구합니다(해석할 수 없으면 -1).`,
    idea: `dp[i] = 문장의 앞 i글자를 해석하는 최소 비용입니다. 단어 w(길이 m)로 끝을 맞춰 보려면 문장의 [i−m, i) 구간이 w와 같은 글자들로 이뤄져 있어야 합니다. 이 검사는 두 문자열을 정렬해 비교하고(isPossible), 통과하면 자리가 다른 글자 수(count)를 비용으로 더해 dp[i]를 갱신합니다.`,
    input: `${SENT}\n${WORDS.length}\n${WORDS.join('\n')}`,
    output: '2',
    inputNote: `문장 "tacbat", 단어 5개. "tac|bat"(cat·tab로 비용 4)보다 "ta|cb|at"(비용 2)가 쌉니다.`,
    ranges: [[37, 48]],
    legend: [['cur', '지금 채우는 dp[i]'], ['dep', '이어 붙이는 dp[i−m]'], ['win', '맞춰 보는 구간'], ['bad', '자리가 다른 글자 (비용)'], ['path', '최소 비용 해석']],
    gen() {
      const L = SENT.length, INF = null;
      const st = { dp: Array(L + 1).fill(INF), i: -1, from: -1, word: '', ok: null, upd: false, from_: Array(L + 1).fill(null), path: [] };
      const rec = recorder();
      const dps = () => st.dp.map(v => v ?? '∞').join(' ');
      const vars = calc => [['단어', WORDS.join(', ')], ['dp', dps()], ['계산', calc || '-']];
      st.dp[0] = 0;
      rec.push(39, 'dp[0] = 0: 아무 글자도 해석하지 않은 상태의 비용입니다. 나머지는 아직 해석할 수 없음(∞).', st, vars());
      for (let i = 1; i <= L; i++) {
        for (const w of WORDS) {
          const m = w.length;
          if (i - m < 0 || st.dp[i - m] === INF) continue;
          const seg = SENT.slice(i - m, i);
          Object.assign(st, { i, from: i - m, word: w, upd: false });
          if (sorted(w) !== sorted(seg)) {
            st.ok = false;
            rec.push(44, `앞 ${i}글자의 끝 "${seg}"는 단어 "${w}"와 글자 구성이 달라 (정렬하면 ${sorted(seg)} ≠ ${sorted(w)}) 쓸 수 없습니다.`, st, vars());
            continue;
          }
          const c = cost(w, seg), cand = st.dp[i - m] + c, old = st.dp[i];
          st.ok = true; st.upd = old === INF || cand < old;
          if (st.upd) { st.dp[i] = cand; st.from_[i] = [i - m, w]; }
          rec.push(45, `"${seg}"는 "${w}"를 섞은 것이고 자리가 다른 글자가 ${c}개입니다. dp[${i - m}] ${st.dp[i - m]} + ${c} = ${cand}${st.upd ? (old === INF ? ' → dp[' + i + '] 첫 값' : ` < ${old}, 갱신`) : ` ≥ ${old}, 그대로`}.`, st, vars(`dp[${i}] = min(${old ?? '∞'}, ${st.dp[i - m]} + ${c})`));
        }
      }
      Object.assign(st, { i: -1, from: -1, word: '', ok: null });
      const path = []; let k = L;
      while (k > 0 && st.from_[k]) { path.unshift([st.from_[k][0], k, st.from_[k][1]]); k = st.from_[k][0]; }
      st.path = path;
      rec.push(48, `dp[${L}] = ${st.dp[L]}가 답입니다. 고른 단어를 거꾸로 따라가면 ${path.map(([a, b, w]) => `"${SENT.slice(a, b)}"(${w})`).join(' + ')}로 해석한 것입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, L = SENT.length, S = 62, X0 = 40, YC = 30, YD = 140;
      let o = `<text class="cap" x="4" y="${YC + 28}">문장</text><text class="cap" x="4" y="${YD + 26}">dp</text>`;
      const inPath = k => s.path.find(([a, b]) => k >= a && k < b);
      for (let k = 0; k < L; k++) {
        const x = X0 + k * S, inSeg = s.i > 0 && k >= s.from && k < s.i;
        const p = inPath(k);
        const cls = p ? 'path' : inSeg ? 'win' : '';
        o += `<g class="ac ${cls}"><rect x="${x + 4}" y="${YC}" width="${S - 8}" height="42" rx="7"/><text x="${x + S / 2}" y="${YC + 27}" text-anchor="middle">${SENT[k]}</text></g>`;
      }
      for (const [a, b, w] of s.path) o += `<text class="cn" x="${X0 + (a + b) / 2 * S}" y="${YC - 8}" text-anchor="middle">${w}</text><path class="rngp" d="M${X0 + a * S + 6},${YC - 4} H${X0 + b * S - 6}"/>`;
      if (s.i > 0 && s.word) {
        const seg = SENT.slice(s.from, s.i);
        s.word.split('').forEach((c, k) => {
          const x = X0 + (s.from + k) * S, bad = s.ok && c !== seg[k];
          o += `<g class="ac ${s.ok ? (bad ? 'trybad2' : 'vis') : 'gone'}"><rect x="${x + 10}" y="${YC + 50}" width="${S - 20}" height="30" rx="6"/><text x="${x + S / 2}" y="${YC + 70}" text-anchor="middle" style="font-size:13px">${c}</text></g>`;
        });
        o += `<text class="cn" x="${X0 + s.from * S}" y="${YC + 96}">단어 "${s.word}"${s.ok ? '' : ' (글자 구성이 달라 불가)'}</text>`;
      }
      for (let k = 0; k <= L; k++) {
        const x = X0 + k * S, v = s.dp[k];
        const cls = k === s.i ? (s.upd ? 'path' : 'cur') : (s.i > 0 && k === s.from) ? 'dep' : v != null ? 'vis' : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x - 20}" y="${YD}" width="40" height="38" rx="7"/><text x="${x}" y="${YD + 25}" text-anchor="middle">${v ?? '∞'}</text></g><text class="cn" x="${x}" y="${YD + 52}" text-anchor="middle">${k}</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + L * S + 30} ${YD + 60}" role="img" aria-label="문장과 dp 배열">${o}</svg>`;
    },
  };
}

// ───────── 1578 세계 정복 ─────────
{
  const K = 3, RAW = [2, 6, 1, 4, 3];
  const NAMES = ['가', '나', '다', '라', '마'];

  SIMS['Main_1578_세계정복'] = {
    summary: `N개 나라에 사는 사람 수가 주어집니다. 사람들을 정확히 K명씩, 한 그룹 안에서는 모두 다른 나라 사람이 되도록 묶을 때 만들 수 있는 그룹의 최대 개수를 구합니다(남는 사람은 무시).`,
    idea: `그룹을 g개 만들려면 한 나라에서는 많아야 g명만 쓸 수 있으므로, Σ min(사람 수, g) ≥ g × K이면 가능합니다. g가 커질수록 어려워지므로 g를 이분 탐색합니다. 사람 수를 내림차순으로 정렬해 두면, K번째 이후 나라는 이미 g 이하일 때만 판정이 갈리므로 앞 K개에만 min을 적용해도 같은 결과가 나옵니다.`,
    input: `${RAW.length} ${K}\n${RAW.join(' ')}`,
    output: '5',
    inputNote: `나라 5개, 그룹 크기 3. 사람 수는 2, 6, 1, 4, 3명 (총 16명).`,
    ranges: [[26, 50]],
    legend: [['vis', '그룹에 쓸 수 있는 사람 (mid 이하)'], ['gone', 'mid를 넘어 못 쓰는 사람'], ['path', '가능한 mid'], ['dead', '불가능한 mid']],
    gen() {
      const order = RAW.map((p, i) => [p, NAMES[i]]);
      const st = { people: order.map(x => x[0]), names: order.map(x => x[1]), sorted: false, lo: 0, hi: 0, mid: null, sum: null, ok: null, result: null, tried: [] };
      const rec = recorder();
      const vars = () => [['left / right', `${st.lo} / ${st.hi}`], ['mid', st.mid ?? '-'], ['result', st.result ?? '-'], ['확인한 mid', st.tried.map(([m, ok]) => `${m}${ok ? '○' : '✕'}`).join(' ') || '-']];
      const sortedPairs = [...order].sort((a, b) => b[0] - a[0]);
      st.people = sortedPairs.map(x => x[0]); st.names = sortedPairs.map(x => x[1]); st.sorted = true;
      st.hi = st.people.reduce((a, b) => a + b, 0); st.result = st.hi;
      rec.push(26, `사람 수를 큰 순서로 정렬합니다(${st.people.join(', ')}). 그룹 수는 0부터 전체 인원 ${st.hi} 사이에 있으니 그 범위를 이분 탐색합니다.`, st, vars());
      while (st.lo <= st.hi) {
        const mid = Math.floor((st.lo + st.hi) / 2);
        let sum = 0; for (let i = 0; i < K; i++) sum += Math.min(st.people[i], mid);
        let remain = 0; for (let i = K; st.people[i] != null; i++) remain += st.people[i];
        st.mid = mid; st.sum = sum + remain; st.ok = sum + remain >= mid * K; st.tried.push([mid, st.ok]);
        if (st.ok) {
          st.result = mid;
          rec.push(44, `mid = ${mid}그룹: 나라마다 최대 ${mid}명씩 쓰면 ${st.sum}명 ≥ 필요한 ${mid} × ${K} = ${mid * K}명. 만들 수 있으니 더 많이 노려 left = ${mid + 1}.`, st, vars());
          st.lo = mid + 1;
        } else {
          rec.push(47, `mid = ${mid}그룹: 나라마다 최대 ${mid}명씩 쓰면 ${st.sum}명 < 필요한 ${mid} × ${K} = ${mid * K}명. 부족하니 right = ${mid - 1}.`, st, vars());
          st.hi = mid - 1;
        }
      }
      st.mid = st.result; st.ok = true;
      let s = 0; for (const p of st.people) s += Math.min(p, st.result); st.sum = s;
      rec.push(50, `left > right가 되어 끝났습니다. 가능했던 가장 큰 값 ${st.result}그룹이 답이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, n = s.people.length, U = 26, BASE = 270, BW = 62, X0 = 70;
      let o = '';
      for (let v = 0; v <= 9; v += 3) o += `<line class="gridl" x1="${X0 - 10}" y1="${BASE - v * U}" x2="${X0 + n * (BW + 14)}" y2="${BASE - v * U}"/><text class="cn" x="${X0 - 16}" y="${BASE - v * U + 4}" text-anchor="end">${v}</text>`;
      s.people.forEach((p, i) => {
        const x = X0 + i * (BW + 14), m = s.mid ?? Infinity, use = Math.min(p, m), cut = p - use;
        o += `<g class="ac vis"><rect x="${x}" y="${BASE - use * U}" width="${BW}" height="${use * U}" rx="4"/></g>`;
        if (cut > 0) o += `<g class="ac gone"><rect x="${x}" y="${BASE - p * U}" width="${BW}" height="${cut * U}" rx="4"/></g><text class="cn" x="${x + BW / 2}" y="${BASE - p * U - 6}" text-anchor="middle">${p}명</text>`;
        else o += `<text class="cn" x="${x + BW / 2}" y="${BASE - p * U - 6}" text-anchor="middle">${p}명</text>`;
        o += `<text class="cap" x="${x + BW / 2}" y="${BASE + 20}" text-anchor="middle">나라 ${s.names[i]}</text>`;
        if (s.mid != null) o += `<text class="cn" x="${x + BW / 2}" y="${BASE + 36}" text-anchor="middle">${use}명 사용</text>`;
      });
      if (s.mid != null && s.mid <= 9) {
        const y = BASE - s.mid * U;
        o += `<line class="midl${s.ok ? ' ok' : ' no'}" x1="${X0 - 10}" y1="${y}" x2="${X0 + n * (BW + 14)}" y2="${y}"/><text class="mk strong" x="${X0 + n * (BW + 14) + 4}" y="${y + 4}">mid ${s.mid}</text>`;
      } else if (s.mid != null) o += `<text class="mk strong" x="${X0 + n * (BW + 14) + 4}" y="${BASE - 9 * U}">mid ${s.mid} ↑</text>`;
      if (s.mid != null) {
        const need = s.mid * K;
        o += `<g class="ac ${s.ok ? 'path' : 'dead'}"><rect x="${X0}" y="${BASE + 50}" width="${n * (BW + 14) - 14}" height="32" rx="8"/><text x="${X0 + (n * (BW + 14) - 14) / 2}" y="${BASE + 71}" text-anchor="middle" style="font-size:14px">쓸 수 있는 ${s.sum}명 ${s.ok ? '≥' : '<'} 필요한 ${s.mid} × ${K} = ${need}명</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 500 ${BASE + 92}" role="img" aria-label="나라별 인원 막대">${o}</svg>`;
    },
  };
}

// ───────── 28071 승형이의 사탕 사기 ─────────
{
  const M = 3, K = 4, CANDY = [2, 3, 7];

  SIMS['Main_28071_승형이의사탕사기'] = {
    summary: `사탕이 a_i개씩 든 상자가 N종류(각각 무한히) 있고, 상자를 최대 M개까지 살 수 있습니다. 사탕의 총 개수가 동생 수 K로 나누어떨어져야 할 때 가져갈 수 있는 최대 사탕 수를 구합니다.`,
    idea: `총합 자체가 아니라 "K로 나눈 나머지"만 상태로 두면 됩니다. count[r] = 지금까지 고른 상자들로 만든, 나머지가 r인 총합의 최댓값입니다. 상자를 하나 더 고를 때마다 모든 나머지 c에서 각 상자를 붙여 (c + 사탕) % K 칸을 갱신하고, 이를 M번 반복합니다. count는 지우지 않고 이어 쓰므로 "M개 이하"가 자연스럽게 반영되고, 답은 나머지 0 칸입니다.`,
    input: `${CANDY.length} ${M} ${K}\n${CANDY.join(' ')}`,
    output: '16',
    inputNote: `상자 3종류(사탕 2, 3, 7개), 최대 3상자, 동생 4명. 7 + 7 + 2 = 16이 4로 나누어떨어지는 최댓값입니다.`,
    ranges: [[26, 38]],
    legend: [['dep', '이어 붙일 prev[c]'], ['cur', '갱신해 보는 count[(c + 사탕) % K]'], ['path', '값이 커져 갱신됨'], ['blank', '아직 만들 수 없는 나머지']],
    gen() {
      const st = { rows: [Array(K).fill(0)], count: Array(K).fill(0), round: -1, c: -1, candy: -1, to: -1, upd: false, done: false };
      const rec = recorder();
      const fmt = a => a.map((v, r) => v === 0 && r !== 0 ? '−' : v).join(' ');
      const vars = calc => [['prev', fmt(st.rows.at(-1))], ['count', fmt(st.count)], ['계산', calc || '-']];
      rec.push(26, `상자를 고르기 전: 나머지 0에 사탕 0개만 가능합니다. 다른 나머지는 아직 만들 수 없음(−)입니다.`, st, vars());
      let prev = Array(K).fill(0);
      for (let i = 0; i < M; i++) {
        st.round = i;
        for (let c = 0; c < K; c++) {
          if (prev[c] === 0 && c !== 0) continue;
          for (let ci = 0; ci < CANDY.length; ci++) {
            const candy = CANDY[ci], to = (c + candy) % K, cand = prev[c] + candy, old = st.count[to];
            st.upd = cand > old; if (st.upd) st.count[to] = cand;
            Object.assign(st, { c, candy: ci, to });
            rec.push(33, `${i + 1}번째 상자: 나머지 ${c}(사탕 ${prev[c]}개)에 ${candy}개 상자를 더하면 ${cand}개, 나머지 ${to}. ${st.upd ? `count[${to}] ${old === 0 && to !== 0 ? '첫 값' : old + '보다 큼'} → ${cand}로 갱신.` : `기존 ${old}개가 더 많아 그대로.`}`, st, vars(`(${c} + ${candy}) % ${K} = ${to}`));
          }
        }
        prev = [...st.count]; st.rows.push([...st.count]); Object.assign(st, { c: -1, candy: -1, to: -1, upd: false });
        rec.push(36, `${i + 1}번째 상자까지 끝. count를 prev로 복사합니다. 이제 상자 ${i + 1}개 이하로 만들 수 있는 나머지별 최댓값입니다.`, st, vars());
      }
      st.done = true;
      rec.push(38, `나머지 0 칸의 값 ${st.count[0]}이 답입니다 (7 + 7 + 2). 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, LX = 120, CW = 80, RH = 40;
      let o = `<text class="cap" x="8" y="22">나머지 r</text>`;
      for (let r = 0; r < K; r++) o += `<text class="cap" x="${LX + r * CW + CW / 2}" y="22" text-anchor="middle">${r}</text>`;
      const rowCount = M + 1;
      for (let i = 0; i < rowCount; i++) {
        const y = 34 + i * (RH + 6), filling = s.round >= 0 && i === s.round + 1 && s.rows.length === i, data = s.rows[i] || (filling ? s.count : null);
        o += `<text class="cap${data ? '' : ' faded'}" x="8" y="${y + 18}">${i === 0 ? '시작' : `상자 ${i}개 이하`}</text><text class="cn${data ? '' : ' faded'}" x="8" y="${y + 33}">${i === 0 ? '' : filling ? 'count (채우는 중)' : data && i === s.rows.length - 1 && !s.done ? '= prev' : ''}</text>`;
        for (let r = 0; r < K; r++) {
          const v = data ? data[r] : null, x = LX + r * CW;
          const isPrev = i === s.rows.length - 1 && s.c === r && !filling, isTo = filling && s.to === r;
          const cls = !data ? 'blank' : isTo ? (s.upd ? 'path' : 'cur') : isPrev ? 'dep' : (s.done && i === rowCount - 1 && r === 0) ? 'path' : v === 0 && r !== 0 ? 'blank' : 'vis';
          o += `<g class="ac ${cls}"><rect x="${x + 3}" y="${y}" width="${CW - 6}" height="${RH}" rx="7"/><text x="${x + CW / 2}" y="${y + RH / 2 + 5}" text-anchor="middle">${v == null ? '' : v === 0 && r !== 0 ? '−' : v}</text></g>`;
        }
      }
      if (s.c >= 0) {
        const y1 = 34 + (s.rows.length - 1) * (RH + 6) + RH, y2 = 34 + s.rows.length * (RH + 6);
        o += `<path class="flowl" d="M${LX + s.c * CW + CW / 2},${y1} L${LX + s.to * CW + CW / 2},${y2}" marker-end="url(#carr)"/>`;
      }
      const YC = 34 + rowCount * (RH + 6) + 14;
      o += `<text class="cap" x="8" y="${YC + 18}">사탕 상자</text>`;
      CANDY.forEach((c, k) => { o += `<g class="ac ${k === s.candy ? 'cur' : ''}"><rect x="${LX + k * 70 + 3}" y="${YC}" width="62" height="28" rx="14"/><text x="${LX + k * 70 + 34}" y="${YC + 19}" text-anchor="middle" style="font-size:13px">${c}개</text></g>`; });
      const defs = `<defs><marker id="carr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead hi"/></marker></defs>`;
      return `<svg class="anim-svg" viewBox="0 0 ${LX + K * CW + 10} ${YC + 36}" role="img" aria-label="나머지별 최대 사탕 표">${defs}${o}</svg>`;
    },
  };
}

// ───────── 14938 서강그라운드 ─────────
{
  const N = 5, M = 5, ITEMS = [4, 9, 3, 6, 5];
  const ROADS = [[1, 2, 2], [2, 3, 3], [3, 4, 2], [4, 5, 4], [5, 1, 7], [2, 4, 6]];
  const POS = Array.from({ length: N }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [125 + 92 * Math.cos(a), 150 + 92 * Math.sin(a)]; });

  SIMS['Main_14938_서강그라운드'] = {
    summary: `지역마다 아이템이 몇 개씩 있고 지역 사이는 길이가 있는 양방향 길로 이어져 있습니다. 한 지역에 낙하하면 거기서 거리 m 이내인 모든 지역의 아이템을 얻을 때, 얻을 수 있는 아이템의 최대 개수를 구합니다.`,
    idea: `모든 지역을 낙하 지점으로 시험해 봐야 하므로 모든 쌍의 최단 거리가 필요합니다. 플로이드-워셜로 "경유지 i를 거치면 j → k가 더 짧아지는가"를 모든 i에 대해 확인해 거리 표를 완성한 뒤, 출발 지역마다 거리 m 이하인 지역의 아이템을 더해 최댓값을 고릅니다.`,
    input: `${N} ${M} ${ROADS.length}\n${ITEMS.join(' ')}\n${ROADS.map(r => r.join(' ')).join('\n')}`,
    output: '23',
    inputNote: `지역 5개, 수색 범위 5, 길 6개. 원 안의 숫자가 아이템 수입니다. 아이템이 가장 많은 2번이 아니라 4번에 떨어지는 게 최선입니다.`,
    ranges: [[38, 55]],
    legend: [['curn', '경유지 i / 낙하 지점'], ['dep', 'j → i, i → k 거리'], ['path', '줄어든 거리 · 수색 범위 안'], ['gone', '수색 범위 밖']],
    gen() {
      const INF = Infinity, d = Array.from({ length: N }, (_, a) => Array.from({ length: N }, (_, b) => a === b ? 0 : INF));
      for (const [a, b, l] of ROADS) d[a - 1][b - 1] = d[b - 1][a - 1] = l;
      const st = { d, via: -1, j: -1, k: -1, phase: 'floyd', start: -1, count: null, best: 0, bestAt: -1 };
      const rec = recorder();
      const vars = calc => [['수색 범위 m', M], ['최대 아이템', st.best ? `${st.best} (지역 ${st.bestAt + 1})` : '-'], ['계산', calc || '-']];
      rec.push(38, '처음 거리 표에는 길로 바로 이어진 지역 사이의 거리만 있습니다(나머지는 ∞).', st, vars());
      for (let i = 0; i < N; i++) {
        Object.assign(st, { via: i, j: -1, k: -1 });
        rec.push(38, `경유지 ${i + 1}: 지역 ${i + 1}을 거쳐 가면 더 짧아지는 쌍이 있는지 모든 j, k를 확인합니다.`, st, vars());
        let changed = 0;
        for (let j = 0; j < N; j++) for (let k = j + 1; k < N; k++) {
          const nd = d[j][i] + d[i][k];
          if (nd < d[j][k]) {
            const old = d[j][k]; d[j][k] = d[k][j] = nd; changed++;
            Object.assign(st, { j, k });
            rec.push(41, `${j + 1} → ${i + 1} → ${k + 1}: ${d[j][i]} + ${d[i][k]} = ${nd} < ${old === INF ? '∞' : old}. 거리를 ${nd}로 줄입니다 (${k + 1} → ${j + 1}도 같이).`, st, vars(`min(${old === INF ? '∞' : old}, ${d[j][i]} + ${d[i][k]})`));
          }
        }
        if (!changed) { Object.assign(st, { j: -1, k: -1 }); rec.push(41, `지역 ${i + 1}을 거쳐서 더 짧아지는 쌍은 없습니다.`, st, vars()); }
      }
      Object.assign(st, { via: -1, j: -1, k: -1, phase: 'count' });
      for (let s = 0; s < N; s++) {
        let count = 0; for (let j = 0; j < N; j++) if (d[s][j] <= M) count += ITEMS[j];
        st.start = s; st.count = count;
        const better = count > st.best; if (better) { st.best = count; st.bestAt = s; }
        const reach = [...Array(N).keys()].filter(j => d[s][j] <= M).map(j => j + 1);
        rec.push(50, `지역 ${s + 1}에 떨어지면 거리 ${M} 이내인 지역 ${reach.join(', ')}의 아이템 ${count}개를 얻습니다.${better ? ' 지금까지 최대입니다.' : ''}`, st, vars(reach.map(j => ITEMS[j - 1]).join(' + ') + ` = ${count}`));
      }
      st.start = st.bestAt;
      let c = 0; for (let j = 0; j < N; j++) if (d[st.start][j] <= M) c += ITEMS[j]; st.count = c;
      rec.push(55, `지역 ${st.bestAt + 1}에 떨어질 때의 ${st.best}개가 최대입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, counting = s.phase === 'count';
      const reach = j => counting && s.start >= 0 && s.d[s.start][j] <= M;
      let o = '';
      for (const [a, b, l] of ROADS) {
        const [x1, y1] = POS[a - 1], [x2, y2] = POS[b - 1], mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        o += `<g class="ae"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><rect class="wbg" x="${mx - 10}" y="${my - 9}" width="20" height="18" rx="5"/><text class="w" x="${mx}" y="${my + 4.5}" text-anchor="middle">${l}</text></g>`;
      }
      POS.forEach(([x, y], i) => {
        const cls = [counting ? (reach(i) ? 'done' : 'faded') : '', (s.via === i || (counting && s.start === i)) ? 'curn' : ''].join(' ');
        const lx = x + (x - 125) * 0.32, ly = y + (y - 150) * 0.32 + 4;
        o += `<g class="an ${cls}"><circle cx="${x}" cy="${y}" r="20"/><text x="${x}" y="${y + 5}" text-anchor="middle">${ITEMS[i]}</text></g><text class="cap" x="${lx}" y="${ly}" text-anchor="middle">${i + 1}</text>`;
      });
      const MX = 270, C = 44;
      o += `<text class="cn" x="${MX + C * N / 2 + 20}" y="22" text-anchor="middle">거리 표 (행 → 열)</text>`;
      for (let a = 0; a < N; a++) {
        o += `<text class="cap" x="${MX + 32 + a * C + C / 2}" y="46" text-anchor="middle">${a + 1}</text><text class="cap" x="${MX + 14}" y="${58 + a * C + C / 2 + 5}" text-anchor="middle">${a + 1}</text>`;
        for (let b = 0; b < N; b++) {
          const v = s.d[a][b], x = MX + 32 + b * C, y = 58 + a * C;
          const upd = (a === s.j && b === s.k) || (a === s.k && b === s.j);
          const dep = s.j >= 0 && ((a === s.j && b === s.via) || (a === s.via && b === s.k));
          const cls = counting ? (a === s.start ? (v <= M ? 'path' : 'gone') : 'gone') : upd ? 'path' : dep ? 'dep' : (a === s.via || b === s.via) ? 'vis' : '';
          o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y + 2}" width="${C - 4}" height="${C - 4}" rx="6"/><text x="${x + C / 2}" y="${y + C / 2 + 5}" text-anchor="middle" style="font-size:14px">${v === Infinity ? '∞' : v}</text></g>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${MX + 32 + N * C + 8} 300" role="img" aria-label="지역 그래프와 거리 표">${o}</svg>`;
    },
  };
}

// ───────── 2615 오목 ─────────
{
  const L = 19, VIEW = 10;
  const STONES = [[0, 0, 1], [1, 0, 1], [2, 0, 1], [3, 0, 1], [0, 4, 2], ...[2, 3, 4, 5, 6, 7].map(c => [1, c, 1]), ...[[2, 8], [3, 7], [4, 6], [5, 5], [6, 4]].map(([r, c]) => [r, c, 2])];
  const board = Array.from({ length: L }, () => Array(L).fill(0));
  for (const [r, c, p] of STONES) board[r][c] = p;
  const DX = [1, 1, 0, 1], DY = [0, 1, 1, -1], DNAME = ['아래', '오른쪽 아래', '오른쪽', '왼쪽 아래'];
  const color = p => p === 1 ? '검은' : '흰';

  SIMS['Main_2615_오목'] = {
    summary: `19×19 바둑판에 검은 돌(1)과 흰 돌(2)이 놓여 있습니다. 같은 색 돌이 가로·세로·대각선으로 정확히 다섯 개 연속이면 그 색이 이깁니다(여섯 개 이상은 무효). 승자와, 연속된 다섯 돌 중 가장 왼쪽(세로면 가장 위) 돌의 위치를 출력합니다.`,
    idea: `판을 위에서 아래, 왼쪽에서 오른쪽으로 훑으면서 돌마다 네 방향(아래, 오른쪽 아래, 오른쪽, 왼쪽 아래)으로 같은 색이 몇 개 이어지는지 셉니다. 한 번 센 줄의 돌은 isVisited[방향]에 표시해 두므로 줄마다 시작 돌에서 딱 한 번만 세고, 그래서 개수가 정확히 5인지만 보면 6개 이상인 줄이 걸러집니다. 왼쪽 아래 방향 줄은 시작 돌이 가장 오른쪽이라, 가장 왼쪽 돌인 (i+4, j−4)를 출력합니다.`,
    input: board.map(r => r.join(' ')).join('\n'),
    output: '2\n7 5',
    inputNote: `왼쪽 위 10×10 칸만 그림에 보이고 나머지는 빈칸입니다. 검은 돌 4개 세로줄, 6개 가로줄(무효)과 흰 돌 5개 대각선이 있습니다.`,
    ranges: [[27, 71]],
    legend: [['trysq', '지금 확인하는 돌'], ['dep', '세고 있는 줄'], ['path', '정확히 5개 (승리)']],
    gen() {
      const vis = Array.from({ length: 4 }, () => Array.from({ length: L }, () => Array(L).fill(false)));
      const st = { cur: null, run: [], win: false, out: null, visCount: 0 };
      const rec = recorder();
      const vars = calc => [['확인한 돌', st.visCount + '개'], ['결과', st.out ?? '-'], ['계산', calc || '-']];
      rec.push(29, '바둑판을 위에서 아래로, 각 줄은 왼쪽에서 오른쪽으로 훑으며 돌을 만날 때마다 확인합니다. (좌표는 1부터 셉니다)', st, vars());
      for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) {
        if (!board[i][j]) continue;
        const p = board[i][j]; st.cur = [i, j]; st.run = []; st.visCount++;
        const skipped = [], tried = [];
        for (let d = 0; d < 4; d++) {
          if (vis[d][i][j]) { skipped.push(DNAME[d]); continue; }
          const nx = i + DX[d], ny = j + DY[d];
          if (!(ny >= 0 && nx < L && ny < L && board[nx][ny] === p)) continue;
          const run = []; let x = i, y = j;
          for (;;) { vis[d][x][y] = true; run.push([x, y]); const ax = x + DX[d], ay = y + DY[d]; if (ay >= 0 && ax < L && ay < L && board[ax][ay] === board[x][y]) { x = ax; y = ay; } else break; }
          st.run = run; tried.push(d);
          if (run.length === 5) {
            st.win = true;
            const [lr, lc] = d === 3 ? [i + 4, j - 4] : [i, j];
            st.out = `${p} / ${lr + 1} ${lc + 1}`;
            rec.push(54, `(${i + 1}, ${j + 1})의 ${color(p)} 돌에서 ${DNAME[d]} 방향으로 정확히 5개가 이어집니다. ${color(p)} 돌 승리!`, st, vars(`checkDirection → ${run.length}`));
            rec.push(d === 3 ? 35 : 37, d === 3 ? `왼쪽 아래 방향이라 시작 돌 ${J(`(${i + 1}, ${j + 1})`, '이/가')} 가장 오른쪽입니다. 가장 왼쪽 돌 ${J(`(${i + 5}, ${j - 3})`, '을/를')} 출력합니다: "${p}" 다음 줄 "${i + 5} ${j - 3}". 실제 실행 결과와 같습니다.` : `시작 돌 ${J(`(${i + 1}, ${j + 1})`, '을/를')} 출력합니다.`, st, vars(`출력 ${p} / ${lr + 1} ${lc + 1}`));
            return rec.frames;
          }
          rec.push(52, `(${i + 1}, ${j + 1})의 ${color(p)} 돌에서 ${DNAME[d]} 방향으로 ${run.length}개가 이어집니다. 5개가 아니라 ${run.length > 5 ? '(여섯 개 이상은 무효) ' : ''}승리가 아닙니다. 이 줄의 돌들은 이 방향으로 다시 세지 않게 표시합니다.`, st, vars(`checkDirection → ${run.length}`));
        }
        if (!tried.length) {
          st.run = [];
          rec.push(48, `(${i + 1}, ${j + 1})의 ${color(p)} 돌: ${skipped.length ? `${skipped.join('·')} 방향은 이미 센 줄이라 건너뛰고, ` : ''}다른 방향으로 이어지는 같은 색 돌이 없습니다.`, st, vars());
        }
      }
      st.cur = null; st.out = '0';
      rec.push(42, '승부가 나지 않았습니다.', st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 40, O = 42;
      let o = '';
      for (let k = 0; k < VIEW; k++) {
        o += `<line class="gridl" x1="${O}" y1="${O + k * C}" x2="${O + (VIEW - 1) * C + 14}" y2="${O + k * C}"/><line class="gridl" x1="${O + k * C}" y1="${O}" x2="${O + k * C}" y2="${O + (VIEW - 1) * C + 14}"/>`;
        o += `<text class="cn" x="${O + k * C}" y="${O - 14}" text-anchor="middle">${k + 1}</text><text class="cn" x="${O - 16}" y="${O + k * C + 4}" text-anchor="middle">${k + 1}</text>`;
      }
      const inRun = (r, c) => s.run.some(([x, y]) => x === r && y === c);
      for (let r = 0; r < VIEW; r++) for (let c = 0; c < VIEW; c++) {
        const p = board[r][c]; if (!p) continue;
        const x = O + c * C, y = O + r * C, isCur = s.cur && s.cur[0] === r && s.cur[1] === c;
        if (inRun(r, c)) o += `<circle class="${s.win ? 'runwin' : 'runon'}" cx="${x}" cy="${y}" r="18"/>`;
        o += `<circle class="stone ${p === 1 ? 'black' : 'white'}" cx="${x}" cy="${y}" r="14"/>`;
        if (isCur) o += `<circle class="stonecur" cx="${x}" cy="${y}" r="19"/>`;
      }
      o += `<text class="cn" x="${O + (VIEW - 1) * C + 20}" y="${O + (VIEW - 1) * C + 18}" text-anchor="end">… 19줄까지 빈칸</text>`;
      const W = O + (VIEW - 1) * C + 24;
      return `<svg class="anim-svg" viewBox="0 0 ${W} ${W + 8}" style="max-width:${W * 1.25}px" role="img" aria-label="오목판">${o}</svg>`;
    },
  };
}

// ───────── 2212 센서 ─────────
{
  const K = 3, RAW = [9, 1, 20, 4, 11, 3, 17, 10];

  SIMS['Main_2212_센서'] = {
    summary: `직선 도로 위에 센서 N개가 있습니다. 집중국을 최대 K개 세우고 각 집중국이 맡을 연속 구간을 정해 모든 센서를 덮을 때, 구간 길이의 합의 최솟값을 구합니다.`,
    idea: `센서를 정렬하면 집중국 K개는 센서 줄을 K덩어리로 자르는 것과 같습니다. 한 덩어리로 다 덮으면 길이는 (맨 끝 − 맨 앞)이고, 이웃한 두 센서 사이 간격을 하나 자를 때마다 그 간격만큼 줄어듭니다. 그래서 간격을 큰 순서로 정렬해 K − 1개를 빼면 최소입니다.`,
    input: `${RAW.length}\n${K}\n${RAW.join(' ')}`,
    output: '8',
    inputNote: `센서 8개, 집중국 3개.`,
    ranges: [[25, 35]],
    legend: [['cur', '센서'], ['bad', '잘라 낸 간격 (큰 것부터)'], ['path', '집중국이 맡는 구간']],
    gen() {
      const st = { pts: [...RAW], sorted: false, gaps: null, gapOrder: null, cut: [], result: null, phase: 'raw' };
      const rec = recorder();
      const vars = () => [['간격 (큰 순)', st.gapOrder ? st.gapOrder.map(g => g.v + (st.cut.includes(g.i) ? '✂' : '')).join(' ') : '-'], ['result', st.result ?? '-']];
      st.pts.sort((a, b) => a - b); st.sorted = true; st.phase = 'sorted';
      rec.push(25, `센서 좌표를 정렬합니다: ${st.pts.join(', ')}.`, st, vars());
      st.gaps = st.pts.slice(1).map((p, i) => p - st.pts[i]); st.phase = 'gaps';
      rec.push(28, `이웃한 센서 사이 간격을 구합니다: ${st.gaps.join(', ')}.`, st, vars());
      st.gapOrder = st.gaps.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v || a.i - b.i);
      rec.push(30, `간격을 큰 순서로 정렬합니다: ${st.gapOrder.map(g => g.v).join(', ')}.`, st, vars());
      st.result = st.pts.at(-1) - st.pts[0]; st.phase = 'one';
      rec.push(31, `집중국 하나로 전부 덮으면 ${st.pts.at(-1)} − ${st.pts[0]} = ${st.result}입니다.`, st, vars());
      for (let i = 0; i < K - 1 && i < st.gaps.length; i++) {
        const g = st.gapOrder[i]; st.cut.push(g.i); st.result -= g.v;
        rec.push(33, `${i + 1}번째로 큰 간격 ${g.v}(센서 ${st.pts[g.i]}와 ${st.pts[g.i + 1]} 사이)를 잘라 집중국을 하나 더 둡니다. 합계 ${st.result + g.v} − ${g.v} = ${st.result}.`, st, vars());
      }
      st.phase = 'done';
      rec.push(35, `집중국 ${K}개가 맡는 구간 길이의 합 ${st.result}이 최소입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X0 = 30, X1 = 470, Y = 110, lo = 0, hi = 21, X = v => X0 + (v - lo) / (hi - lo) * (X1 - X0);
      let o = `<line class="gridl" x1="${X0}" y1="${Y}" x2="${X1}" y2="${Y}"/>`;
      for (let v = 0; v <= 20; v += 5) o += `<line class="gridl" x1="${X(v)}" y1="${Y - 4}" x2="${X(v)}" y2="${Y + 4}"/><text class="cn" x="${X(v)}" y="${Y + 40}" text-anchor="middle">${v}</text>`;
      if (s.phase === 'raw') return '';
      if (s.result != null) {
        const bounds = [0, ...[...s.cut].sort((a, b) => a - b).map(i => i + 1), s.pts.length];
        for (let b = 0; b + 1 < bounds.length; b++) {
          const a = s.pts[bounds[b]], z = s.pts[bounds[b + 1] - 1];
          o += `<g class="ac path"><rect x="${X(a) - 6}" y="${Y - 34}" width="${X(z) - X(a) + 12}" height="20" rx="10"/><text x="${(X(a) + X(z)) / 2}" y="${Y - 19}" text-anchor="middle" style="font-size:12px">${z - a}</text></g>`;
        }
      }
      if (s.gaps) s.gaps.forEach((g, i) => {
        const a = X(s.pts[i]), b = X(s.pts[i + 1]), cut = s.cut.includes(i);
        o += `<text class="${cut ? 'mk bad' : 'cn'}" x="${(a + b) / 2}" y="${Y + 22}" text-anchor="middle">${cut ? '✂' : ''}${g}</text>`;
      });
      s.pts.forEach((p, i) => {
        const dup = s.pts.indexOf(p) !== i;
        o += `<circle class="sensor" cx="${X(p)}" cy="${Y}" r="7"/>${dup ? '' : `<text class="cap" x="${X(p)}" y="${Y - 44}" text-anchor="middle" style="font-size:12px">${p}</text>`}`;
      });
      return `<svg class="anim-svg" viewBox="0 0 500 ${Y + 52}" role="img" aria-label="센서와 집중국 구간">${o}</svg>`;
    },
  };
}

// ───────── 31443 준영이 ─────────
{
  const N = 5, M = 4; // 가로 N, 세로 M

  SIMS['Main_31443_준영이'] = {
    summary: `가로 N, 세로 M인 초코바를 직사각형 조각들로 원하는 만큼 쪼갭니다(각 변은 정수). 남은 조각들의 넓이를 모두 곱한 값이 최대가 되도록 할 때 그 값을 구합니다.`,
    idea: `넓이의 합이 정해져 있을 때 곱을 크게 하려면 조각을 넓이 3 위주로(나머지는 2로) 나누는 것이 가장 좋습니다(4는 2×2와 같음). 그래서 긴 변을 따라 줄마다 1×3 조각을 최대한 깔고, 남은 (긴 변 % 3) × 짧은 변 영역은 같은 방법으로 다시 나눕니다. 한 줄짜리(짧은 변 1)는 길이를 3으로 나눈 나머지에 따라 마지막을 2 또는 2·2로 맞춥니다.`,
    input: `${N} ${M}`,
    output: '1458',
    inputNote: `가로 5, 세로 4인 초코바. 넓이 20 = 3 × 6 + 2라서 최대 기쁨은 3⁶ × 2 = 1458입니다.`,
    ranges: [[19, 59]],
    legend: [['path', '이번 단계에 잘라 낸 조각'], ['vis', '이미 잘라 둔 조각'], ['dep', '다음에 나눌 남은 영역']],
    gen() {
      const st = { pieces: [], fresh: [], rest: null, product: 1 };
      const rec = recorder();
      const vars = () => [['조각 넓이', st.pieces.map(p => p.w * p.h).join(' × ') || '-'], ['곱', st.product]];
      const add = (x, y, w, h) => { const p = { x, y, w, h }; st.pieces.push(p); st.fresh.push(p); st.product *= w * h; };
      rec.push(20, `가로 ${N}, 세로 ${M}인 초코바 하나에서 시작합니다.`, st, vars());
      // 영역 (x, y, w, h)을 풀이와 같은 순서로 나눈다
      const solve = (x, y, w, h) => {
        const mx = Math.max(w, h), mn = Math.min(w, h), horiz = w >= h; // 긴 변이 가로인가
        st.fresh = []; st.rest = null;
        if (mn === 0) return;
        if (mx === 1 || mx === 2) {
          add(x, y, w, h);
          rec.push(mx === 1 ? 23 : 24, `${w}×${h} 영역은 더 쪼개도 곱이 커지지 않으니 통째로 한 조각(넓이 ${w * h})으로 둡니다.`, st, vars());
          return;
        }
        if (mn === 1) {
          const c = Math.floor(mx / 3), r = mx % 3, lens = r === 0 ? Array(c).fill(3) : r === 1 ? [...Array(c - 1).fill(3), 2, 2] : [...Array(c).fill(3), 2];
          let off = 0;
          for (const L of lens) { horiz ? add(x + off, y, L, 1) : add(x, y + off, 1, L); off += L; }
          rec.push(r === 0 ? 30 : r === 1 ? 39 : 46, `한 줄(길이 ${mx})은 3씩 자르고 ${r === 0 ? '딱 나누어떨어집니다' : r === 1 ? '남는 1은 3 하나와 합쳐 2 + 2로 만듭니다 (3×1보다 2×2가 큼)' : '남는 2는 한 조각으로 둡니다'}: ${lens.join(' + ')}.`, st, vars());
          return;
        }
        const c = Math.floor(mx / 3);
        for (let line = 0; line < mn; line++) for (let k = 0; k < c; k++) horiz ? add(x + k * 3, y + line, 3, 1) : add(x + line, y + k * 3, 1, 3);
        const rw = horiz ? w - c * 3 : w, rh = horiz ? h : h - c * 3, rx = horiz ? x + c * 3 : x, ry = horiz ? y : y + c * 3;
        st.rest = rw && rh ? { x: rx, y: ry, w: rw, h: rh } : null;
        rec.push(56, `긴 변(${mx})을 따라 짧은 변 ${mn}줄마다 1×3 조각을 ${c}개씩, 모두 ${mn * c}개 잘라 냅니다. 곱에 3^${mn * c}이 붙습니다.${st.rest ? ` 남은 ${rw}×${rh} 영역은 같은 방법으로 다시 나눕니다 (재귀 호출).` : ''}`, st, vars());
        if (st.rest) { const r = st.rest; solve(r.x, r.y, r.w, r.h); }
      };
      solve(0, 0, N, M);
      st.fresh = []; st.rest = null;
      rec.push(59, `조각 넓이를 모두 곱하면 ${st.pieces.map(p => p.w * p.h).join(' × ')} = ${st.product}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 64, O = 24;
      let o = `<g class="ac blank"><rect x="${O}" y="${O}" width="${N * U}" height="${M * U}" rx="4"/></g>`;
      for (const p of s.pieces) {
        const fresh = s.fresh.some(q => q.x === p.x && q.y === p.y);
        o += `<g class="ac ${fresh ? 'path' : 'vis'}"><rect x="${O + p.x * U + 3}" y="${O + p.y * U + 3}" width="${p.w * U - 6}" height="${p.h * U - 6}" rx="8"/><text x="${O + (p.x + p.w / 2) * U}" y="${O + (p.y + p.h / 2) * U + 5}" text-anchor="middle">${p.w * p.h}</text></g>`;
      }
      if (s.rest) o += `<g class="ac dep"><rect x="${O + s.rest.x * U + 3}" y="${O + s.rest.y * U + 3}" width="${s.rest.w * U - 6}" height="${s.rest.h * U - 6}" rx="8"/><text x="${O + (s.rest.x + s.rest.w / 2) * U}" y="${O + (s.rest.y + s.rest.h / 2) * U + 5}" text-anchor="middle" style="font-size:12px">${s.rest.w}×${s.rest.h}</text></g>`;
      for (let k = 0; k <= N; k++) o += `<text class="cn" x="${O + k * U}" y="${O - 8}" text-anchor="middle">${k}</text>`;
      for (let k = 0; k <= M; k++) o += `<text class="cn" x="${O - 10}" y="${O + k * U + 4}" text-anchor="middle">${k}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + N * U} ${O * 2 + M * U}" style="max-width:${(O * 2 + N * U) * 1.2}px" role="img" aria-label="초코바 조각">${o}</svg>`;
    },
  };
}

// ───────── 14943 벼룩 시장 ─────────
{
  const L0 = [3, -2, -4, 5, -1, -1];

  SIMS['Main_14943_벼룩시장'] = {
    summary: `일렬로 선 가게마다 벼룩을 팔려는 수(양수) 또는 사려는 수(음수)가 있고, 파는 총량과 사는 총량이 같습니다. 벼룩 한 마리를 거리 d만큼 옮기는 데 비용 d가 들 때, 모든 거래를 마치는 최소 배달 비용을 구합니다.`,
    idea: `왼쪽부터 보면서 "아직 다 못 판 첫 판매자"와 "아직 다 못 산 첫 구매자"를 짝지어 가능한 만큼 거래시키면 됩니다. 배달 경로가 서로 엇갈리지 않으므로 이렇게 순서대로 맞추는 것이 최소입니다. 판매자 포인터(plus)와 구매자 포인터(minus) 두 개가 각각 앞으로만 움직이는 투 포인터입니다.`,
    input: `${L0.length}\n${L0.join(' ')}`,
    output: '10',
    inputNote: `가게 6곳. 양수는 팔 벼룩 수, 음수는 살 벼룩 수입니다.`,
    ranges: [[22, 36]],
    legend: [['cur', 'plus (지금 판매자)'], ['dep', 'minus (지금 구매자)'], ['path', '이번 배달'], ['gone', '거래를 마친 가게']],
    gen() {
      const st = { cnt: [...L0], plus: 0, minus: 0, deliver: null, result: 0, log: [] };
      const rec = recorder(), n = L0.length;
      const vars = () => [['남은 거래', st.cnt.join(' ')], ['배달 기록', st.log.join(' + ') || '-'], ['result', st.result]];
      while (st.plus < n && st.cnt[st.plus] <= 0) st.plus++;
      while (st.minus < n && st.cnt[st.minus] >= 0) st.minus++;
      rec.push(26, `왼쪽부터 첫 판매자는 ${st.plus + 1}번 가게, 첫 구매자는 ${st.minus + 1}번 가게입니다.`, st, vars());
      while (st.plus < n && st.minus < n) {
        const d = Math.abs(st.plus - st.minus), buy = Math.min(st.cnt[st.plus], -st.cnt[st.minus]);
        st.result += d * buy; st.cnt[st.plus] -= buy; st.cnt[st.minus] += buy;
        st.deliver = { from: st.plus, to: st.minus, buy }; st.log.push(`${d}×${buy}`);
        rec.push(30, `${st.plus + 1}번 → ${st.minus + 1}번으로 ${buy}마리 배달: 거리 ${d} × ${buy} = ${d * buy}. 누적 비용 ${st.result}.`, st, vars());
        const op = st.plus, om = st.minus;
        while (st.plus < n && st.cnt[st.plus] <= 0) st.plus++;
        while (st.minus < n && st.cnt[st.minus] >= 0) st.minus++;
        st.deliver = null;
        if (st.plus < n && st.minus < n && (op !== st.plus || om !== st.minus))
          rec.push(34, `${op !== st.plus ? `${op + 1}번은 다 팔았으니 다음 판매자 ${st.plus + 1}번으로` : ''}${op !== st.plus && om !== st.minus ? ', ' : ''}${om !== st.minus ? `${om + 1}번은 다 샀으니 다음 구매자 ${st.minus + 1}번으로` : ''} 포인터를 옮깁니다.`, st, vars());
      }
      rec.push(36, `모든 거래가 끝났습니다. 최소 배달 비용은 ${st.result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, n = L0.length, S = 70, X0 = 40, Y = 100;
      let o = '';
      for (let i = 0; i < n; i++) {
        const v = s.cnt[i], x = X0 + i * S;
        const cls = s.deliver && (i === s.deliver.from || i === s.deliver.to) ? 'path' : i === s.plus ? 'cur' : i === s.minus ? 'dep' : v === 0 ? 'gone' : '';
        o += `<g class="ac ${cls}"><rect x="${x + 4}" y="${Y}" width="${S - 8}" height="48" rx="8"/><text x="${x + S / 2}" y="${Y + 30}" text-anchor="middle">${v > 0 ? '+' + v : v}</text></g>`;
        o += `<text class="cn" x="${x + S / 2}" y="${Y + 64}" text-anchor="middle">${i + 1}번 · ${L0[i] > 0 ? '판매' : '구매'} ${Math.abs(L0[i])}</text>`;
        const mk = [i === s.plus ? 'plus' : '', i === s.minus ? 'minus' : ''].filter(Boolean);
        if (mk.length) o += `<text class="mk strong" x="${x + S / 2}" y="${Y + 84}" text-anchor="middle">▲ ${mk.join('·')}</text>`;
      }
      if (s.deliver) {
        const x1 = X0 + s.deliver.from * S + S / 2, x2 = X0 + s.deliver.to * S + S / 2, top = Y - 20 - Math.abs(x2 - x1) * 0.18;
        o += `<path class="flowl" d="M${x1},${Y - 4} C${x1},${top} ${x2},${top} ${x2},${Y - 6}" marker-end="url(#farr)"/><text class="mk strong" x="${(x1 + x2) / 2}" y="${top + 8}" text-anchor="middle">${s.deliver.buy}마리</text>`;
      }
      const defs = `<defs><marker id="farr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead hi"/></marker></defs>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + n * S} ${Y + 96}" role="img" aria-label="가게와 배달">${defs}${o}</svg>`;
    },
  };
}

// ───────── 17612 쇼핑몰 ─────────
{
  const K = 2, MEM = [[11, 3], [22, 1], [33, 2], [44, 2], [55, 1], [66, 3]];

  SIMS['Main_17612_쇼핑몰'] = {
    summary: `계산대 K개 앞에 고객 N명이 줄을 서 있고, 물건이 w개인 고객은 계산에 w분이 걸립니다. 고객은 가장 빨리 비는 계산대로 가고(같으면 번호가 작은 곳), 동시에 계산이 끝나면 번호가 큰 계산대 고객이 먼저 나갑니다. 나가는 순서대로 i × 회원번호를 더한 값을 구합니다.`,
    idea: `계산대를 두 개의 우선순위 큐로 관리합니다. wait는 비어 있는 계산대(빈 시각이 빠른 순, 같으면 번호가 작은 순)이고, count는 계산 중인 계산대(끝나는 시각이 빠른 순, 같으면 번호가 큰 순 = 나가는 순서)입니다. 빈 계산대가 없으면 count에서 가장 먼저 끝나는 고객을 내보내고, 같은 시각에 끝나는 고객도 모두 내보낸 뒤 다음 고객을 wait의 맨 앞 계산대에 배정합니다.`,
    input: `${MEM.length} ${K}\n${MEM.map(m => m.join(' ')).join('\n')}`,
    output: '957',
    inputNote: `고객 6명, 계산대 2개. 3분에 두 계산대가 동시에 끝나는 순간이 있어 "번호 큰 계산대가 먼저 나감" 규칙이 드러납니다.`,
    ranges: [[39, 59]],
    legend: [['cur', '방금 배정된 계산대'], ['path', '방금 나간 고객'], ['vis', '계산 중'], ['blank', '비어 있음']],
    gen() {
      const ctr = Array.from({ length: K }, (_, i) => ({ num: i, time: 0, member: null, w: 0 }));
      const st = { ctr, queue: MEM.map(m => [...m]), exits: [], hl: null, result: 0, now: 0 };
      const rec = recorder();
      const vars = () => [['wait (빈 계산대)', st.ctr.filter(c => c.member == null).map(c => `${c.num + 1}번@${c.time}`).join(' ') || '없음'], ['count (계산 중)', st.ctr.filter(c => c.member != null).sort((a, b) => a.time - b.time || b.num - a.num).map(c => `${c.num + 1}번→${c.time}분`).join(' ') || '없음'], ['result', st.result]];
      const exit = (c, line, extra) => {
        const idx = st.exits.length + 1; st.result += idx * c.member;
        st.exits.push([idx, c.member, c.time]); st.now = c.time;
        st.hl = { type: 'exit', num: c.num, id: c.member };
        rec.push(line, `${c.time}분: ${c.num + 1}번 계산대의 고객 ${J(c.member, '이/가')} ${idx}번째로 나갑니다${extra || ''}. ${idx} × ${c.member} = ${idx * c.member}, 누적 ${st.result}.`, st, vars());
        c.member = null;
      };
      rec.push(39, `계산대 ${K}개가 모두 0분부터 비어 있습니다(wait 큐).`, st, vars());
      while (st.queue.length) {
        const [id, w] = st.queue[0];
        if (st.ctr.every(c => c.member != null)) {
          const order = () => st.ctr.filter(c => c.member != null).sort((a, b) => a.time - b.time || b.num - a.num);
          const first = order()[0]; const t = first.time;
          exit(first, 46, ' (빈 계산대가 없어 가장 먼저 끝나는 고객부터)');
          let o2; while ((o2 = order()[0]) && o2.time === t) exit(o2, 48, ' (같은 시각에 끝나서 이어서, 번호가 작은 계산대는 나중에)');
        }
        const free = st.ctr.filter(c => c.member == null).sort((a, b) => a.time - b.time || a.num - b.num)[0];
        st.queue.shift(); st.now = free.time;
        free.time += w; free.member = id; free.w = w;
        st.hl = { type: 'in', num: free.num };
        rec.push(54, `고객 ${id}(물건 ${w}개)을 가장 빨리 빈 ${free.num + 1}번 계산대에 배정합니다. ${free.time - w}분에 시작해 ${free.time}분에 끝납니다.`, st, vars());
      }
      while (st.ctr.some(c => c.member != null)) {
        const c = st.ctr.filter(c => c.member != null).sort((a, b) => a.time - b.time || b.num - a.num)[0];
        exit(c, 57, ' (줄이 비어 남은 고객을 끝나는 순서대로)');
      }
      st.hl = null;
      rec.push(59, `모두 나갔습니다. 나간 순서 ${J(st.exits.map(e => e[1]).join(', '), '으로/로')} 계산한 값은 ${st.result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      let o = `<text class="cap" x="10" y="20">줄 선 고객</text><text class="cap" x="150" y="20">계산대</text><text class="cap" x="360" y="20">나간 순서</text>`;
      s.queue.forEach(([id, w], k) => { o += `<g class="ac"><rect x="10" y="${32 + k * 40}" width="104" height="32" rx="7"/><text x="62" y="${53 + k * 40}" text-anchor="middle" style="font-size:13px">${id} · ${w}개</text></g>`; });
      s.ctr.forEach((c, k) => {
        const y = 32 + k * 86, cls = s.hl && s.hl.num === c.num ? (s.hl.type === 'in' ? 'cur' : 'path') : c.member != null ? 'vis' : 'blank';
        o += `<text class="cn" x="150" y="${y + 12}">${c.num + 1}번 계산대</text><g class="ac ${cls}"><rect x="150" y="${y + 18}" width="180" height="52" rx="9"/>`;
        o += c.member != null ? `<text x="240" y="${y + 41}" text-anchor="middle">고객 ${c.member}</text><text class="cn" x="240" y="${y + 60}" text-anchor="middle">${c.time}분에 끝남</text>` : s.hl && s.hl.num === c.num && s.hl.type === 'exit' ? `<text x="240" y="${y + 50}" text-anchor="middle" style="font-size:13px">${s.hl.id} 나감 → 빔</text>` : `<text class="cn" x="240" y="${y + 48}" text-anchor="middle">${c.time}분부터 비어 있음</text>`;
        o += '</g>';
      });
      s.exits.forEach(([idx, id, t], k) => {
        const last = k === s.exits.length - 1 && s.hl && s.hl.type === 'exit';
        o += `<g class="ac ${last ? 'path' : 'vis'}"><rect x="360" y="${32 + k * 36}" width="130" height="30" rx="7"/><text x="425" y="${52 + k * 36}" text-anchor="middle" style="font-size:13px">${idx}. ${id} (${t}분)</text></g>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 500 ${Math.max(32 + MEM.length * 40, 32 + K * 86) + 6}" role="img" aria-label="계산대 상황">${o}</svg>`;
    },
  };
}

// ───────── 9764 서로 다른 자연수의 합 ─────────
{
  const QS = [6, 4], MX = 6;

  SIMS['Main_9764_서로다른자연수의합'] = {
    summary: `양의 정수 N을 서로 다른 자연수의 합으로 나타내는 방법의 수를 구합니다(순서만 다른 것은 같은 방법). 테스트 케이스가 여러 개 주어집니다.`,
    idea: `dp[i][j] = i를 j 이하의 서로 다른 자연수들의 합으로 나타내는 방법의 수입니다. j를 쓰지 않으면 dp[i][j−1], j를 쓰면 남은 i−j를 j−1 이하의 수로 만들어야 하므로 dp[i−j][j−1]가지입니다. i = j일 때는 j 하나만 쓰는 방법 1가지를 더합니다. 가장 큰 N까지 표를 한 번 채워 두고 각 질문에 dp[N][N]으로 답합니다.`,
    input: `${QS.length}\n${QS.join('\n')}`,
    output: '4\n2',
    inputNote: `질문 2개: 6과 4. 6 = 6 = 1+5 = 2+4 = 1+2+3 (4가지), 4 = 4 = 1+3 (2가지).`,
    ranges: [[27, 42], [19, 21]],
    legend: [['cur', '지금 채우는 dp[i][j]'], ['dep', '참고하는 칸'], ['vis', '채운 칸'], ['path', '답 dp[N][N]']],
    gen() {
      const dp = Array.from({ length: MX + 1 }, () => Array(MX + 1).fill(0));
      const st = { dp, i: 0, j: 0, deps: [], answers: [] };
      const rec = recorder();
      const vars = calc => [['계산', calc || '-'], ['답', st.answers.join(', ') || '-']];
      rec.push(28, `가장 큰 N = ${MX}까지 표를 채웁니다. 행 i는 만들 수, 열 j는 쓸 수 있는 가장 큰 수입니다.`, st, vars());
      for (let i = 1; i <= MX; i++) for (let j = 1; j <= MX; j++) {
        st.i = i; st.j = j;
        if (i > j) {
          dp[i][j] = dp[i][j - 1] + dp[i - j][j - 1]; st.deps = [[i, j - 1], [i - j, j - 1]];
          rec.push(33, `${J(i, '을/를')} ${j} 이하로: ${J(j, '을/를')} 안 쓰면 dp[${i}][${j - 1}] = ${dp[i][j - 1]}, ${J(j, '을/를')} 쓰면 남은 ${i - j}를 ${j - 1} 이하로 dp[${i - j}][${j - 1}] = ${dp[i - j][j - 1]} → ${dp[i][j]}`, st, vars(`${dp[i][j - 1]} + ${dp[i - j][j - 1]} = ${dp[i][j]}`));
        } else if (i === j) {
          dp[i][i] = dp[i][i - 1] + 1; st.deps = [[i, i - 1]];
          rec.push(35, `${J(i, '을/를')} ${i} 이하로: ${J(i, '을/를')} 안 쓰는 dp[${i}][${i - 1}] = ${dp[i][i - 1]}에 "${i}" 하나만 쓰는 1가지를 더해 ${dp[i][i]}`, st, vars(`${dp[i][i - 1]} + 1 = ${dp[i][i]}`));
        } else {
          dp[i][j] = dp[i][j - 1]; st.deps = [[i, j - 1]];
          rec.push(37, `${J(j, '은/는')} ${i}보다 커서 쓸 수 없으니 dp[${i}][${j - 1}]와 같은 ${dp[i][j]}`, st, vars(`= ${dp[i][j]}`));
        }
      }
      st.i = st.j = 0; st.deps = [];
      for (const q of QS) { st.answers.push(`${q} → ${dp[q][q]}`); }
      rec.push(20, `질문마다 dp[N][N]을 출력합니다: ${QS.map(q => `dp[${q}][${q}] = ${dp[q][q]}`).join(', ')}. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 56, LX = 70, TY = 50;
      let o = `<text class="cn" x="${LX + MX * C / 2}" y="16" text-anchor="middle">j = 쓸 수 있는 가장 큰 수</text><text class="cn" x="8" y="${TY - 10}">i = 만들 수</text>`;
      for (let j = 1; j <= MX; j++) o += `<text class="cap" x="${LX + (j - 1) * C + C / 2}" y="${TY - 10}" text-anchor="middle">${j}</text>`;
      const done = (i, j) => i < s.i || (i === s.i && j <= s.j) || s.answers.length;
      for (let i = 1; i <= MX; i++) {
        o += `<text class="cap" x="${LX - 16}" y="${TY + (i - 1) * C + C / 2 + 5}" text-anchor="end">${i}</text>`;
        for (let j = 1; j <= MX; j++) {
          const x = LX + (j - 1) * C, y = TY + (i - 1) * C, isDep = s.deps.some(([a, b]) => a === i && b === j);
          const ans = s.answers.length && i === j && QS.includes(i);
          const cls = ans ? 'path' : i === s.i && j === s.j ? 'cur' : isDep ? 'dep' : done(i, j) ? 'vis' : 'blank';
          o += `<g class="ac ${cls}"><rect x="${x + 3}" y="${y + 3}" width="${C - 6}" height="${C - 6}" rx="7"/><text x="${x + C / 2}" y="${y + C / 2 + 5}" text-anchor="middle">${done(i, j) ? s.dp[i][j] : ''}</text></g>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${LX + MX * C + 10} ${TY + MX * C + 8}" style="max-width:${(LX + MX * C + 10) * 1.2}px" role="img" aria-label="dp 표">${o}</svg>`;
    },
  };
}

// ───────── 22352 항체 인식 ─────────
{
  const BEFORE = [[1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 1, 2, 3, 4], [5, 5, 5, 4, 4]];
  const AFTER = [[1, 1, 7, 7, 3], [1, 7, 7, 3, 3], [1, 1, 7, 3, 4], [5, 5, 5, 4, 4]];
  const R = BEFORE.length, C = BEFORE[0].length, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  SIMS['Main_22352_항체인식'] = {
    summary: `격자의 각 칸에 데이터 값이 있습니다. 백신을 놓으면 한 칸에서 시작한 항체가 같은 값을 가진 상하좌우 칸으로 끝까지 퍼지고, 퍼진 칸들은 모두 같은 새 값으로 바뀝니다. 백신 전후 격자가 주어질 때 이 백신이었을 수 있는지(YES/NO) 판단합니다.`,
    idea: `항체가 퍼지는 범위는 "백신 전 격자에서 값이 같은 칸끼리 이어진 덩어리" 하나입니다. 먼저 BFS로 덩어리마다 번호를 붙입니다(makeSet). 그다음 값이 달라진 첫 칸에서 그 덩어리 전체가 같은 새 값으로 바뀌었는지 BFS로 확인하고(isNormal), 값이 달라진 나머지 칸이 모두 같은 덩어리에 속하는지 봅니다. 하나라도 어긋나면 NO입니다.`,
    input: `${R} ${C}\n${BEFORE.map(r => r.join(' ')).join('\n')}\n${AFTER.map(r => r.join(' ')).join('\n')}`,
    output: 'YES',
    inputNote: `4×5 격자. 백신 후에는 값 2인 덩어리 전체가 7로 바뀌었습니다.`,
    ranges: [[39, 60]],
    legend: [['cur', '지금 번호를 붙이는 덩어리'], ['vis', '번호를 붙인 칸 (모서리 숫자 = 덩어리 번호)'], ['dep', '값이 달라진 칸'], ['path', '확인을 마친 칸']],
    gen() {
      const set = Array.from({ length: R }, () => Array(C).fill(0));
      const st = { set, cur: [], checked: [], diffAt: null, phase: 'label', result: null, idx: 0 };
      const rec = recorder();
      const vars = () => [['덩어리 수', st.idx], ['결과', st.result ?? '-']];
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        if (set[i][j]) continue;
        const idx = ++st.idx, q = [[i, j]], cells = [[i, j]]; set[i][j] = idx;
        while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= R || ny >= C || set[nx][ny] || BEFORE[nx][ny] !== BEFORE[x][y]) continue; set[nx][ny] = idx; q.push([nx, ny]); cells.push([nx, ny]); } }
        st.cur = cells;
        rec.push(46, `(${i + 1}, ${j + 1})에서 BFS로 값 ${BEFORE[i][j]}인 칸들을 이어 ${idx}번 덩어리로 묶습니다 (${cells.length}칸).`, st, vars());
      }
      st.cur = []; st.phase = 'check';
      let beforeSet = -1;
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        if (BEFORE[i][j] === AFTER[i][j]) continue;
        st.diffAt = [i, j];
        if (beforeSet === -1) {
          const comp = []; for (let x = 0; x < R; x++) for (let y = 0; y < C; y++) if (set[x][y] === set[i][j]) comp.push([x, y]);
          const ok = comp.every(([x, y]) => AFTER[x][y] === AFTER[i][j]);
          st.checked = comp;
          rec.push(54, `처음으로 값이 달라진 칸은 (${i + 1}, ${j + 1})입니다(${BEFORE[i][j]} → ${AFTER[i][j]}). 이 칸이 속한 ${set[i][j]}번 덩어리 ${comp.length}칸이 모두 ${AFTER[i][j]}로 바뀌었는지 BFS로 확인합니다: ${ok ? '모두 맞습니다.' : '아닌 칸이 있어 NO입니다.'}`, st, vars());
          if (!ok) { st.result = 'NO'; return rec.frames; }
          beforeSet = set[i][j];
        } else if (beforeSet !== set[i][j]) {
          st.result = 'NO'; rec.push(56, `(${i + 1}, ${j + 1})도 값이 달라졌는데 다른 덩어리라 한 번의 백신으로는 불가능합니다. NO`, st, vars()); return rec.frames;
        } else {
          rec.push(56, `(${i + 1}, ${j + 1})도 값이 달라졌지만 같은 ${beforeSet}번 덩어리라 괜찮습니다.`, st, vars());
        }
      }
      st.diffAt = null; st.result = 'YES';
      rec.push(60, '값이 달라진 칸이 모두 한 덩어리였고 그 덩어리가 통째로 같은 값으로 바뀌었습니다. YES — 실제 실행 결과와 같습니다.', st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 44, G = 40, X2 = C * S + G + 8;
      let o = `<text class="cap" x="4" y="16">백신 전 (덩어리 번호)</text><text class="cap" x="${X2}" y="16">백신 후</text>`;
      const has = (arr, i, j) => arr.some(([x, y]) => x === i && y === j);
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const x = 4 + j * S, y = 26 + i * S, diff = BEFORE[i][j] !== AFTER[i][j];
        const c1 = has(s.cur, i, j) ? 'cur' : s.set[i][j] ? (s.phase === 'check' && has(s.checked, i, j) ? 'path' : 'vis') : 'blank';
        o += `<g class="ac ${c1}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${x + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle">${BEFORE[i][j]}</text>${s.set[i][j] ? `<text class="cn" x="${x + 7}" y="${y + 14}">${s.set[i][j]}</text>` : ''}</g>`;
        const isCur = s.diffAt && s.diffAt[0] === i && s.diffAt[1] === j;
        const c2 = s.phase === 'check' && diff ? (has(s.checked, i, j) && !isCur ? 'path' : 'dep') : diff ? 'dep' : '';
        o += `<g class="ac ${c2}${isCur ? ' focus' : ''}"><rect x="${X2 + j * S + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X2 + j * S + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle">${AFTER[i][j]}</text></g>`;
      }
      o += `<text class="cap" x="${C * S + G / 2 + 4}" y="${26 + R * S / 2 + 6}" text-anchor="middle">→</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X2 + C * S + 4} ${26 + R * S + 6}" role="img" aria-label="백신 전후 격자">${o}</svg>`;
    },
  };
}

// ───────── 26598 색종이와 공예 ─────────
{
  const P = ['AABBC', 'AABBC', 'DDDEC', 'FFDEE'];
  const R = P.length, C = P[0].length;

  SIMS['Main_26598_색종이와공예'] = {
    summary: `알파벳으로 칠해진 N×M 격자가 주어지고, 상하좌우로 이어진 같은 글자들이 한 색종이 조각입니다. 모든 조각이 빈틈없는 직사각형이면 "dd", 아니면 "BaboBabo"를 출력합니다.`,
    idea: `왼쪽 위부터 훑으면 처음 만나는 칸이 그 조각의 왼쪽 위 모서리여야 합니다. 그 칸에서 BFS로 조각을 넓히되, 위나 왼쪽에서 아직 안 센 같은 글자가 나오면 왼쪽 위 모서리가 아니라는 뜻이므로 바로 실패입니다. BFS가 끝나면 조각의 칸 수가 (가장 아래 − 시작 + 1) × (가장 오른쪽 − 시작 + 1), 즉 감싸는 직사각형의 넓이와 같은지 확인합니다.`,
    input: `${R} ${C}\n${P.join('\n')}`,
    output: 'BaboBabo',
    inputNote: `4×5 격자. A, B, C 조각은 직사각형이지만 D 조각은 ㄱ자 모양입니다.`,
    ranges: [[29, 62]],
    legend: [['cur', '지금 BFS로 넓힌 조각'], ['dep', '감싸는 직사각형'], ['vis', '확인을 마친 조각'], ['bad', '직사각형이 아님']],
    gen() {
      const vis = Array.from({ length: R }, () => Array(C).fill(false));
      const st = { done: [], cur: [], box: null, bad: false, result: null };
      const rec = recorder();
      const vars = calc => [['통과한 조각', st.done.map(d => d.ch).join(', ') || '-'], ['비교', calc || '-'], ['결과', st.result ?? '-']];
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        if (vis[i][j]) continue;
        const ch = P[i][j], q = [[i, j]], cells = [[i, j]]; vis[i][j] = true;
        let mx = i, my = j, early = false;
        while (q.length && !early) { const [x, y] = q.shift(); for (const [dx, dy, k] of [[1, 0, 0], [0, 1, 1], [-1, 0, 2], [0, -1, 3]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= R || ny >= C || P[nx][ny] !== ch || vis[nx][ny]) continue; if (k > 1) { early = true; break; } vis[nx][ny] = true; q.push([nx, ny]); cells.push([nx, ny]); mx = Math.max(mx, nx); my = Math.max(my, ny); } }
        st.cur = cells; st.box = { x: i, y: j, x2: mx, y2: my };
        rec.push(48, `(${i + 1}, ${j + 1})에서 '${ch}' 조각을 BFS로 넓힙니다. 아래·오른쪽으로만 이어 가며 ${cells.length}칸을 찾았습니다.`, st, vars());
        const area = (mx - i + 1) * (my - j + 1);
        if (early || cells.length !== area) {
          st.bad = true; st.result = 'BaboBabo';
          rec.push(62, early ? `위나 왼쪽에 같은 '${ch}'가 남아 있어 직사각형이 아닙니다. BaboBabo` : `칸 수 ${cells.length} ≠ 감싸는 직사각형 넓이 ${mx - i + 1} × ${my - j + 1} = ${area}. 빈 곳이 있으니 직사각형이 아닙니다. BaboBabo — 실제 실행 결과와 같습니다.`, st, vars(`${cells.length} vs ${area}`));
          return rec.frames;
        }
        rec.push(62, `칸 수 ${cells.length} = 감싸는 직사각형 넓이 ${mx - i + 1} × ${my - j + 1} = ${area}. '${ch}' 조각은 직사각형입니다.`, st, vars(`${cells.length} = ${area}`));
        st.done.push({ ch, cells }); st.cur = []; st.box = null;
      }
      st.result = 'dd'; rec.push(37, '모든 조각이 직사각형입니다. dd', st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 56, O = 8;
      const has = (arr, i, j) => arr.some(([x, y]) => x === i && y === j);
      let o = '';
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const inCur = has(s.cur, i, j), inBox = s.box && i >= s.box.x && i <= s.box.x2 && j >= s.box.y && j <= s.box.y2;
        const cls = inCur ? (s.bad ? 'trybad2' : 'cur') : inBox ? 'dep' : s.done.some(d => has(d.cells, i, j)) ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${O + j * S + 2}" y="${O + i * S + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${O + j * S + S / 2}" y="${O + i * S + S / 2 + 6}" text-anchor="middle">${P[i][j]}</text></g>`;
      }
      if (s.box) o += `<rect class="boxl" x="${O + s.box.y * S}" y="${O + s.box.x * S}" width="${(s.box.y2 - s.box.y + 1) * S}" height="${(s.box.x2 - s.box.x + 1) * S}" rx="9"/>`;
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S} ${O * 2 + R * S}" style="max-width:${(O * 2 + C * S) * 1.3}px" role="img" aria-label="색종이 격자">${o}</svg>`;
    },
  };
}

// ───────── 32954 젓가락 고르기 ─────────
{
  const K = 3, A = [5, 4, 2];

  SIMS['Main_32954_젓가락고르기'] = {
    summary: `색이 N종류인 젓가락이 색마다 A_i개 있고, 같은 색 두 개가 한 쌍입니다. 색을 보지 않고 X개를 뽑을 때, 어떻게 뽑히더라도 반드시 K쌍을 만들 수 있는 최소 X를 구합니다(불가능하면 -1).`,
    idea: `"가장 운이 나쁘게" 뽑혀서 K−1쌍밖에 못 만드는 경우 최대 몇 개까지 뽑을 수 있는지 구하고, 거기에 1개를 더하면 됩니다. 운이 나쁜 경우는 색마다 한 개씩 짝 없이 남기고(처음 N개), 쌍은 홀수 개로 맞춰 남는 한 개가 짝을 이루지 않게 쌓는 것입니다. 색별로 쌓을 수 있는 쌍을 더해 가다가 K번째 쌍이 되는 순간의 개수가 답입니다.`,
    input: `${A.length} ${K}\n${A.join(' ')}`,
    output: '8',
    inputNote: `젓가락 색 3종류(5개, 4개, 2개), 필요한 쌍 3개.`,
    ranges: [[24, 49]],
    legend: [['vis', '최악의 경우 뽑힌 젓가락'], ['dep', '쌍을 이룬 젓가락'], ['path', 'K번째 쌍을 완성하는 마지막 한 개'], ['blank', '남은 젓가락']],
    gen() {
      const st = { drawn: A.map(() => 0), pairs: A.map(() => 0), bad: 0, count: 0, last: -1, color: -1 };
      const rec = recorder();
      const vars = calc => [['badCase (뽑은 수)', st.bad], ['만든 쌍', `${st.count} / ${K}`], ['계산', calc || '-']];
      const total = A.reduce((s, a) => s + Math.floor(a / 2), 0);
      rec.push(25, `만들 수 있는 쌍은 최대 ${A.map(a => Math.floor(a / 2)).join(' + ')} = ${total}개로 ${K}개 이상이니 가능합니다.`, st, vars());
      st.drawn = A.map(() => 1); st.bad = A.length;
      rec.push(28, `최악의 경우는 먼저 모든 색을 한 개씩 뽑아 쌍이 하나도 없는 상태입니다: ${A.length}개.`, st, vars());
      for (let i = 0; i < A.length; i++) {
        let num = A[i]; const even = num % 2 === 0; if (even) num--;
        st.color = i;
        if (num <= 2) { rec.push(34, `색 ${i + 1}(${A[i]}개)은 짝 없이 한 개만 남기는 상태로는 더 쌓을 쌍이 없습니다.`, st, vars()); continue; }
        const c = Math.floor(num / 2);
        if (st.count + c < K) {
          st.drawn[i] = num; st.pairs[i] = c; st.bad += num - 1; st.count += c;
          rec.push(38, `색 ${i + 1}: ${even ? `${A[i]}개 중 한 개는 남겨 홀수 ${num}개로 맞추고, ` : ''}${num}개를 뽑으면 ${c}쌍 + 짝 없는 1개. ${num - 1}개를 더 뽑아도 아직 ${st.count}쌍(< ${K})입니다.`, st, vars(`badCase += ${num - 1}`));
        } else {
          const need = K - st.count; st.drawn[i] = 1 + need * 2 - 1; st.pairs[i] = need; st.bad += need * 2 - 1; st.count = K; st.last = i;
          rec.push(40, `색 ${i + 1}: ${need > 1 ? `${need - 1}쌍을 더 쌓고(2개씩) ` : '이미 뽑힌 한 개와 '}한 개를 더 뽑는 순간 ${K}번째 쌍이 완성됩니다. ${need * 2 - 1}개를 더해 ${st.bad}개.`, st, vars(`badCase += (${K} − ${st.count - need}) × 2 − 1 = ${need * 2 - 1}`));
          break;
        }
      }
      st.color = -1;
      rec.push(49, `${st.bad - 1}개까지는 운이 나쁘면 ${K - 1}쌍뿐일 수 있지만, ${st.bad}개를 뽑으면 반드시 ${K}쌍이 생깁니다. 답 ${st.bad} — 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 30, H = 70, X0 = 110;
      let o = '';
      A.forEach((a, i) => {
        const y = 14 + i * 100;
        o += `<text class="cap${i === s.color ? '' : ''}" x="8" y="${y + 32}">색 ${i + 1}</text><text class="cn" x="8" y="${y + 50}">${a}개 · ${s.pairs[i]}쌍</text>`;
        for (let k = 0; k < a; k++) {
          const drawn = k < s.drawn[i], inPair = k >= 1 && k < 1 + s.pairs[i] * 2;
          const isLast = s.last === i && k === s.drawn[i] - 1;
          const cls = isLast ? 'path' : drawn ? (inPair ? 'dep' : 'vis') : 'blank';
          o += `<g class="ac ${cls}"><rect x="${X0 + k * (W + 10) + (k >= 1 ? Math.floor((k - 1) / 2) * 8 : 0)}" y="${y}" width="${W}" height="${H}" rx="8"/></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + 5 * (W + 10) + 30} ${14 + A.length * 100}" style="max-width:520px" role="img" aria-label="색별 젓가락">${o}</svg>`;
    },
  };
}

// ───────── 12979 종이 접기 ─────────
{
  const W = 10, H = 7, A = 20;

  SIMS['Main_12979_종이접기'] = {
    summary: `W×H 종이를 변과 평행한 선으로 접어(접은 뒤에도 가로·세로가 정수) 넓이가 A인 종이를 만들 때, 접는 횟수의 최솟값을 구합니다(불가능하면 -1).`,
    idea: `한 번 접으면 한 변의 길이를 원래의 절반 이상 어떤 정수로든 줄일 수 있습니다. 그래서 가로를 x로 만드는 최소 횟수는 x를 두 배씩 늘려 W 이상이 될 때까지의 횟수와 같습니다. A = x × y가 되는 약수 쌍을 모두(√A까지) 시도해 가로·세로 횟수의 합이 가장 작은 것을 고릅니다. x > W이거나 y > H면 그 쌍은 불가능합니다.`,
    input: `${W} ${H} ${A}`,
    output: '2',
    inputNote: `10×7 종이로 넓이 20을 만듭니다. 약수 쌍은 1×20, 20×1, 2×10, 10×2, 4×5, 5×4입니다.`,
    ranges: [[19, 43]],
    legend: [['path', '목표 크기 x × y'], ['dep', '불가능한 크기'], ['blank', '원래 종이 W × H']],
    gen() {
      const st = { x: 0, y: 0, ok: null, chainX: [], chainY: [], cost: null, best: null, bestPair: null, tried: [] };
      const rec = recorder();
      const vars = () => [['시도한 쌍', st.tried.map(t => `${t[0]}×${t[1]}:${t[2] ?? '✕'}`).join(' ') || '-'], ['result', st.best ?? '∞']];
      const chain = (len, target) => { const c = [target]; while (c.at(-1) < len) c.push(c.at(-1) * 2); return c; };
      rec.push(20, `A = ${A}의 약수를 1부터 √${A} ≈ ${Math.floor(Math.sqrt(A))}까지 찾아, 약수 쌍마다 (가로, 세로) 두 방향을 모두 시도합니다.`, st, vars());
      for (let i = 1; i * i <= A; i++) {
        if (A % i) continue;
        for (const [x, y] of [[i, A / i], [A / i, i]]) {
          Object.assign(st, { x, y });
          if (W < x || H < y) {
            st.ok = false; st.chainX = []; st.chainY = []; st.cost = null; st.tried.push([x, y, null]);
            rec.push(32, `${x} × ${y}: ${J(W < x ? `가로 ${x} > ${W}` : `세로 ${y} > ${H}`, '이라/라')} 접어서는 만들 수 없습니다 (접으면 길이가 줄기만 함).`, st, vars());
            continue;
          }
          st.ok = true; st.chainX = chain(W, x); st.chainY = chain(H, y);
          st.cost = st.chainX.length - 1 + st.chainY.length - 1; st.tried.push([x, y, st.cost]);
          const better = st.best == null || st.cost < st.best; if (better) { st.best = st.cost; st.bestPair = [x, y]; }
          rec.push(42, `${x} × ${y}: 가로 ${st.chainX.join(' → ')}(≥ ${W}) ${st.chainX.length - 1}번, 세로 ${st.chainY.join(' → ')}(≥ ${H}) ${st.chainY.length - 1}번 → ${st.cost}번${better ? ', 지금까지 최소' : ''}.`, st, vars());
        }
      }
      Object.assign(st, { x: st.bestPair[0], y: st.bestPair[1], ok: true });
      st.chainX = chain(W, st.x); st.chainY = chain(H, st.y); st.cost = st.best;
      rec.push(28, `가장 적게 접는 횟수는 ${st.best}번입니다 (${st.x} × ${st.y}). 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 26, O = 20;
      const cx = Math.min(s.x, 14), cy = Math.min(s.y, 14);
      let o = `<g class="ac blank"><rect x="${O}" y="${O}" width="${W * U}" height="${H * U}" rx="4"/></g><text class="cn" x="${O + W * U / 2}" y="${O - 6}" text-anchor="middle">W = ${W}</text><text class="cn" x="${O - 6}" y="${O + H * U / 2}" text-anchor="end">H=${H}</text>`;
      if (s.x) {
        o += `<g class="ac ${s.ok ? 'path' : 'dep'}" style="opacity:${s.ok ? 1 : 0.75}"><rect x="${O}" y="${O}" width="${cx * U}" height="${cy * U}" rx="6"/><text x="${O + Math.min(cx, W) * U / 2}" y="${O + Math.min(cy, H) * U / 2 + 5}" text-anchor="middle">${s.x} × ${s.y}</text></g>`;
        if (s.ok) {
          const tx = O + W * U + 24;
          o += `<text class="cap" x="${tx}" y="${O + 20}">가로 ${s.x}에서 두 배씩</text><text class="cn" x="${tx}" y="${O + 40}">${s.chainX.join(' → ')}  (${s.chainX.length - 1}번)</text>`;
          o += `<text class="cap" x="${tx}" y="${O + 76}">세로 ${s.y}에서 두 배씩</text><text class="cn" x="${tx}" y="${O + 96}">${s.chainY.join(' → ')}  (${s.chainY.length - 1}번)</text>`;
          o += `<text class="cap" x="${tx}" y="${O + 136}">접는 횟수 ${s.cost}</text>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${O + W * U + 220} ${O * 2 + Math.max(H, 14) * U}" role="img" aria-label="종이와 목표 크기">${o}</svg>`;
    },
  };
}

// ───────── 31091 거짓말 ─────────
{
  const KS = [4, 1, 2, 4, -2, -4], N = KS.length;
  const claim = k => k > 0 ? `${k}명 이상` : `${-k}명 이하`;

  SIMS['Main_31091_거짓말'] = {
    summary: `N명이 각자 "자신을 포함해 k명 이상이 거짓말을 한다" 또는 "k명 이하가 거짓말을 한다"고 말합니다. 거짓말하는 사람의 수로 가능한 값을 모두 구합니다.`,
    idea: `거짓말쟁이가 정확히 i명이라고 가정하면 누가 거짓말쟁이인지가 정해집니다: "k명 이상"은 k > i일 때, "k명 이하"는 k < i일 때 거짓입니다. 그렇게 센 거짓말쟁이 수가 i와 같으면 i는 가능한 답입니다. 두 종류의 주장을 각각 정렬해 두고 i를 0부터 N까지 늘리면서 포인터 두 개(pUp, nDown)로 세면 전체가 O(N log N)입니다.`,
    input: `${N}\n${KS.join(' ')}`,
    output: '2\n2 3',
    inputNote: `6명의 주장: 4명 이상, 1명 이상, 2명 이상, 4명 이상, 2명 이하, 4명 이하.`,
    ranges: [[25, 45]],
    legend: [['vis', '참인 주장'], ['trybad2', '거짓인 주장 (거짓말쟁이)'], ['path', '가능한 답'], ['dead', '모순']],
    gen() {
      const st = { i: -1, liars: [], ok: null, answers: [], checked: [] };
      const rec = recorder();
      const pos = KS.filter(k => k > 0).sort((a, b) => a - b), neg = KS.filter(k => k <= 0).map(k => -k).sort((a, b) => a - b);
      const vars = calc => [['"이상" (정렬)', pos.join(' ')], ['"이하" (정렬)', neg.join(' ')], ['계산', calc || '-'], ['가능한 답', st.answers.join(' ') || '-']];
      rec.push(31, `주장을 "k명 이상"(${pos.join(', ')})과 "k명 이하"(${neg.join(', ')})로 나눠 정렬합니다.`, st, vars());
      for (let i = 0, nDown = 0, pUp = 0; i <= N; i++) {
        while (pUp < pos.length && pos[pUp] <= i) pUp++;
        while (nDown < neg.length && neg[nDown] < i) nDown++;
        const liar = nDown + pos.length - pUp;
        st.i = i; st.liars = KS.map(k => k > 0 ? k > i : -k < i); st.ok = liar === i; st.checked.push([i, st.ok]);
        if (st.ok) st.answers.push(i);
        rec.push(st.ok ? 41 : 39, `거짓말쟁이가 ${i}명이라면: "이상" 중 ${i}보다 큰 ${pos.length - pUp}명, "이하" 중 ${i}보다 작은 ${nDown}명이 거짓 → ${liar}명. ${st.ok ? `${i}와 같으니 가능합니다.` : `${i}명이 아니라 모순입니다.`}`, st, vars(`${nDown} + ${pos.length} − ${pUp} = ${liar}`));
      }
      st.i = -1;
      rec.push(44, `가능한 거짓말쟁이 수는 ${st.answers.length}가지(${st.answers.join(', ')})입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 76;
      let o = `<text class="cap" x="6" y="18">사람들의 주장${s.i >= 0 ? ` (거짓말쟁이가 ${s.i}명이라면)` : ''}</text>`;
      KS.forEach((k, p) => {
        const x = 6 + p * (W + 6), cls = s.i < 0 ? '' : s.liars[p] ? 'trybad2' : 'vis';
        o += `<g class="ac ${cls}"><rect x="${x}" y="28" width="${W}" height="46" rx="8"/><text x="${x + W / 2}" y="56" text-anchor="middle" style="font-size:13px">${claim(k)}</text></g><text class="cn" x="${x + W / 2}" y="88" text-anchor="middle">${p + 1}번${s.i >= 0 ? (s.liars[p] ? ' · 거짓' : ' · 참') : ''}</text>`;
      });
      o += `<text class="cap" x="6" y="124">가정한 거짓말쟁이 수 i</text>`;
      for (let i = 0; i <= N; i++) {
        const done = s.checked.find(c => c[0] === i), x = 6 + i * 66;
        const cls = i === s.i ? (s.ok ? 'path' : 'cur') : done ? (done[1] ? 'path' : 'dead') : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x}" y="134" width="58" height="40" rx="8"/><text x="${x + 29}" y="160" text-anchor="middle">${i}</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${6 + N * (W + 6)} 184" role="img" aria-label="주장과 후보">${o}</svg>`;
    },
  };
}

// ───────── 32955 이상한 격자 ─────────
{
  const CA = 1, CB = 2, CC = 3, CD = 1, PTS = [[0, 1], [2, 4], [5, 0], [6, 3]];

  SIMS['Main_32955_이상한격자'] = {
    summary: `격자에서 x가 줄어드는 쪽으로 한 칸 가면 A, 늘어나는 쪽은 B, y가 줄어드는 쪽은 C, 늘어나는 쪽은 D만큼 체력이 듭니다. 흩어진 N명이 한 점에 모일 때 체력 합의 최솟값을 구합니다.`,
    idea: `가로 이동과 세로 이동은 서로 영향을 주지 않으므로 x좌표와 y좌표를 따로 풉니다. 한 축에서 모이는 위치 t를 가장 왼쪽부터 오른쪽으로 한 칸씩 옮기면, t보다 오른쪽 사람들의 비용은 (그 수 × A)만큼 줄고 왼쪽 사람들의 비용은 (그 수 × B)만큼 늡니다. 정렬해 두고 포인터로 그 수를 세면서 비용의 최솟값을 찾고, 두 축의 최솟값을 더합니다.`,
    input: `${PTS.length} ${CA} ${CB} ${CC} ${CD}\n${PTS.map(p => p.join(' ')).join('\n')}`,
    output: '19',
    inputNote: `4명, A=1·B=2·C=3·D=1. x 방향은 왼쪽으로 가는 게 싸고, y 방향은 위(+)로 가는 게 쌉니다.`,
    ranges: [[29, 53]],
    legend: [['cur', '지금 보는 모임 위치 t'], ['vis', '계산한 비용'], ['path', '최소 비용']],
    gen() {
      const axes = [{ name: 'x', vals: PTS.map(p => p[0]).sort((a, b) => a - b), dec: CA, inc: CB, cost: {}, best: null }, { name: 'y', vals: PTS.map(p => p[1]).sort((a, b) => a - b), dec: CC, inc: CD, cost: {}, best: null }];
      const st = { axes, ax: 0, t: null, done: false };
      const rec = recorder();
      const vars = calc => [['x 최소', axes[0].best ?? '-'], ['y 최소', axes[1].best ?? '-'], ['계산', calc || '-']];
      rec.push(30, `x좌표(${axes[0].vals.join(', ')})와 y좌표(${axes[1].vals.join(', ')})를 각각 정렬해 따로 계산합니다.`, st, vars());
      axes.forEach((a, ai) => {
        st.ax = ai;
        for (let t = a.vals[0]; t <= a.vals.at(-1); t++) {
          const hi = a.vals.filter(v => v > t), lo = a.vals.filter(v => v < t);
          const c = hi.reduce((s, v) => s + (v - t) * a.dec, 0) + lo.reduce((s, v) => s + (t - v) * a.inc, 0);
          a.cost[t] = c; st.t = t; const better = a.best == null || c < a.best; if (better) a.best = c;
          rec.push(50, `${a.name} = ${t}에 모이면: 더 큰 쪽 ${hi.length}명은 줄어드는 방향(칸당 ${a.dec}), 더 작은 쪽 ${lo.length}명은 늘어나는 방향(칸당 ${a.inc})으로 와서 ${c}.${better ? ' 지금까지 최소.' : ''}`, st, vars(`${hi.map(v => `(${v}−${t})×${a.dec}`).concat(lo.map(v => `(${t}−${v})×${a.inc}`)).join(' + ') || '0'} = ${c}`));
        }
      });
      st.t = null; st.done = true;
      rec.push(34, `x 방향 최소 ${axes[0].best} + y 방향 최소 ${axes[1].best} = ${axes[0].best + axes[1].best}. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 46, X0 = 60;
      let o = '';
      s.axes.forEach((a, ai) => {
        const y0 = 10 + ai * 190, lo = a.vals[0], hi = a.vals.at(-1), maxC = Math.max(...Object.values(a.cost), 1), active = ai === s.ax && !s.done;
        o += `<text class="cap${active || s.done ? '' : ' faded'}" x="6" y="${y0 + 16}">${a.name}축</text><text class="cn" x="6" y="${y0 + 32}">− 방향 ${a.dec} · + 방향 ${a.inc}</text>`;
        for (let t = lo; t <= hi; t++) {
          const x = X0 + (t - lo) * U, c = a.cost[t];
          if (c != null) {
            const h = Math.max(3, c / Math.max(maxC, 24) * 66), isMin = c === a.best && (s.done || ai < s.ax || (active && t <= s.t));
            o += `<g class="ac ${t === s.t && active ? 'cur' : isMin && (s.done || ai < s.ax) ? 'path' : 'vis'}"><rect x="${x + 8}" y="${y0 + 120 - h}" width="${U - 16}" height="${h}" rx="4"/></g><text class="cn" x="${x + U / 2}" y="${y0 + 116 - h}" text-anchor="middle">${c}</text>`;
          }
          o += `<text class="cn" x="${x + U / 2}" y="${y0 + 170}" text-anchor="middle">${t}</text>`;
        }
        o += `<line class="gridl" x1="${X0}" y1="${y0 + 128}" x2="${X0 + (hi - lo + 1) * U}" y2="${y0 + 128}"/>`;
        a.vals.forEach((v, k) => { const dup = a.vals.slice(0, k).filter(w => w === v).length; o += `<circle class="sensor" cx="${X0 + (v - lo) * U + U / 2}" cy="${y0 + 142 + dup * 12}" r="6"/>`; });
        if (active && s.t != null) o += `<text class="mk strong" x="${X0 + (s.t - lo) * U + U / 2}" y="${y0 + 186}" text-anchor="middle">▲ t</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + 8 * U} 392" role="img" aria-label="축별 모임 비용">${o}</svg>`;
    },
  };
}

// ───────── 14437 준오는 심술쟁이!! ─────────
{
  const S = 6, NAME = 'cat';

  SIMS['Main_14437_준오는심술쟁이'] = {
    summary: `소문자로 된 문제 이름에서 글자 몇 개를 골라 각각 1~25만큼 알파벳을 밀어 바꿉니다(한 글자는 한 번만). 민 양의 합이 정확히 s일 때 만들어질 수 있는 이름의 경우의 수를 구합니다.`,
    idea: `글자마다 민 양을 0(안 바꿈)~25 중 하나로 고르고, 합이 s가 되는 방법의 수를 세면 됩니다. count[j] = 지금까지 본 글자들로 합 j를 만드는 방법의 수라 하면, 글자를 하나 더 볼 때 새 count[j] = count[j−25] + … + count[j]입니다. 이 구간 합을 누적합 sum으로 한 번에 구해 글자당 O(s)에 처리합니다.`,
    input: `${S}\n${NAME}`,
    output: '28',
    inputNote: `s = 6, 이름 "cat"(3글자). s가 25보다 작아 구간 합의 왼쪽 끝은 항상 0입니다.`,
    ranges: [[17, 30]],
    legend: [['win', '더하는 구간 count[j−25 … j]'], ['dep', 'sum[j+1] − sum[max(j−25, 0)]'], ['cur', '지금 구하는 count[j]'], ['vis', '구한 값']],
    gen() {
      const st = { count: Array(S + 1).fill(0), sum: Array(S + 2).fill(0), letter: -1, j: -1, phase: '', lo: 0 };
      const rec = recorder();
      const vars = calc => [['count', st.count.join(' ')], ['sum', st.sum.join(' ')], ['계산', calc || '-']];
      st.count[0] = 1;
      rec.push(21, `아무 글자도 보기 전에는 합 0을 만드는 방법 1가지뿐입니다: count[0] = 1.`, st, vars());
      for (let i = 0; i < NAME.length; i++) {
        st.letter = i; st.j = -1; st.phase = 'sum';
        for (let j = 0; j <= S; j++) st.sum[j + 1] = st.sum[j] + st.count[j];
        rec.push(24, `${i + 1}번째 글자 '${NAME[i]}': 먼저 지금 count의 누적합 sum을 만듭니다 (sum[j+1] = count[0] + … + count[j]).`, st, vars());
        st.phase = 'count';
        for (let j = 1; j <= S; j++) {
          const lo = Math.max(j - 25, 0), old = st.count[j];
          st.count[j] = st.sum[j + 1] - st.sum[lo]; st.j = j; st.lo = lo;
          rec.push(27, `count[${j}] = sum[${j + 1}] − sum[${lo}] = ${st.sum[j + 1]} − ${st.sum[lo]} = ${st.count[j]}. '${NAME[i]}'를 0~${Math.min(j, 25)}만큼 밀고 나머지를 앞 글자들로 채우는 방법의 수입니다.`, st, vars(`이전 count[${lo}…${j}] 합 = ${st.count[j]} (전: ${old})`));
        }
      }
      st.j = -1; st.letter = NAME.length;
      rec.push(30, `세 글자를 모두 보고 합이 ${S}인 방법의 수 count[${S}] = ${J(st.count[S], '이/가')} 답입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 54, X0 = 70;
      let o = `<text class="cap" x="6" y="24">이름</text>`;
      NAME.split('').forEach((ch, k) => { o += `<g class="ac ${k === s.letter ? 'cur' : k < s.letter ? 'vis' : ''}"><rect x="${X0 + k * 46}" y="6" width="40" height="30" rx="7"/><text x="${X0 + k * 46 + 20}" y="27" text-anchor="middle">${ch}</text></g>`; });
      const rowC = 70, rowS = 150;
      o += `<text class="cap" x="6" y="${rowC + 26}">count</text><text class="cap" x="6" y="${rowS + 26}">sum</text>`;
      for (let j = 0; j <= S + 1; j++) {
        const x = X0 + j * C;
        if (j <= S) {
          const cls = s.phase === 'count' && j === s.j ? 'cur' : s.phase === 'count' && s.j >= 0 && j >= s.lo && j <= s.j ? 'win' : s.count[j] ? 'vis' : '';
          o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${rowC}" width="${C - 4}" height="40" rx="7"/><text x="${x + C / 2}" y="${rowC + 26}" text-anchor="middle">${s.count[j]}</text></g><text class="cn" x="${x + C / 2}" y="${rowC + 54}" text-anchor="middle">${j}</text>`;
        }
        const sc = s.phase === 'count' && s.j >= 0 && (j === s.j + 1 || j === s.lo) ? 'dep' : s.phase === 'sum' && j > 0 ? 'cur' : s.sum[j] ? 'vis' : '';
        o += `<g class="ac ${sc}"><rect x="${x + 2}" y="${rowS}" width="${C - 4}" height="40" rx="7"/><text x="${x + C / 2}" y="${rowS + 26}" text-anchor="middle" style="font-size:14px">${s.sum[j]}</text></g><text class="cn" x="${x + C / 2}" y="${rowS + 54}" text-anchor="middle">${j}</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + (S + 2) * C + 6} ${rowS + 60}" role="img" aria-label="count와 sum 배열">${o}</svg>`;
    },
  };
}

// ───────── 25608 장난감 섞기 ─────────
{
  const SEQ = [[3, -1, 2, -5], [2, 2, -1, 1], [-2, 4, -1, 3]], N = SEQ.length, M = SEQ[0].length;

  SIMS['Main_25608_장난감섞기'] = {
    summary: `길이가 같은 수열 N개의 순서만 바꿔 이어 붙여 긴 수열 하나를 만들 때, 그 수열의 최대 연속합(아무것도 안 고르면 0)의 최댓값을 구합니다.`,
    idea: `최대 연속합 구간은 "한 수열 안에서 끝나거나", "어떤 수열의 뒷부분 + 가운데 수열 몇 개 전체 + 어떤 수열의 앞부분"입니다. 그래서 수열마다 전체 합, 가장 큰 앞부분 합(front), 가장 큰 뒷부분 합(back), 내부 최대 연속합을 미리 구하고, N ≤ 10이므로 시작 수열(뒷부분)과 이어 붙일 수열들을 DFS로 모두 시도합니다. 합이 양수인 수열만 통째로 이어 붙일 가치가 있습니다.`,
    input: `${N} ${M}\n${SEQ.map(r => r.join(' ')).join('\n')}`,
    output: '14',
    inputNote: `수열 3개. 3번의 뒷부분(4 −1 3) + 2번 전체 + 1번의 앞부분(3 −1 2)이 최대입니다.`,
    ranges: [[39, 82]],
    legend: [['dep', '뒷부분 (시작 수열)'], ['cur', '통째로 이어 붙인 수열'], ['path', '앞부분 (마지막 수열)'], ['vis', '아직 안 쓴 수열']],
    gen() {
      const stats = SEQ.map(a => {
        let sum = 0, front = 0, fLen = 0, back = 0, bLen = 0, inA = 0, inMax = 0, bs = 0;
        a.forEach((v, j) => { sum += v; inA = Math.max(0, inA + v); inMax = Math.max(inMax, inA); bs += a[M - j - 1]; if (sum > front) { front = sum; fLen = j + 1; } if (bs > back) { back = bs; bLen = j + 1; } });
        return { sum, front, fLen, back, bLen, inMax };
      });
      const st = { stats, chain: [], max: 0, cand: null };
      const rec = recorder();
      const vars = calc => [['지금 이은 순서', st.chain.map(c => `${c.i + 1}${c.part === 'back' ? '(뒤)' : c.part === 'all' ? '(전체)' : '(앞)'}`).join(' + ') || '-'], ['계산', calc || '-'], ['max', st.max]];
      rec.push(39, `수열마다 전체 합 / 가장 큰 앞부분 합 / 가장 큰 뒷부분 합 / 내부 최대 연속합을 구합니다: ${stats.map((s, i) => `${i + 1}번 ${s.sum}/${s.front}/${s.back}/${s.inMax}`).join(', ')}.`, st, vars());
      const used = Array(N).fill(false);
      const dfs = (depth, value) => {
        if (depth === N) return;
        if (depth === 0) {
          for (let i = 0; i < N; i++) {
            if (stats[i].back <= 0 || used[i]) continue;
            used[i] = true; st.max = Math.max(st.max, stats[i].inMax);
            st.chain = [{ i, part: 'back' }];
            rec.push(69, `${i + 1}번 수열의 뒷부분(합 ${stats[i].back})으로 시작합니다. 이 수열 안의 최대 연속합 ${stats[i].inMax}도 후보입니다.`, st, vars(`max = ${st.max}`));
            dfs(1, stats[i].back); used[i] = false;
          }
        } else {
          for (let i = 0; i < N; i++) {
            if (stats[i].front <= 0 || used[i]) continue;
            const before = st.max; st.max = Math.max(st.max, value + stats[i].front);
            const base = st.chain.slice(0, depth);
            st.chain = [...base, { i, part: 'front' }];
            rec.push(75, `지금까지 ${value}에 ${i + 1}번의 앞부분(${stats[i].front})을 붙여 끝내면 ${value + stats[i].front}${value + stats[i].front > before ? ', 최댓값 갱신' : ''}.`, st, vars(`${value} + ${stats[i].front} = ${value + stats[i].front}`));
            if (stats[i].sum <= 0) continue;
            used[i] = true; st.chain = [...base, { i, part: 'all' }];
            rec.push(78, `${i + 1}번은 전체 합이 ${stats[i].sum} > 0이라 통째로 이어 붙이고 다음 수열을 더 봅니다 (${value} + ${stats[i].sum} = ${value + stats[i].sum}).`, st, vars());
            dfs(depth + 1, value + stats[i].sum); used[i] = false; st.chain = base;
          }
        }
      };
      dfs(0, 0);
      st.chain = [{ i: 2, part: 'back' }, { i: 1, part: 'all' }, { i: 0, part: 'front' }];
      rec.push(59, `모든 경우를 확인했습니다. 최대 연속합은 ${st.max}입니다 (3번 뒷부분 + 2번 전체 + 1번 앞부분). 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 46, X0 = 66, RH = 64;
      let o = '';
      SEQ.forEach((a, i) => {
        const y = 10 + i * RH, ch = s.chain.find(c => c.i === i), st = s.stats[i];
        o += `<text class="cap" x="6" y="${y + 26}">${i + 1}번</text>`;
        a.forEach((v, j) => {
          let cls = 'vis';
          if (ch) cls = ch.part === 'all' ? 'cur' : ch.part === 'back' ? (j >= M - st.bLen ? 'dep' : 'gone') : (j < st.fLen ? 'path' : 'gone');
          o += `<g class="ac ${cls}"><rect x="${X0 + j * C + 2}" y="${y}" width="${C - 4}" height="40" rx="7"/><text x="${X0 + j * C + C / 2}" y="${y + 26}" text-anchor="middle" style="font-size:14px">${v}</text></g>`;
        });
        o += `<text class="cn" x="${X0 + M * C + 10}" y="${y + 16}">합 ${st.sum} · 앞 ${st.front}</text><text class="cn" x="${X0 + M * C + 10}" y="${y + 32}">뒤 ${st.back} · 안 ${st.inMax}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + M * C + 120} ${10 + N * RH}" role="img" aria-label="수열들">${o}</svg>`;
    },
  };
}

// ───────── 29704 벼락치기 ─────────
{
  const T = 5, PR = [[2, 6], [3, 7], [1, 3], [2, 5]];

  SIMS['Main_29704_벼락치기'] = {
    summary: `문제 N개마다 푸는 데 걸리는 일수와, 기한 T일 안에 못 내면 내야 하는 벌금이 있습니다. 한 번에 한 문제씩만 풀 수 있을 때 벌금의 최솟값을 구합니다.`,
    idea: `벌금을 최소로 하는 것은 "푼 문제들의 벌금 합(피한 벌금)"을 최대로 하는 것과 같습니다. 일수를 무게, 벌금을 가치로 보면 0/1 배낭 문제입니다. dp[i][j] = 앞 i개 문제 중 j일 안에 풀어 피할 수 있는 벌금의 최댓값을 채우고, 전체 벌금에서 dp[N][T]를 뺍니다.`,
    input: `${PR.length} ${T}\n${PR.map(p => p.join(' ')).join('\n')}`,
    output: '7',
    inputNote: `문제 4개(일수·벌금: 2·6, 3·7, 1·3, 2·5), 기한 5일. 벌금 합은 21입니다.`,
    ranges: [[23, 36]],
    legend: [['cur', '지금 채우는 dp[i][j]'], ['dep', '참고하는 칸'], ['vis', '채운 칸'], ['path', '이번 문제를 푸는 쪽이 더 나음']],
    gen() {
      const n = PR.length, dp = Array.from({ length: n + 1 }, () => Array(T + 1).fill(0));
      const st = { dp, i: 0, j: 0, deps: [], took: false, sum: 0 };
      const rec = recorder();
      const vars = calc => [['벌금 합 sum', st.sum], ['계산', calc || '-']];
      rec.push(24, '문제를 하나도 고르지 않았거나 0일이면 피한 벌금은 0입니다.', st, vars());
      for (let i = 1; i <= n; i++) {
        const [d, m] = PR[i - 1]; st.sum += m;
        for (let j = 1; j <= T; j++) {
          dp[i][j] = Math.max(dp[i][j - 1], dp[i - 1][j]);
          const skip = dp[i][j]; let take = null;
          st.deps = [[i, j - 1], [i - 1, j]];
          if (j >= d) { take = dp[i - 1][j - d] + m; st.deps.push([i - 1, j - d]); dp[i][j] = Math.max(dp[i][j], take); }
          st.i = i; st.j = j; st.took = take != null && take > skip;
          rec.push(take != null ? 32 : 30, `문제 ${i}(${d}일, 벌금 ${m}) · ${j}일: 안 풀면 max(dp[${i}][${j - 1}], dp[${i - 1}][${j}]) = ${skip}${take != null ? `, 풀면 dp[${i - 1}][${j - d}] + ${m} = ${take}` : `, ${d}일이 필요해 아직 못 풂`} → ${dp[i][j]}`, st, vars(`dp[${i}][${j}] = ${dp[i][j]}`));
        }
      }
      st.i = st.j = 0; st.deps = []; st.took = false;
      rec.push(36, `피할 수 있는 벌금은 최대 dp[${n}][${T}] = ${dp[n][T]}이므로 내야 할 벌금은 ${st.sum} − ${dp[n][T]} = ${st.sum - dp[n][T]}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, n = PR.length, C = 52, LX = 140, TY = 34;
      let o = `<text class="cn" x="${LX + (T + 1) * C / 2}" y="16" text-anchor="middle">j = 쓸 수 있는 일수</text>`;
      for (let j = 0; j <= T; j++) o += `<text class="cap" x="${LX + j * C + C / 2}" y="${TY - 6}" text-anchor="middle">${j}</text>`;
      const done = (i, j) => i < s.i || (i === s.i && j <= s.j) || (s.i === 0 && s.dp[n][T] > 0) || i === 0 || j === 0;
      for (let i = 0; i <= n; i++) {
        const y = TY + i * C;
        o += `<text class="cap" x="6" y="${y + C / 2}">${i === 0 ? '없음' : `문제 ${i}`}</text>${i ? `<text class="cn" x="6" y="${y + C / 2 + 16}">${PR[i - 1][0]}일 · 벌금 ${PR[i - 1][1]}</text>` : ''}`;
        for (let j = 0; j <= T; j++) {
          const x = LX + j * C, isDep = s.deps.some(([a, b]) => a === i && b === j);
          const cls = i === s.i && j === s.j ? (s.took ? 'path' : 'cur') : isDep ? 'dep' : done(i, j) ? 'vis' : 'blank';
          o += `<g class="ac ${cls}"><rect x="${x + 3}" y="${y + 3}" width="${C - 6}" height="${C - 6}" rx="7"/><text x="${x + C / 2}" y="${y + C / 2 + 5}" text-anchor="middle">${done(i, j) ? s.dp[i][j] : ''}</text></g>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${LX + (T + 1) * C + 6} ${TY + (n + 1) * C + 6}" role="img" aria-label="dp 표">${o}</svg>`;
    },
  };
}

// ───────── 34218 숭고한 마법학교 ─────────
{
  const MAP = [[1, 1, 0, 0, 0, 0], [1, 0, 0, 0, 1, 1], [1, 0, 0, 0, 0, 1], [0, 0, 1, 1, 0, 1], [0, 0, 1, 0, 0, 1]];
  const R = MAP.length, C = MAP[0].length, SP = [0, 0], GP = [4, 5], D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  SIMS['Main_34218_숭고한마법학교'] = {
    summary: `숲 격자에서 1은 지나갈 수 있는 칸, 0은 나무입니다. 입구에서 대회장으로 가야 하는데 길이 없을 수도 있어서, 맨해튼 거리만큼 마나를 쓰는 텔레포트를 딱 한 번 쓸 수 있습니다. 필요한 마나의 최솟값을 구합니다.`,
    idea: `걸어서 갈 수 있는 칸끼리 BFS로 묶어 덩어리(그룹) 번호를 붙입니다. 입구 덩어리 안에서는 자유롭게 걷고, 텔레포트 한 번으로 대회장 덩어리의 아무 칸에나 떨어지면 됩니다. 두 덩어리 사이 최소 맨해튼 거리는, 입구 덩어리의 모든 칸을 시작점으로 넣고 나무를 무시한 채 BFS를 퍼뜨려 대회장 덩어리에 처음 닿는 거리와 같습니다(같은 덩어리면 0).`,
    input: `${R} ${C}\n${MAP.map(r => r.join(' ')).join('\n')}\n${SP[0] + 1} ${SP[1] + 1}\n${GP[0] + 1} ${GP[1] + 1}`,
    output: '4',
    inputNote: `5×6 숲, 입구 (1, 1), 대회장 (5, 6). 걸어서는 닿지 않습니다.`,
    ranges: [[38, 76]],
    legend: [['dep', '입구 덩어리'], ['path', '대회장 덩어리'], ['vis', '퍼진 거리 (나무 무시)'], ['cur', '대회장 덩어리에 처음 닿은 곳']],
    gen() {
      const set = Array.from({ length: R }, () => Array(C).fill(0));
      const cnt = Array.from({ length: R }, () => Array(C).fill(0));
      const st = { set, cnt, layer: -1, hit: null, phase: 'group', result: null };
      const rec = recorder();
      const vars = () => [['덩어리 수', Math.max(0, ...set.flat())], ['퍼진 거리', st.layer < 0 ? '-' : st.layer], ['result', st.result ?? '-']];
      let num = 0;
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        if (!MAP[i][j] || set[i][j]) continue;
        const id = ++num, q = [[i, j]]; set[i][j] = id; let size = 1;
        while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= R || ny >= C || !MAP[nx][ny] || set[nx][ny]) continue; set[nx][ny] = id; q.push([nx, ny]); size++; } }
        rec.push(76, `(${i + 1}, ${j + 1})에서 걸어서 이어진 칸 ${size}개를 ${id}번 덩어리로 묶습니다.`, st, vars());
      }
      const sg = set[SP[0]][SP[1]], gg = set[GP[0]][GP[1]];
      st.phase = 'bfs'; st.layer = 0;
      rec.push(46, `입구는 ${sg}번, 대회장은 ${gg}번 덩어리입니다. ${sg}번 덩어리의 모든 칸을 거리 0으로 큐에 넣고, 나무도 무시하고 퍼뜨립니다.`, st, vars());
      let frontier = []; for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (set[i][j] === sg) frontier.push([i, j]);
      while (frontier.length && st.result == null) {
        const next = [];
        for (const [x, y] of frontier) {
          for (const [dx, dy] of D4) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= R || ny >= C || set[nx][ny] === sg || cnt[nx][ny] > 0) continue;
            if (set[nx][ny] === gg) { st.result = cnt[x][y] + 1; st.hit = [nx, ny]; break; }
            cnt[nx][ny] = cnt[x][y] + 1; next.push([nx, ny]);
          }
          if (st.result != null) break;
        }
        st.layer++;
        if (st.result != null) {
          rec.push(59, `거리 ${st.result}에서 대회장 덩어리의 (${st.hit[0] + 1}, ${st.hit[1] + 1})에 처음 닿았습니다. 텔레포트에 필요한 최소 마나는 ${st.result}입니다. 실제 실행 결과와 같습니다.`, st, vars());
        } else {
          rec.push(63, `거리 ${st.layer}인 칸 ${next.length}개까지 퍼졌습니다. 아직 대회장 덩어리에 닿지 않았습니다.`, st, vars());
        }
        frontier = next;
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 54, O = 6;
      const sg = s.set[SP[0]][SP[1]], gg = s.set[GP[0]][GP[1]];
      let o = '';
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const x = O + j * S, y = O + i * S, g = s.set[i][j], hit = s.hit && s.hit[0] === i && s.hit[1] === j;
        let cls = '', t = '';
        if (hit) { cls = 'cur'; t = s.result; }
        else if (s.phase === 'bfs' && g === sg) { cls = 'dep'; t = 0; }
        else if (s.phase === 'bfs' && g === gg) cls = 'path';
        else if (s.cnt[i][j]) { cls = 'vis'; t = s.cnt[i][j]; }
        else if (!MAP[i][j]) cls = 'wall';
        else if (g) cls = 'raw2';
        o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${x + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle">${t}</text>${g ? `<text class="cn" x="${x + 8}" y="${y + 15}">${g}</text>` : ''}</g>`;
        if (i === SP[0] && j === SP[1]) o += `<text class="cn" x="${x + S - 8}" y="${y + S - 7}" text-anchor="end">입구</text>`;
        if (i === GP[0] && j === GP[1]) o += `<text class="cn" x="${x + S - 8}" y="${y + S - 7}" text-anchor="end">대회장</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S} ${O * 2 + R * S}" style="max-width:${(O * 2 + C * S) * 1.25}px" role="img" aria-label="숲 격자">${o}</svg>`;
    },
  };
}

// ───────── 28333 화이트 칼라 ─────────
{
  const N = 7, ED = [[1, 2], [1, 3], [2, 4], [3, 4], [4, 7], [3, 5], [5, 6], [6, 7], [2, 3]];
  const POS = [null, [40, 150], [150, 70], [150, 230], [280, 150], [280, 270], [390, 270], [470, 150]];

  SIMS['Main_28333_화이트칼라'] = {
    summary: `일방통행 길로 이어진 도시 N개가 있고 모든 길의 길이는 같습니다. 1번 도시에서 N번 도시로 최단 경로로만 이동한다고 할 때, 거쳐 갈 가능성이 있는 모든 도시(양 끝 포함)를 오름차순으로 출력합니다.`,
    idea: `1번에서 BFS를 하면서, 어떤 도시에 최단 거리로 들어오는 길을 만날 때마다 그 길의 출발 도시를 prev 목록에 적어 둡니다(최단 경로 위의 간선만 남김). N번까지의 거리가 정해지면 BFS를 멈추고, 이번에는 N번에서 prev 간선을 거꾸로 따라 BFS하면 최단 경로에 올라 있는 도시만 모두 모입니다.`,
    input: `1\n${N} ${ED.length}\n${ED.map(e => e.join(' ')).join('\n')}`,
    output: '1 2 3 4 7',
    inputNote: `도시 7개, 일방통행 길 9개(테스트 케이스 1개). 5·6번을 지나는 길은 한 번 더 돌아가서 최단이 아닙니다.`,
    ranges: [[43, 75]],
    legend: [['curn', '지금 꺼낸 도시'], ['try', '최단 경로 간선 (prev에 기록)'], ['front', '큐에 있음'], ['done', '최단 경로 위의 도시'], ['tree', '거꾸로 따라간 간선']],
    gen() {
      const prev = Array.from({ length: N + 1 }, () => []), move = Array(N + 1).fill(Infinity);
      const st = { move, prevE: [], cur: -1, q: [], phase: 'bfs', onPath: [], backE: [] };
      const rec = recorder();
      const vars = () => [['큐', st.q.join(' ') || '비어 있음'], ['거리', move.slice(1).map((d, i) => `${i + 1}:${d === Infinity ? '∞' : d}`).join(' ')], ['결과', st.onPath.length ? [...st.onPath].sort((a, b) => a - b).join(' ') : '-']];
      move[1] = 0; st.q = [1]; let count = Infinity;
      rec.push(46, '1번 도시를 거리 0으로 큐에 넣고 BFS를 시작합니다.', st, vars());
      const qd = [[1, 0]];
      while (qd.length && qd[0][1] <= count) {
        const [u, c] = qd.shift(); st.q = qd.map(x => x[0]); st.cur = u;
        const added = [];
        for (const [a, b] of ED) {
          if (a !== u) continue;
          if (move[b] < c + 1) continue;
          prev[b].push(u); st.prevE.push([u, b]); added.push(b);
          if (b === N) count = c + 1;
          if (move[b] === Infinity) { qd.push([b, c + 1]); move[b] = c + 1; }
        }
        st.q = qd.map(x => x[0]);
        rec.push(55, `${u}번(거리 ${c})을 꺼냅니다. ${added.length ? `거리 ${J(c + 1, '으로/로')} 최단이 되는 ${J(added.map(b => `${u}→${b}`).join(', '), '을/를')} prev에 적습니다.` : '최단으로 들어가는 새 길이 없습니다.'}${count !== Infinity && added.includes(N) ? ` ${N}번까지 거리 ${J(count, '이/가')} 정해졌습니다.` : ''}`, st, vars());
      }
      st.cur = -1; st.phase = 'back'; st.q = [];
      rec.push(51, `큐 맨 앞의 거리가 ${J(count, '을/를')} 넘으므로 BFS를 멈춥니다. 이제 ${N}번에서 prev 간선을 거꾸로 따라갑니다.`, st, vars());
      const vis = Array(N + 1).fill(false); vis[N] = true; st.onPath = [N]; const pq = [N];
      while (pq.length) {
        const u = pq.shift(); st.cur = u; const got = [];
        for (const p of prev[u]) { st.backE.push([p, u]); if (vis[p]) continue; vis[p] = true; pq.push(p); st.onPath.push(p); got.push(p); }
        st.q = [...pq];
        rec.push(71, `${u}번으로 최단으로 들어오는 ${prev[u].length ? `도시 ${J(prev[u].join(', '), '을/를')} 따라갑니다.` : '도시가 없습니다.'}${got.length ? ` 새로 ${got.join(', ')}번을 표시합니다.` : ''}`, st, vars());
      }
      st.cur = -1;
      rec.push(75, `최단 경로에 오를 수 있는 도시는 ${[...st.onPath].sort((a, b) => a - b).join(' ')}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, pos = POS.slice(1);
      const isE = (arr, a, b) => arr.some(([x, y]) => x === a && y === b);
      return graphSvg(pos, ED.map(([a, b]) => ({ u: a - 1, v: b - 1, dir: true, cls: s.phase === 'back' ? (isE(s.backE, a, b) ? 'tree' : 'gone') : (isE(s.prevE, a, b) ? 'try' : '') })), i => {
        const v = i + 1;
        return { label: v, cls: [s.phase === 'back' ? (s.onPath.includes(v) ? 'done' : '') : (s.q.includes(v) ? 'front' : ''), v === s.cur ? 'curn' : ''].join(' '), badge: s.move[v] === Infinity ? null : s.move[v] };
      });
    },
  };
}

// ───────── 1726 로봇 ─────────
{
  const MAP = [[0, 0, 0, 0, 0], [0, 1, 1, 0, 0], [0, 0, 0, 0, 1], [1, 1, 0, 0, 0]];
  const R = MAP.length, C = MAP[0].length, START = [0, 0, 0], END = [3, 4, 2]; // 방향 0동 1서 2남 3북
  const DX = [0, 0, 1, -1], DY = [1, -1, 0, 0], DN = ['동', '서', '남', '북'];

  SIMS['Main_1726_로봇'] = {
    summary: `0(궤도)과 1(막힘)로 된 공장 격자에서 로봇은 "보는 방향으로 1~3칸 전진(Go k)"과 "왼쪽/오른쪽으로 90° 회전(Turn)" 명령만 할 수 있습니다. 출발 위치·방향에서 도착 위치·방향까지 필요한 최소 명령 수를 구합니다.`,
    idea: `상태를 (행, 열, 방향)으로 잡고 명령 하나를 간선 하나로 보는 BFS입니다. 한 상태에서 같은 방향으로 1, 2, 3칸 전진(중간에 막히면 그 너머는 못 감)과 좌우 회전 두 가지를 다음 상태로 넣고, 도착 상태를 처음 만들 때의 명령 수가 최소입니다.`,
    input: `${R} ${C}\n${MAP.map(r => r.join(' ')).join('\n')}\n${START[0] + 1} ${START[1] + 1} 1\n${END[0] + 1} ${END[1] + 1} 3`,
    output: '6',
    inputNote: `4×5 공장, (1, 1)에서 동쪽을 보고 출발해 (4, 5)에서 남쪽을 보고 끝나야 합니다.`,
    ranges: [[31, 71]],
    legend: [['cur', '이번 명령 수로 도달한 방향'], ['vis', '이전에 도달한 방향'], ['path', '최소 명령 경로'], ['wall', '궤도 없음']],
    gen() {
      const vis = Array.from({ length: R }, () => Array.from({ length: C }, () => Array(4).fill(-1)));
      const par = {}; const key = (x, y, d) => `${x},${y},${d}`;
      const st = { vis, layer: 0, path: [], cmds: [] };
      const rec = recorder();
      const vars = () => [['명령 수', st.layer], ['명령', st.cmds.join(' → ') || '-']];
      vis[START[0]][START[1]][START[2]] = 0;
      rec.push(37, `(${START[0] + 1}, ${START[1] + 1})에서 ${DN[START[2]]}쪽을 보고 시작합니다. 화살표는 그 칸에서 바라본 적이 있는 방향입니다.`, st, vars());
      let q = [[...START, 0]], found = null;
      while (q.length && !found) {
        const next = [];
        for (const [x, y, d, c] of q) {
          for (let i = 1; i < 4; i++) {
            const nx = x + DX[d] * i, ny = y + DY[d] * i;
            if (nx < 0 || ny < 0 || nx >= R || ny >= C || MAP[nx][ny] === 1) break;
            if (vis[nx][ny][d] >= 0) continue;
            vis[nx][ny][d] = c + 1; par[key(nx, ny, d)] = [key(x, y, d), `Go ${i}`];
            if (nx === END[0] && ny === END[1] && d === END[2]) { found = key(nx, ny, d); break; }
            next.push([nx, ny, d, c + 1]);
          }
          if (found) break;
          for (const [nd, nm] of [[d < 2 ? 2 : 0, d === 0 || d === 3 ? '오른쪽' : '왼쪽'], [d < 2 ? 3 : 1, d === 0 || d === 3 ? '왼쪽' : '오른쪽']]) {
            if (vis[x][y][nd] >= 0) continue;
            vis[x][y][nd] = c + 1; par[key(x, y, nd)] = [key(x, y, d), `Turn ${nm}`];
            if (x === END[0] && y === END[1] && nd === END[2]) { found = key(x, y, nd); break; }
            next.push([x, y, nd, c + 1]);
          }
          if (found) break;
        }
        st.layer++;
        if (!found) rec.push(49, `명령 ${st.layer}번으로 갈 수 있는 새 상태 ${next.length}개를 큐에 넣었습니다 (전진 1~3칸 또는 회전).`, st, vars());
        q = next;
      }
      const path = []; let k = found; const cmds = [];
      while (k) { path.unshift(k.split(',').map(Number)); const p = par[k]; if (!p) break; cmds.unshift(p[1]); k = p[0]; }
      st.path = path; st.cmds = cmds;
      rec.push(48, `명령 ${st.layer}번째에 (${END[0] + 1}, ${END[1] + 1})에서 ${DN[END[2]]}쪽을 보는 상태에 처음 도달했습니다. 최소 명령 수는 ${st.layer}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 64, O = 6;
      let o = '';
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const x = O + j * S, y = O + i * S, onPath = s.path.some(([a, b]) => a === i && b === j);
        o += `<g class="ac ${MAP[i][j] ? 'wall' : onPath ? 'pathsoft' : ''}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7"/></g>`;
        if (MAP[i][j]) continue;
        const cx = x + S / 2, cy = y + S / 2;
        for (let d = 0; d < 4; d++) {
          const v = s.vis[i][j][d]; if (v < 0) continue;
          const onP = s.path.some(([a, b, dd]) => a === i && b === j && dd === d);
          const cls = onP ? 'arrow path' : v === s.layer && !s.path.length ? 'arrow cur' : 'arrow vis';
          const ox = DY[d] * 17, oy = DX[d] * 17, px = -DX[d] * 7, py = DY[d] * 7;
          o += `<path class="${cls}" d="M${cx + ox + DY[d] * 9},${cy + oy + DX[d] * 9} L${cx + ox + px},${cy + oy + py} L${cx + ox - px},${cy + oy - py} Z"/>`;
        }
        if (i === START[0] && j === START[1]) o += `<text class="cn" x="${cx}" y="${cy + 4}" text-anchor="middle">출발</text>`;
        if (i === END[0] && j === END[1]) o += `<text class="cn" x="${cx}" y="${cy + 4}" text-anchor="middle">도착</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S} ${O * 2 + R * S}" style="max-width:${(O * 2 + C * S) * 1.25}px" role="img" aria-label="공장 격자와 로봇 방향">${o}</svg>`;
    },
  };
}

// ───────── 32689 트랙 정리하기 ─────────
{
  const A0 = [0, 2, 1, 0, 0, 3], N = A0.length;

  SIMS['Main_32689_트랙정리하기'] = {
    summary: `원형 트랙에 1~N번 구역이 있고 구역마다 쓰레기가 쌓여 있습니다. 1번 구역에서 시계 방향으로 출발해, 쓰레기가 있는 구역에 닿으면 하나를 치우고 방향을 반대로 바꿉니다. 모두 치울 때까지 움직인 거리를 구합니다.`,
    idea: `달구는 결국 "시계 방향으로 가장 가까운 쓰레기 구역(left)"과 "반시계 방향으로 가장 가까운 쓰레기 구역(right)" 사이를 1번 구역을 지나며 왕복합니다. 한 번에 하나씩 시뮬레이션하면 너무 느리므로, 두 구역 중 쓰레기가 적은 쪽이 바닥날 때까지(min번)의 왕복 거리를 식 하나로 한꺼번에 더하고, 바닥난 쪽 포인터를 다음 쓰레기 구역으로 옮깁니다.`,
    input: `${N}\n${A0.join(' ')}`,
    output: '13',
    inputNote: `구역 6개, 쓰레기는 2번 구역에 2개, 3번에 1개, 6번에 3개.`,
    ranges: [[21, 51]],
    legend: [['cur', '달구 위치'], ['dep', 'left · right 구역'], ['path', '방금 쓰레기를 치운 구역'], ['vis', '남은 쓰레기']],
    gen() {
      const st = { trash: [...A0], pos: 0, walked: 0, dist: 0, left: -1, right: -1, picked: -1, chunk: 0 };
      const rec = recorder();
      const vars = calc => [['실제로 걸은 거리', st.walked], ['풀이의 distance', st.dist], ['계산', calc || '-']];
      rec.push(29, '달구가 1번 구역에서 시계 방향으로 출발합니다.', st, vars());
      // 실제 움직임(한 칸씩)을 미리 계산해 두고, 풀이의 한 묶음(min번 왕복)마다 나눠 보여 준다
      const t = [...A0]; let pos = 0, dir = 1, walked = 0; const picks = [];
      let rest = t.reduce((a, b) => a + b, 0);
      while (rest) { pos = (pos + dir + N) % N; walked++; if (t[pos]) { t[pos]--; rest--; picks.push([pos, walked]); dir = -dir; } }
      let left = 0, right = N - 1, sum = A0.reduce((a, b) => a + b, 0), pi = 0;
      const tr = st.trash;
      for (;;) {
        while (left < N && tr[left] === 0) left++;
        while (right > 0 && tr[right] === 0) right--;
        if (left > right) break;
        st.left = left; st.right = right; st.picked = -1; st.chunk++;
        if (left === right) {
          const add = N * (tr[left] - 1) + left; st.dist += add;
          rec.push(39, `쓰레기가 ${left + 1}번 구역에만 남았습니다. 남은 ${tr[left]}개는 트랙을 한 바퀴씩 돌며 치우므로 ${N} × (${tr[left]} − 1) + ${left} = ${add}를 더합니다.`, st, vars(`+${add}`));
          break;
        }
        const min = Math.min(tr[left], tr[right]);
        rec.push(42, `left = ${left + 1}번 구역(${tr[left]}개), right = ${right + 1}번 구역(${tr[right]}개). 둘 중 적은 ${min}개가 바닥날 때까지 두 구역 사이를 1번 구역을 지나 왕복합니다.`, st, vars(`min = ${min}`));
        for (let k = 0; k < min * 2 && pi < picks.length; k++, pi++) {
          const [p, w] = picks[pi]; st.trash[p]--; st.pos = p; st.walked = w; st.picked = p;
          rec.push(43, `${p + 1}번 구역의 쓰레기를 하나 치우고 방향을 바꿉니다. 지금까지 실제로 ${w}만큼 걸었습니다.`, st, vars());
        }
        // 풀이 식으로 한꺼번에 더한 값 (tr는 위에서 이미 줄어든 상태)
        const add = min * (left + N - right) * 2 - N + right; st.dist += add; sum -= min * 2;
        let extra = 0; if (sum > 0) { extra = N - right; st.dist += extra; }
        st.picked = -1;
        rec.push(48, `풀이는 이 ${min * 2}번의 왕복을 식 하나로 더합니다: ${min} × (${left} + ${N} − ${right}) × 2 − ${N} + ${right} = ${add}${extra ? `, 아직 쓰레기가 남아 다음 목표 쪽으로 가는 ${extra}도 미리 더해 distance = ${st.dist}` : ''}.`, st, vars(`+${add}${extra ? ` +${extra}` : ''}`));
      }
      st.left = st.right = -1; st.picked = -1;
      rec.push(51, `쓰레기를 모두 치웠습니다. 총 이동 거리는 ${st.dist}이고, 한 칸씩 걸어 본 거리 ${J(st.walked, '과/와')} 같습니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, cx = 250, cy = 165, Rr = 120;
      let o = `<circle class="trackc" cx="${cx}" cy="${cy}" r="${Rr}"/>`;
      for (let i = 0; i < N; i++) {
        const a = -Math.PI / 2 + i * 2 * Math.PI / N, x = cx + Rr * Math.cos(a), y = cy + Rr * Math.sin(a);
        const cls = i === s.picked ? 'path' : i === s.left || i === s.right ? 'dep' : s.trash[i] ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${x - 26}" y="${y - 22}" width="52" height="44" rx="10"/><text x="${x}" y="${y + 6}" text-anchor="middle">${s.trash[i]}</text></g>`;
        const lx = cx + (Rr + 42) * Math.cos(a), ly = cy + (Rr + 42) * Math.sin(a);
        o += `<text class="cn" x="${lx}" y="${ly + 4}" text-anchor="middle">${i + 1}번</text>`;
        if (i === s.pos) o += `<circle class="walker" cx="${cx + (Rr - 44) * Math.cos(a)}" cy="${cy + (Rr - 44) * Math.sin(a)}" r="10"/>`;
      }
      o += `<text class="cn" x="${cx}" y="${cy - 4}" text-anchor="middle">시계 방향 →</text><text class="cap" x="${cx}" y="${cy + 18}" text-anchor="middle">${s.walked}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 500 330" style="max-width:520px" role="img" aria-label="원형 트랙">${o}</svg>`;
    },
  };
}

// ───────── 1079 마피아 ─────────
{
  const P0 = [500, 505, 498, 502, 499, 501], ME = 2, N = P0.length;
  const RR = [[1, 2, -3, 4, 1, 2], [-2, 1, 3, -6, 2, 1], [3, 2, 1, -4, 5, -1], [1, -6, 2, 2, -3, 4], [2, 3, -1, 1, 1, -5], [-4, 2, 6, -2, 3, 1]];

  SIMS['Main_1079_마피아'] = {
    summary: `N명이 마피아 게임을 합니다. 남은 사람이 짝수면 밤이라 마피아(은진)가 한 명을 죽이고, 이때 다른 사람들의 유죄 지수가 R[죽은 사람][j]만큼 바뀝니다. 홀수면 낮이라 유죄 지수가 가장 높은 사람(같으면 번호가 작은 사람)이 죽습니다. 마지막 마피아인 은진이 최선을 다할 때 밤이 최대 몇 번 지나는지 구합니다.`,
    idea: `N ≤ 16이라 밤마다 누구를 죽일지 모든 경우를 백트래킹으로 시도합니다. 밤에 i를 죽이면 유죄 지수에 R[i]를 더하고, 낮에 가장 유죄 지수가 높은 사람이 죽습니다. 그 사람이 은진이면 그 경로는 끝나고, 아니면 다음 밤으로 재귀합니다. 돌아올 때는 죽음 표시와 유죄 지수를 원래대로 되돌립니다. 두 명만 남으면 은진의 승리라 더 볼 필요가 없습니다.`,
    input: `${N}\n${P0.join(' ')}\n${RR.map(r => r.join(' ')).join('\n')}\n${ME}`,
    output: '3',
    inputNote: `6명, 은진은 2번 참가자. 짝수 명이라 밤부터 시작합니다.`,
    ranges: [[29, 85]],
    legend: [['cur', '은진 (마피아)'], ['dep', '밤에 마피아가 죽인 사람'], ['trybad2', '낮 투표로 죽은 사람'], ['gone', '이미 죽은 사람']],
    gen() {
      const point = [...P0], died = Array(N).fill(false);
      const st = { point, died, nightKill: -1, dayKill: -1, path: [], max: 0, end: '' };
      const rec = recorder();
      const vars = () => [['지금 경로', st.path.join(' → ') || '-'], ['최대 밤 수', st.max]];
      const day = () => { let mx = -Infinity, idx = -1; for (let i = 0; i < N; i++) { if (died[i]) continue; if (mx < point[i]) { mx = point[i]; idx = i; } } return idx; };
      rec.push(37, `참가자 ${N}명(짝수)이라 밤부터 시작합니다. 은진은 ${ME}번입니다.`, st, vars());
      const night = (remain, count) => {
        if (remain === 2) {
          st.max = count; st.end = 'win';
          rec.push(49, `두 명만 남았습니다. 다시 밤이 되면 은진이 마지막 시민을 죽이고 이기므로 밤은 모두 ${count}번입니다. 이보다 오래 갈 수는 없습니다.`, st, vars());
          return;
        }
        for (let i = 0; i < N; i++) {
          if (died[i] || i === ME) continue;
          died[i] = true; for (let j = 0; j < N; j++) point[j] += RR[i][j];
          st.nightKill = i; st.dayKill = -1; st.path.push(`밤${count}:${i}번`);
          rec.push(56, `${count}번째 밤: ${i}번을 죽입니다. 남은 사람들의 유죄 지수에 R의 ${i}번 줄 값을 더합니다.`, st, vars());
          const d = day(); st.dayKill = d;
          if (d === ME) {
            st.path.push(`낮:${d}번(은진)`); const before = st.max; st.max = Math.max(st.max, count);
            rec.push(60, `낮 투표에서 유죄 지수가 가장 높은 은진(${point[d]})이 죽습니다. 이 경로는 밤 ${count}번에서 끝납니다.${st.max > before ? ' 최대 기록 갱신.' : ''}`, st, vars());
            st.path.pop();
          } else {
            died[d] = true; st.path.push(`낮:${d}번`);
            rec.push(62, `낮 투표에서 유죄 지수가 가장 높은 ${d}번(${point[d]})이 죽습니다. 다음 밤으로 넘어갑니다.`, st, vars());
            night(remain - 2, count + 1);
            died[d] = false; st.path.pop();
          }
          died[i] = false; for (let j = 0; j < N; j++) point[j] -= RR[i][j];
          st.path.pop(); st.nightKill = -1; st.dayKill = -1;
        }
      };
      night(N, 1);
      st.path = [];
      rec.push(29, `모든 경우를 시도했습니다. 은진이 최선을 다하면 밤이 ${st.max}번 지납니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 74;
      let o = '';
      for (let i = 0; i < N; i++) {
        const x = 6 + i * (W + 8), y = 20;
        const cls = i === ME ? (s.dayKill === ME ? 'trybad2' : 'cur') : i === s.nightKill ? 'dep' : i === s.dayKill ? 'trybad2' : s.died[i] ? 'gone' : '';
        o += `<g class="ac ${cls}"><rect x="${x}" y="${y}" width="${W}" height="78" rx="10"/><text x="${x + W / 2}" y="${y + 30}" text-anchor="middle">${i}번</text><text x="${x + W / 2}" y="${y + 56}" text-anchor="middle" style="font-size:14px">${s.point[i]}</text></g>`;
        o += `<text class="cn" x="${x + W / 2}" y="${y + 96}" text-anchor="middle">${i === ME ? '은진(마피아)' : i === s.nightKill ? '밤에 죽음' : i === s.dayKill ? '투표로 죽음' : s.died[i] ? '사망' : '시민'}</text>`;
      }
      o += `<text class="cn" x="6" y="12">유죄 지수</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${6 + N * (W + 8)} 124" role="img" aria-label="참가자와 유죄 지수">${o}</svg>`;
    },
  };
}

// ───────── 1062 가르침 ─────────
{
  const K = 6, WORDS = ['antarctica', 'antartica', 'antabtica', 'antaretica'], AB = 'abcdefghijklmnopqrstuvwxyz';
  const mask = w => [...w].reduce((m, ch) => m | (1 << (ch.charCodeAt(0) - 97)), 0);

  SIMS['Main_1062_가르침'] = {
    summary: `남극 언어의 단어는 모두 "anta"로 시작해 "tica"로 끝납니다. 글자 K개만 가르칠 수 있을 때, 가르친 글자로만 이루어진 단어를 최대 몇 개 읽을 수 있는지 구합니다.`,
    idea: `a, n, t, i, c 다섯 글자는 모든 단어에 있으니 반드시 가르쳐야 합니다(K < 5면 0). 남은 K − 5개를 나머지 21글자 중에서 고르는 모든 조합을 DFS로 시도합니다. 글자 집합과 단어를 26비트 비트마스크로 바꿔 두면 "단어의 글자가 모두 가르친 글자인가"를 (가르친 | 단어) == 가르친 한 번으로 확인할 수 있습니다.`,
    input: `${WORDS.length} ${K}\n${WORDS.join('\n')}`,
    output: '2',
    inputNote: `단어 4개, K = 6. 기본 다섯 글자 외에 한 글자만 더 가르칠 수 있습니다.`,
    ranges: [[25, 47]],
    legend: [['dep', '기본 다섯 글자 (a·c·i·n·t)'], ['cur', '이번에 고른 글자'], ['path', '읽을 수 있는 단어'], ['gone', '못 읽는 단어']],
    gen() {
      const base = mask('acint'), wm = WORDS.map(mask);
      const st = { bit: base, pick: -1, readable: [], max: 0, bestPick: -1 };
      const rec = recorder();
      const vars = () => [['가르친 글자', [...AB].filter((_, k) => st.bit >> k & 1).join('')], ['읽는 단어 수', st.readable.length], ['max', st.max]];
      rec.push(25, `a, c, i, n, t 다섯 글자를 먼저 가르칩니다(비트 ${base.toString(2).padStart(26, '0').replace(/^0+/, '')}). 남은 ${K - 5}글자를 고릅니다.`, st, vars());
      for (let i = 0; i < 26; i++) {
        const nb = base | (1 << i);
        if (nb === base) continue;
        st.bit = nb; st.pick = i;
        st.readable = wm.map((m, w) => ((nb | m) === nb ? w : -1)).filter(w => w >= 0);
        const better = st.readable.length > st.max; if (better) { st.max = st.readable.length; st.bestPick = i; }
        rec.push(39, `'${AB[i]}'${'lmnr'.includes(AB[i]) ? '을' : '를'} 더 가르치면 읽을 수 있는 단어는 ${st.readable.length ? st.readable.map(w => WORDS[w]).join(', ') : '없음'} (${st.readable.length}개).${better ? ' 지금까지 최대.' : ''}`, st, vars());
      }
      st.bit = base | (1 << st.bestPick); st.pick = st.bestPick;
      st.readable = wm.map((m, w) => ((st.bit | m) === st.bit ? w : -1)).filter(w => w >= 0);
      rec.push(27, `'${AB[st.bestPick]}'${'lmnr'.includes(AB[st.bestPick]) ? '을' : '를'} 가르칠 때 ${st.max}개로 가장 많이 읽습니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 34, base = mask('acint');
      let o = '';
      for (let k = 0; k < 26; k++) {
        const x = 6 + (k % 13) * (W + 4), y = 8 + Math.floor(k / 13) * (W + 6);
        const cls = base >> k & 1 ? 'dep' : k === s.pick ? 'cur' : '';
        o += `<g class="ac ${cls}"><rect x="${x}" y="${y}" width="${W}" height="${W}" rx="7"/><text x="${x + W / 2}" y="${y + W / 2 + 5}" text-anchor="middle" style="font-size:14px">${AB[k]}</text></g>`;
      }
      WORDS.forEach((w, k) => {
        const y = 100 + k * 40, ok = s.readable.includes(k);
        o += `<g class="ac ${s.pick < 0 ? '' : ok ? 'path' : 'gone'}"><rect x="6" y="${y}" width="230" height="32" rx="8"/></g>`;
        [...w].forEach((ch, j) => {
          const known = s.bit >> (ch.charCodeAt(0) - 97) & 1;
          o += `<text x="${20 + j * 16}" y="${y + 22}" class="${known ? '' : 'missing'}" style="font-size:14px">${ch}</text>`;
        });
      });
      return `<svg class="anim-svg" viewBox="0 0 ${6 + 13 * (W + 4)} 262" role="img" aria-label="알파벳과 단어">${o}</svg>`;
    },
  };
}

// ───────── 1052 물병 ─────────
{
  const N = 11, K = 2;

  SIMS['Main_1052_물병'] = {
    summary: `1리터씩 든 물병 N개가 있고, 같은 양이 든 두 병을 하나로 합칠 수 있습니다. 비어 있지 않은 병을 K개 이하로 만들기 위해 1리터 병을 최소 몇 개 사야 하는지 구합니다.`,
    idea: `합치기만 하면 병마다 물의 양은 2의 거듭제곱이 됩니다. 그래서 2의 거듭제곱 K개 이하로 N 이상을 만들면서 넘치는 양(= 사야 할 병 수)을 최소로 하면 됩니다. 병을 하나씩 두 배로 키워 합이 N을 넘는 순간의 넘친 양을 기록하고, 마지막 두 배는 취소해 합이 N보다 작게 만든 뒤 다음 병으로 나머지를 채웁니다.`,
    input: `${N} ${K}`,
    output: '1',
    inputNote: `물병 11개, 최대 2병. 11 = 8 + 2 + 1이라 3병이 되므로, 1병을 사서 12 = 8 + 4로 만듭니다.`,
    ranges: [[18, 37]],
    legend: [['cur', '지금 키우는 병'], ['vis', '정해 둔 병'], ['path', 'N을 넘긴 순간'], ['dep', '되돌린 병']],
    gen() {
      const arr = Array(K).fill(0);
      const st = { arr, sum: 0, i: -1, over: false, back: false, result: null, cands: [] };
      const rec = recorder();
      const vars = () => [['병', arr.join(' + ') + ` = ${st.sum}`], ['넘친 양 후보', st.cands.join(', ') || '-'], ['result', st.result ?? '-']];
      rec.push(19, `병 ${K}개로 ${N}리터 이상을 만들어 봅니다. 병은 2의 거듭제곱 양만 될 수 있습니다.`, st, vars());
      for (let i = 0; i < K; i++) {
        st.i = i; st.back = false;
        while (st.sum < N) {
          const first = arr[i] === 0;
          if (first) { arr[i] = 1; st.sum += 1; } else { st.sum += arr[i]; arr[i] <<= 1; }
          st.over = st.sum >= N;
          rec.push(first ? 25 : 29, `${i + 1}번 병을 ${arr[i]}리터로 키웁니다. 합 ${st.sum}${st.over ? ` ≥ ${N}` : ` < ${N}`}.`, st, vars());
        }
        st.cands.push(st.sum - N); st.result = Math.min(st.result ?? Infinity, st.sum - N);
        rec.push(32, `${N}리터를 넘어 ${st.sum - N}리터가 넘칩니다 → 병 ${st.sum - N}개를 사면 됩니다. 후보 최솟값 ${st.result}.`, st, vars());
        arr[i] >>= 1; st.sum -= arr[i]; st.over = false; st.back = true;
        rec.push(34, `마지막 두 배를 취소해 ${i + 1}번 병을 ${arr[i]}리터로 되돌립니다(합 ${st.sum}). 남은 양은 다음 병으로 채워 봅니다.`, st, vars());
      }
      st.i = -1; st.back = false;
      rec.push(36, `가장 적게 넘친 경우는 ${st.result}리터, 즉 물병 ${st.result}개를 사면 됩니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 12, BASE = 230, BW = 80;
      let o = `<line class="midl ok" x1="20" y1="${BASE - N * U}" x2="${80 + K * 120}" y2="${BASE - N * U}"/><text class="mk strong" x="${84 + K * 120}" y="${BASE - N * U + 4}">N = ${N}</text>`;
      let stack = 0;
      s.arr.forEach((v, i) => {
        const x = 60 + i * 120, cls = i === s.i ? (s.over ? 'path' : s.back ? 'dep' : 'cur') : v ? 'vis' : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x}" y="${BASE - Math.max(v, 0.3) * U}" width="${BW}" height="${Math.max(v, 0.3) * U}" rx="6"/></g><text class="cap" x="${x + BW / 2}" y="${BASE - v * U - 8}" text-anchor="middle">${v}L</text><text class="cn" x="${x + BW / 2}" y="${BASE + 18}" text-anchor="middle">${i + 1}번 병</text>`;
        stack += v;
      });
      o += `<text class="cap" x="${80 + K * 120}" y="${BASE - 10}">합 ${s.sum}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${180 + K * 120} ${BASE + 28}" style="max-width:520px" role="img" aria-label="물병">${o}</svg>`;
    },
  };
}

// ───────── 23257 비트코인은 신이고 나는 무적이다 ─────────
{
  const M = 3, RAW = [-1, 2, -4], V = RAW.map(Math.abs), MAXV = 8;

  SIMS['Main_23257_비트코인은신이고나는무적이다'] = {
    summary: `정수 N개 중에서 중복을 허용해 정확히 M개를 골라, 그 절댓값들을 모두 XOR한 값의 최댓값을 구합니다.`,
    idea: `값이 1023 이하라 XOR 결과도 1024가지뿐입니다. dp[x] = "x를 만들 수 있는가"를 고른 개수마다 갱신합니다. 같은 수를 두 번 XOR하면 사라지므로 k개로 만들 수 있는 값은 k+2개로도 만들 수 있습니다. 그래서 배열을 지우지 않고 짝·홀 두 개(dp[0], dp[1])만 번갈아 쓰며, 마지막에 dp[M % 2]에서 가장 큰 값을 찾습니다.`,
    input: `${RAW.length} ${M}\n${RAW.join(' ')}`,
    output: '7',
    inputNote: `수 3개(−1, 2, −4 → 절댓값 1, 2, 4)에서 3개를 고릅니다. 1 ⊕ 2 ⊕ 4 = 7.`,
    ranges: [[23, 44]],
    legend: [['cur', '지금 읽는 줄'], ['dep', '지금 이어 붙이는 값 j'], ['path', '새로 만들 수 있게 된 값'], ['vis', '만들 수 있는 값']],
    gen() {
      const dp = [Array(MAXV).fill(false), Array(MAXV).fill(false)];
      const st = { dp, read: -1, j: -1, fresh: [], ans: -1 };
      const rec = recorder();
      const set = r => dp[r].map((b, x) => b ? x : -1).filter(x => x >= 0).join(', ') || '없음';
      const vars = () => [['dp[0] (짝수 개)', set(0)], ['dp[1] (홀수 개)', set(1)]];
      V.forEach(v => { dp[1][v] = true; }); st.fresh = [...V];
      rec.push(27, `절댓값 ${J(V.join(', '), '을/를')} 구하고, 하나만 고른 결과로 dp[1]에 표시합니다.`, st, vars());
      st.fresh = [];
      for (let i = 0; i < M; i++) {
        const r = i % 2, w = (i + 1) % 2; st.read = r;
        const src = dp[r].map((b, x) => (b && x >= 1 ? x : -1)).filter(x => x >= 0);
        if (!src.length) { st.j = -1; rec.push(31, `i = ${i}: dp[${r}]에 아직 아무 값도 없어 넘어갑니다.`, st, vars()); continue; }
        for (const j of src) {
          st.j = j; st.fresh = [];
          for (const v of V) { const x = j ^ v; if (!dp[w][x]) st.fresh.push(x); dp[w][x] = true; }
          rec.push(33, `i = ${i}: dp[${r}]의 ${j}(${j.toString(2).padStart(3, '0')})에 ${V.join(', ')}를 하나씩 XOR → ${J(V.map(v => j ^ v).join(', '), '을/를')} dp[${w}]에 표시합니다.`, st, vars());
        }
      }
      st.read = M % 2; st.j = -1; st.fresh = [];
      for (let x = MAXV - 1; x > 0; x--) if (dp[M % 2][x]) { st.ans = x; break; }
      rec.push(40, `${M}개를 고른 결과는 dp[${M % 2}]에 있습니다. 가장 큰 값 ${J(`${st.ans}(${st.ans.toString(2)})`, '이/가')} 답입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 52, X0 = 110;
      let o = '';
      for (let x = 0; x < MAXV; x++) o += `<text class="cap" x="${X0 + x * C + C / 2}" y="18" text-anchor="middle">${x}</text><text class="cn" x="${X0 + x * C + C / 2}" y="32" text-anchor="middle">${x.toString(2).padStart(3, '0')}</text>`;
      [0, 1].forEach(r => {
        const y = 42 + r * 62;
        o += `<text class="cap${s.read === r ? '' : ''}" x="6" y="${y + 24}">dp[${r}]</text><text class="cn" x="6" y="${y + 40}">${r ? '홀수 개' : '짝수 개'}${s.read === r ? ' · 읽는 중' : ''}</text>`;
        for (let x = 0; x < MAXV; x++) {
          const on = s.dp[r][x], isAns = s.ans === x && r === M % 2;
          const cls = isAns ? 'path' : s.read === r && x === s.j ? 'dep' : r !== s.read && s.fresh.includes(x) ? 'path' : on ? 'vis' : 'blank';
          o += `<g class="ac ${cls}"><rect x="${X0 + x * C + 3}" y="${y}" width="${C - 6}" height="46" rx="7"/><text x="${X0 + x * C + C / 2}" y="${y + 29}" text-anchor="middle">${on ? '○' : ''}</text></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + MAXV * C + 6} 160" role="img" aria-label="만들 수 있는 XOR 값">${o}</svg>`;
    },
  };
}

// ───────── 2146 다리 만들기 ─────────
{
  const MAP = [[1, 1, 0, 0, 0, 0], [1, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1], [0, 1, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
  const N = MAP.length, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  SIMS['Main_2146_다리만들기'] = {
    summary: `N×N 지도에서 1은 육지, 0은 바다이고 상하좌우로 붙은 육지가 한 섬입니다. 서로 다른 두 섬을 잇는 다리(바다 칸으로만 이루어진 경로) 하나를 놓을 때 가장 짧은 다리의 길이를 구합니다.`,
    idea: `먼저 BFS로 섬마다 번호를 붙입니다. 그다음 모든 섬의 육지를 한꺼번에 큐에 넣고 바다로 동시에 넓혀 갑니다. 바다 칸에는 처음 닿은 섬의 번호와 그 섬에서의 거리를 적습니다. 넓혀 가다 다른 섬이 이미 차지한 칸을 만나면 두 거리의 합이 그 두 섬 사이 다리 길이입니다. 같은 거리 단계를 다 본 뒤 멈추면 그것이 최소입니다.`,
    input: `${N}\n${MAP.map(r => r.join(' ')).join('\n')}`,
    output: '2',
    inputNote: `6×6 지도, 섬 3개. 왼쪽 위 섬과 왼쪽 아래 섬 사이가 가장 가깝습니다.`,
    ranges: [[30, 65]],
    legend: [['dep', '섬 (모서리 숫자 = 섬 번호)'], ['vis', '섬에서 넓혀 간 바다 (숫자 = 거리)'], ['path', '두 섬의 영역이 만난 곳'], ['blank', '아직 닿지 않은 바다']],
    gen() {
      const set = Array.from({ length: N }, () => Array(N).fill(0)), move = Array.from({ length: N }, () => Array(N).fill(0));
      const st = { set, move, phase: 'label', meet: [], result: null, step: 0 };
      const rec = recorder();
      const vars = () => [['넓힌 거리', st.step], ['최소 다리', st.result ?? '-']];
      let num = 0;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        if (MAP[i][j] !== 1 || set[i][j]) continue;
        const id = ++num, q = [[i, j]]; set[i][j] = id; let size = 1;
        while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N || !MAP[nx][ny] || set[nx][ny]) continue; set[nx][ny] = id; q.push([nx, ny]); size++; } }
        rec.push(65, `(${i + 1}, ${j + 1})에서 이어진 육지 ${size}칸을 ${id}번 섬으로 표시합니다.`, st, vars());
      }
      st.phase = 'bfs';
      const q = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (MAP[i][j]) q.push([i, j]);
      rec.push(32, `모든 섬의 육지 ${q.length}칸을 거리 0으로 큐에 넣고, 바다 쪽으로 동시에 넓혀 갑니다.`, st, vars());
      let result = Infinity, step = 0;
      const flush = () => { st.step = step + 1; rec.push(53, `각 섬의 영역이 바다로 한 칸 더 커져, 거리 ${step + 1}인 바다 칸까지 차지했습니다.`, st, vars()); };
      while (q.length) {
        const [x, y] = q.shift();
        if (step !== move[x][y] && result !== Infinity) break;
        if (move[x][y] !== step) { flush(); step = move[x][y]; }
        for (const [dx, dy] of D4) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= N || ny >= N || MAP[nx][ny] === 1 || set[x][y] === set[nx][ny]) continue;
          if (set[nx][ny] !== 0) {
            const len = move[x][y] + move[nx][ny];
            if (len < result) { result = len; st.result = len; st.meet = [[x, y], [nx, ny]]; st.step = step;
              rec.push(48, `${set[x][y]}번 섬의 영역(거리 ${move[x][y]})이 ${set[nx][ny]}번 섬의 영역(거리 ${move[nx][ny]})과 만났습니다. 다리 길이 ${move[x][y]} + ${move[nx][ny]} = ${len}.`, st, vars()); }
            continue;
          }
          q.push([nx, ny]); set[nx][ny] = set[x][y]; move[nx][ny] = move[x][y] + 1;
        }
      }
      rec.push(56, `같은 거리 단계까지 확인하고 멈춥니다. 가장 짧은 다리의 길이는 ${result}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 54, O = 6;
      let o = '';
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = O + j * S, y = O + i * S, land = MAP[i][j] === 1, meet = s.meet.some(([a, b]) => a === i && b === j);
        const cls = meet ? 'path' : land ? (s.set[i][j] ? 'dep' : 'raw2') : s.set[i][j] ? 'vis' : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${x + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle">${!land && s.set[i][j] ? s.move[i][j] : land ? '' : ''}</text>${s.set[i][j] ? `<text class="cn" x="${x + 8}" y="${y + 15}">${s.set[i][j]}</text>` : ''}</g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + N * S} ${O * 2 + N * S}" style="max-width:${(O * 2 + N * S) * 1.25}px" role="img" aria-label="섬 지도">${o}</svg>`;
    },
  };
}

// ───────── 1670 정상 회담 2 ─────────
{
  const N = 10;

  SIMS['Main_1670_정상회담2'] = {
    summary: `원탁에 N명(짝수)이 앉아 있고, 모두 동시에 정확히 한 사람과 악수합니다. 팔이 서로 교차하지 않게 악수하는 경우의 수를 구합니다.`,
    idea: `1번 사람이 누구와 악수하는지 정하면 그 악수가 원탁을 두 쪽으로 나누고, 팔이 교차하면 안 되므로 양쪽은 각자 안에서만 악수해야 합니다. 그래서 dp[i] = Σ dp[j] × dp[i − 2 − j] (한쪽에 j명, 다른 쪽에 i − 2 − j명)이고, 이는 카탈란 수입니다. 사람 수가 짝수여야 하므로 j도 짝수만 봅니다.`,
    input: `${N}`,
    output: '42',
    inputNote: `10명이 원탁에 앉은 경우입니다.`,
    ranges: [[15, 25]],
    legend: [['cur', '1번 사람과 악수 상대'], ['dep', '한쪽 j명'], ['path', '다른 쪽 i − 2 − j명'], ['vis', '구한 dp 값']],
    gen() {
      const dp = Array(N + 1).fill(0); dp[0] = 1; dp[2] = 1;
      const st = { dp, i: 2, j: -1, done: [0, 2] };
      const rec = recorder();
      const vars = calc => [['dp', dp.map((v, k) => k % 2 ? null : `${k}:${v}`).filter(Boolean).join(' ')], ['계산', calc || '-']];
      rec.push(18, `0명이면 1가지(아무도 안 함), 2명이면 둘이 악수하는 1가지입니다.`, st, vars());
      for (let i = 4; i <= N; i += 2) {
        for (let j = i - 2; j >= 0; j -= 2) {
          dp[i] += dp[j] * dp[i - 2 - j]; st.i = i; st.j = j;
          rec.push(21, `${i}명: 1번이 악수해 한쪽에 ${j}명, 다른 쪽에 ${i - 2 - j}명이 남으면 dp[${j}] × dp[${i - 2 - j}] = ${dp[j]} × ${dp[i - 2 - j]} = ${dp[j] * dp[i - 2 - j]}가지. 누적 ${dp[i]}.`, st, vars(`dp[${i}] += ${dp[j] * dp[i - 2 - j]}`));
        }
        st.done.push(i);
      }
      st.j = -1;
      rec.push(24, `dp[${N}] = ${dp[N]}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, n = s.i, cx = 160, cy = 160, R = 120;
      let o = `<circle class="trackc" cx="${cx}" cy="${cy}" r="${R}" style="stroke-width:3"/>`;
      const pos = k => { const a = -Math.PI / 2 + k * 2 * Math.PI / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
      const partner = s.j >= 0 ? s.j + 1 : -1;
      if (partner > 0) { const [x1, y1] = pos(0), [x2, y2] = pos(partner); o += `<line class="chord" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }
      for (let k = 0; k < n; k++) {
        const [x, y] = pos(k), cls = k === 0 || k === partner ? 'cur' : partner > 0 && k < partner ? 'dep' : partner > 0 ? 'path' : '';
        o += `<g class="ac ${cls}"><rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="16"/><text x="${x}" y="${y + 5}" text-anchor="middle" style="font-size:13px">${k + 1}</text></g>`;
      }
      o += `<text class="cap" x="${cx}" y="${cy + 5}" text-anchor="middle">${n}명</text>`;
      const X0 = 330;
      for (let k = 0; k <= N; k += 2) {
        const y = 20 + (k / 2) * 46, on = s.done.includes(k) || k === s.i;
        const cls = k === s.i && s.j >= 0 ? 'cur' : s.j >= 0 && (k === s.j || k === s.i - 2 - s.j) ? 'dep' : on ? 'vis' : 'blank';
        o += `<text class="cn" x="${X0}" y="${y + 24}">dp[${k}]</text><g class="ac ${cls}"><rect x="${X0 + 44}" y="${y}" width="84" height="36" rx="7"/><text x="${X0 + 86}" y="${y + 24}" text-anchor="middle">${on ? s.dp[k] : ''}</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 480 300" role="img" aria-label="원탁과 dp">${o}</svg>`;
    },
  };
}

// ───────── 12763 지각하면 안 돼 ─────────
{
  const N = 5, T = 100, M = 5000;
  const ED = [[1, 2, 30, 1000], [1, 3, 20, 3000], [2, 4, 40, 500], [3, 4, 20, 1000], [4, 5, 30, 1000], [2, 5, 90, 300]];
  const POS = [[40, 150], [185, 62], [185, 238], [320, 150], [460, 150]];

  SIMS['Main_12763_지각하면안돼'] = {
    summary: `건물 사이 길마다 걸리는 시간과 택시비가 있습니다. 1호관에서 N호관까지 T분 이내, 가진 돈 M 이하로 갈 때 택시비의 최솟값을 구합니다(불가능하면 -1).`,
    idea: `먼저 도착 건물에서 거꾸로 다익스트라를 돌려 "각 건물에서 도착까지 걸리는 최소 시간"을 구해 둡니다. 그다음 택시비가 적은 순서의 우선순위 큐로 1호관부터 탐색하는데, (지금 시간 + 남은 최소 시간)이 T를 넘거나 돈이 M을 넘는 이동은 버립니다. 비용 순으로 꺼내므로, 같은 건물에 이미 더 빠르게 왔던 적이 있으면 그 상태도 버립니다. 도착 건물을 처음 꺼낼 때의 비용이 답입니다.`,
    input: `${N}\n${T} ${M}\n${ED.length}\n${ED.map(e => e.join(' ')).join('\n')}`,
    output: '2500',
    inputNote: `건물 5개, 100분 안에, 5000원 이하. 가장 싼 1→2→5(1300원)는 120분이라 늦습니다.`,
    ranges: [[33, 78]],
    legend: [['done', '확정된 건물'], ['curn', '지금 꺼낸 상태'], ['try', '지금 보는 길'], ['tree', '최소 비용 경로']],
    gen() {
      const adj = Array.from({ length: N }, () => []);
      ED.forEach(([a, b, t, c], k) => { adj[a - 1].push([b - 1, t, c, k]); adj[b - 1].push([a - 1, t, c, k]); });
      const toGoal = Array(N).fill(Infinity), best = Array(N).fill(Infinity);
      const st = { toGoal, best, phase: 1, cur: -1, done: [], edge: -1, path: [], cost: null, pq: '' };
      const rec = recorder();
      const vars = () => [['단계', st.phase === 1 ? '① 도착까지 최소 시간' : '② 비용 순 탐색'], ['큐', st.pq || '-'], ['답', st.cost ?? '-']];
      // ① 도착 건물에서 시간 기준 다익스트라
      let pq = [[N - 1, 0]]; const vis = Array(N).fill(false);
      while (pq.length) {
        pq.sort((a, b) => a[1] - b[1]); const [u, t] = pq.shift();
        if (vis[u]) continue; vis[u] = true; toGoal[u] = t; st.cur = u; st.done.push(u);
        for (const [v, tt] of adj[u]) if (!vis[v] && toGoal[v] > t + tt) pq.push([v, t + tt]);
        st.pq = pq.filter(p => !vis[p[0]]).sort((a, b) => a[1] - b[1]).map(([v, t]) => `${v + 1}:${t}분`).join(' ');
        rec.push(48, `① ${u + 1}호관에서 도착(${N}호관)까지 최소 ${t}분으로 확정합니다.`, st, vars());
      }
      st.phase = 2; st.done = []; st.cur = -1;
      rec.push(58, `1호관에서 도착까지 최소 ${toGoal[0]}분 ≤ ${T}분이라 갈 수는 있습니다. 이제 택시비가 적은 순서로 탐색합니다.`, st, vars());
      pq = [[0, 0, 0, [0], []]];
      while (pq.length) {
        pq.sort((a, b) => a[2] - b[2]); const [u, t, c, path, ep] = pq.shift();
        st.cur = u; st.edge = ep.at(-1) ?? -1;
        if (u === N - 1) { st.cost = c; st.path = ep; st.pq = ''; rec.push(66, `도착 건물을 비용 ${c}원으로 처음 꺼냈습니다 (${path.map(p => p + 1).join(' → ')}, ${t}분). 이것이 최소 비용입니다. 실제 실행 결과와 같습니다.`, st, vars()); break; }
        if (t >= best[u]) { rec.push(69, `${u + 1}호관 (${t}분, ${c}원): 이미 더 싼 비용으로 ${best[u]}분에 와 본 곳이라 버립니다.`, st, vars()); continue; }
        best[u] = t; if (!st.done.includes(u)) st.done.push(u);
        const pushed = [], cut = [];
        for (const [v, tt, cc, k] of adj[u]) {
          const nt = t + tt;
          if (nt >= best[v]) continue;
          if (nt + toGoal[v] > T) { cut.push(`${v + 1}(시간 ${nt}+${toGoal[v]}>${T})`); continue; }
          if (c + cc > M) { cut.push(`${v + 1}(돈 초과)`); continue; }
          pq.push([v, nt, c + cc, [...path, v], [...ep, k]]); pushed.push(`${v + 1}`);
        }
        st.pq = [...pq].sort((a, b) => a[2] - b[2]).map(p => `${p[0] + 1}:${p[2]}원`).join(' ');
        rec.push(75, `${u + 1}호관 (${t}분, ${c}원)을 꺼냅니다. ${pushed.length ? `${pushed.join(', ')}호관으로 가는 상태를 큐에 넣습니다` : '새로 넣을 상태가 없습니다'}${cut.length ? ` (${cut.join(', ')}은 조건을 넘어 버림)` : ''}.`, st, vars());
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, ED.map(([a, b, t, c], k) => ({ u: a - 1, v: b - 1, w: null, cls: s.path.includes(k) ? 'tree' : k === s.edge ? 'try' : '', lab: `${t}분·${c}` })), i => ({
        label: i + 1, cls: [s.done.includes(i) ? 'done' : '', i === s.cur ? 'curn' : ''].join(' '),
        badge: s.phase === 1 ? (s.toGoal[i] === Infinity ? null : `${s.toGoal[i]}분`) : (s.best[i] === Infinity ? null : `${s.best[i]}분`),
      })) .replace(/<\/svg>$/, ED.map(([a, b, t, c], k) => { const [x1, y1] = POS[a - 1], [x2, y2] = POS[b - 1]; const mx = (x1 + x2) / 2 + (k === 5 ? 34 : 0), my = (y1 + y2) / 2 - (k === 5 ? 24 : 0); return `<rect class="wbg2" x="${mx - 34}" y="${my - 10}" width="68" height="20" rx="6"/><text class="w2" x="${mx}" y="${my + 4.5}" text-anchor="middle">${t}분·${c}</text>`; }).join('') + '</svg>');
    },
  };
}

// ───────── 34409 무등산 등반 ─────────
{
  const H = [[2, 3, 5, 9], [1, 2, 6, 7], [1, 1, 4, 6], [1, 2, 3, 5]];
  const R = H.length, C = H[0].length, SX = 3, SY = 0, A = 2, B = 1, CC = 2, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const TOP = Math.max(...H.flat());

  SIMS['Main_34409_무등산등반'] = {
    summary: `산의 높이가 격자로 주어집니다. 상하좌우로 한 칸 움직일 때 높이가 같으면 1분, 올라가면 높이 차 × a분, 내려가면 높이 차 × b분이 걸리고, 높이 차가 c보다 크면 못 갑니다. 출발점에서 가장 높은 칸(정상)까지의 최소 시간을 구합니다.`,
    idea: `칸 사이 이동 시간이 서로 다른 그래프의 최단 거리이므로 다익스트라를 씁니다. 우선순위 큐에서 시간이 가장 짧은 칸을 꺼내 확정하고, 높이 차가 c 이하인 이웃으로 가는 시간을 계산해 넣습니다. 정상을 처음 꺼낼 때의 시간이 답입니다.`,
    input: `${R} ${C}\n${SX + 1} ${SY + 1}\n${A} ${B} ${CC}\n${H.map(r => r.join(' ')).join('\n')}`,
    output: '16',
    inputNote: `4×4 산, (4, 1)에서 출발, 오르막 칸당 2분·내리막 1분·높이 차 2 초과는 못 감. 정상은 높이 9입니다.`,
    ranges: [[35, 58]],
    legend: [['done', '시간 확정 (숫자 = 분)'], ['front', '큐에 있음'], ['cur', '지금 꺼낸 칸'], ['path', '정상까지 가장 빠른 길']],
    gen() {
      const fin = Array.from({ length: R }, () => Array(C).fill(null)), tent = Array.from({ length: R }, () => Array(C).fill(Infinity));
      const par = {};
      const st = { fin, tent, cur: null, path: [], ans: null };
      const rec = recorder();
      const vars = calc => [['정상 높이', TOP], ['계산', calc || '-'], ['답', st.ans ?? '-']];
      let pq = [[SX, SY, 0, H[SX][SY]]]; tent[SX][SY] = 0;
      rec.push(41, `(${SX + 1}, ${SY + 1})(높이 ${H[SX][SY]})에서 0분으로 시작합니다. 칸의 작은 숫자는 높이입니다.`, st, vars());
      while (pq.length) {
        pq.sort((a, b) => a[2] - b[2] || b[3] - a[3]); const [x, y, t] = pq.shift();
        if (fin[x][y] != null) continue;
        fin[x][y] = t; st.cur = [x, y];
        if (H[x][y] === TOP) {
          const path = []; let k = `${x},${y}`; while (k) { path.unshift(k.split(',').map(Number)); k = par[k]; }
          st.path = path; st.ans = t;
          rec.push(48, `정상(높이 ${TOP})을 ${t}분에 꺼냈습니다. 이것이 최소 시간이고, 실제 실행 결과와 같습니다.`, st, vars());
          return rec.frames;
        }
        const notes = [];
        for (const [dx, dy] of D4) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= R || ny >= C || fin[nx][ny] != null) continue;
          const diff = H[nx][ny] - H[x][y];
          if (Math.abs(diff) > CC) { notes.push(`(${nx + 1},${ny + 1}) 높이 차 ${Math.abs(diff)} > ${CC}`); continue; }
          const nt = t + (diff > 0 ? A * diff : diff < 0 ? B * -diff : 1);
          pq.push([nx, ny, nt, H[nx][ny]]);
          if (nt < tent[nx][ny]) { tent[nx][ny] = nt; par[`${nx},${ny}`] = `${x},${y}`; }
        }
        rec.push(55, `${J(`(${x + 1}, ${y + 1})`, '을/를')} ${t}분으로 확정하고, 갈 수 있는 이웃까지의 시간을 큐에 넣습니다.${notes.length ? ` ${J(notes.join(', '), '이라/라')} 못 갑니다.` : ''}`, st, vars(`${t}분 확정`));
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 66, O = 6;
      let o = '';
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const x = O + j * S, y = O + i * S, onP = s.path.some(([a, b]) => a === i && b === j), isCur = s.cur && s.cur[0] === i && s.cur[1] === j;
        const cls = onP ? 'path' : isCur ? 'cur' : s.fin[i][j] != null ? 'vis' : s.tent[i][j] < Infinity ? 'front' : '';
        const t = s.fin[i][j] != null ? `${s.fin[i][j]}분` : s.tent[i][j] < Infinity ? `≤${s.tent[i][j]}` : '';
        o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="8"/><text x="${x + S / 2}" y="${y + S / 2 + 10}" text-anchor="middle" style="font-size:14px">${t}</text><text class="cn" x="${x + 9}" y="${y + 17}">${H[i][j]}</text></g>`;
        if (H[i][j] === TOP) o += `<text class="cn" x="${x + S - 8}" y="${y + 17}" text-anchor="end">정상</text>`;
        if (i === SX && j === SY) o += `<text class="cn" x="${x + S - 8}" y="${y + 17}" text-anchor="end">출발</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S} ${O * 2 + R * S}" style="max-width:${(O * 2 + C * S) * 1.25}px" role="img" aria-label="산 격자">${o}</svg>`;
    },
  };
}

// ───────── 18234 당근 훔쳐 먹기 ─────────
{
  const T = 5, CAR = [[2, 5], [1, 3], [4, 4]], N = CAR.length;
  const taste = (k, d) => CAR[k][0] + CAR[k][1] * (d - 1); // d일 오후의 맛

  SIMS['Main_18234_당근훔쳐먹기'] = {
    summary: `당근 N종류를 하나씩 심고 T일 동안 매일 오전 영양제를 줘서, 당근 i의 맛은 처음 w_i에서 하루에 p_i씩(p_i ≥ w_i) 오릅니다. 먹힌 당근은 다음 날 다시 심어 w_i부터 시작합니다. 토끼가 매일 오후 최대 하나씩 먹을 때 먹은 맛의 합의 최댓값을 구합니다.`,
    idea: `p_i ≥ w_i라서 한 번 먹고 다시 키우는 것보다 오래 키운 뒤 한 번 먹는 것이 항상 이득입니다. 그래서 당근마다 딱 한 번, 마지막 N일 동안 하루에 하나씩 먹으면 됩니다. 늦게 먹을수록 p_i가 큰 당근이 더 많이 자라므로 p가 작은 당근부터 먹습니다. p ≤ 100이라 개수 세기로 정렬하고, 같은 p 묶음은 등차수열 합으로 한 번에 더합니다.`,
    input: `${N} ${T}\n${CAR.map(c => c.join(' ')).join('\n')}`,
    output: '45',
    inputNote: `당근 3종류(w·p: 2·5, 1·3, 4·4), 5일.`,
    ranges: [[12, 24]],
    legend: [['vis', '그날 오후의 맛'], ['path', '토끼가 먹는 날'], ['dep', '지금 계산하는 당근']],
    gen() {
      const order = CAR.map((c, k) => k).sort((a, b) => CAR[a][1] - CAR[b][1]);
      const st = { eat: {}, cur: -1, result: 0 };
      const rec = recorder();
      const vars = calc => [['result', st.result], ['계산', calc || '-']];
      st.result = CAR.reduce((s, c) => s + c[0], 0);
      rec.push(16, `먼저 처음 맛 w를 모두 더해 둡니다: ${CAR.map(c => c[0]).join(' + ')} = ${st.result}. 표는 당근을 한 번도 안 먹었을 때 날마다의 맛입니다.`, st, vars());
      order.forEach((k, j) => {
        const day = T - N + j + 1, add = CAR[k][1] * (T - N + j);
        st.cur = k; st.eat[k] = day; st.result += add;
        rec.push(21, `p가 ${j + 1}번째로 작은 당근 ${J(`${k + 1}(p = ${CAR[k][1]})`, '은/는')} ${day}일에 먹습니다. 그동안 ${T - N + j}번 영양제를 받아 맛 ${taste(k, day)} = w + ${CAR[k][1]} × ${T - N + j}이므로 ${J(add, '을/를')} 더합니다.`, st, vars(`+${add} → ${st.result}`));
      });
      st.cur = -1;
      rec.push(24, `먹은 맛의 합은 최대 ${st.result}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 66, LX = 120, RH = 50;
      let o = '';
      for (let d = 1; d <= T; d++) o += `<text class="cap" x="${LX + (d - 1) * C + C / 2}" y="20" text-anchor="middle">${d}일</text>`;
      CAR.forEach(([w, p], k) => {
        const y = 30 + k * RH;
        o += `<text class="cap${k === s.cur ? '' : ''}" x="6" y="${y + 20}">당근 ${k + 1}</text><text class="cn" x="6" y="${y + 36}">w ${w} · p ${p}</text>`;
        for (let d = 1; d <= T; d++) {
          const eaten = s.eat[k] === d, after = s.eat[k] != null && d > s.eat[k];
          const cls = eaten ? 'path' : after ? 'gone' : k === s.cur ? 'dep' : 'vis';
          o += `<g class="ac ${cls}"><rect x="${LX + (d - 1) * C + 3}" y="${y}" width="${C - 6}" height="${RH - 8}" rx="7"/><text x="${LX + (d - 1) * C + C / 2}" y="${y + 27}" text-anchor="middle">${taste(k, d)}</text></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${LX + T * C + 6} ${30 + N * RH}" role="img" aria-label="당근 맛 표">${o}</svg>`;
    },
  };
}

// ───────── 34621 제설 작업 ─────────
{
  const A = [[2, 5, 1, 3], [4, 1, 6, 2], [3, 2, 2, 7]], R = A.length, C = A[0].length;

  SIMS['Main_34621_제설작업'] = {
    summary: `N×M 연병장의 칸마다 눈이 쌓여 있습니다. 로봇은 한 번에 한 행 또는 한 열의 눈을 모두 치울 수 있지만, 치우는 양이 성능 P 이하여야 합니다. 모든 눈을 치우는 데 필요한 최소 성능 P를 구합니다.`,
    idea: `어떤 행이나 열을 치우면 남은 줄들의 합은 줄어들기만 합니다. 그래서 매번 "지금 합이 가장 작은 행 또는 열"을 치우는 것이 손해가 없습니다. 행 합과 열 합을 관리하며 가장 작은 줄을 지우고, 지운 줄의 합 중 최댓값이 필요한 성능입니다.`,
    input: `${R} ${C}\n${A.map(r => r.join(' ')).join('\n')}`,
    output: '8',
    inputNote: `3×4 연병장.`,
    ranges: [[33, 64]],
    legend: [['cur', '이번에 치우는 줄 (가장 작은 합)'], ['vis', '남은 눈'], ['gone', '치운 칸']],
    gen() {
      const map = A.map(r => [...r]), row = map.map(r => r.reduce((a, b) => a + b, 0)), col = Array.from({ length: C }, (_, j) => map.reduce((s, r) => s + r[j], 0));
      const st = { map, row, col, pick: null, result: 0, log: [] };
      const rec = recorder();
      const vars = () => [['치운 순서', st.log.join(' → ') || '-'], ['P (최댓값)', st.result]];
      rec.push(34, `행 합 ${row.join(', ')} / 열 합 ${col.join(', ')}에서 시작합니다.`, st, vars());
      for (;;) {
        let minR = Infinity, iR = 0; row.forEach((v, i) => { if (v > 0 && v < minR) { minR = v; iR = i; } });
        let minC = Infinity, iC = 0; col.forEach((v, i) => { if (v > 0 && v < minC) { minC = v; iC = i; } });
        if (minR === Infinity && minC === Infinity) break;
        if (minR <= minC) {
          st.pick = ['r', iR]; st.result = Math.max(st.result, minR); st.log.push(`${iR + 1}행(${minR})`);
          rec.push(56, `가장 작은 줄은 ${iR + 1}행(합 ${minR})입니다. 치우고, 각 열 합에서 이 행의 눈을 뺍니다. P = ${st.result}`, st, vars());
          row[iR] = 0; for (let j = 0; j < C; j++) { col[j] -= map[iR][j]; map[iR][j] = 0; }
        } else {
          st.pick = ['c', iC]; st.result = Math.max(st.result, minC); st.log.push(`${iC + 1}열(${minC})`);
          rec.push(59, `가장 작은 줄은 ${iC + 1}열(합 ${minC})입니다. 치우고, 각 행 합에서 이 열의 눈을 뺍니다. P = ${st.result}`, st, vars());
          col[iC] = 0; for (let i = 0; i < R; i++) { row[i] -= map[i][iC]; map[i][iC] = 0; }
        }
      }
      st.pick = null;
      rec.push(63, `모든 눈을 치웠습니다. 필요한 최소 성능은 ${st.result}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 58, O = 8;
      let o = '';
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
        const x = O + j * S, y = O + i * S, picked = s.pick && ((s.pick[0] === 'r' && s.pick[1] === i) || (s.pick[0] === 'c' && s.pick[1] === j));
        const cls = !s.map[i][j] ? 'gone' : picked ? 'cur' : 'vis';
        o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${x + S / 2}" y="${y + S / 2 + 6}" text-anchor="middle">${A[i][j]}</text></g>`;
      }
      for (let i = 0; i < R; i++) { const p = s.pick && s.pick[0] === 'r' && s.pick[1] === i; o += `<g class="ac ${p ? 'path' : s.row[i] ? '' : 'gone'}"><rect x="${O + C * S + 10}" y="${O + i * S + 8}" width="52" height="${S - 16}" rx="7"/><text x="${O + C * S + 36}" y="${O + i * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${s.row[i]}</text></g>`; }
      for (let j = 0; j < C; j++) { const p = s.pick && s.pick[0] === 'c' && s.pick[1] === j; o += `<g class="ac ${p ? 'path' : s.col[j] ? '' : 'gone'}"><rect x="${O + j * S + 6}" y="${O + R * S + 10}" width="${S - 12}" height="36" rx="7"/><text x="${O + j * S + S / 2}" y="${O + R * S + 33}" text-anchor="middle" style="font-size:14px">${s.col[j]}</text></g>`; }
      o += `<text class="cn" x="${O + C * S + 36}" y="${O + R * S + 33}" text-anchor="middle">합</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S + 70} ${O * 2 + R * S + 50}" style="max-width:${(O * 2 + C * S + 70) * 1.3}px" role="img" aria-label="연병장 격자">${o}</svg>`;
    },
  };
}

// ───────── 17222 위스키 거래 ─────────
{
  const N = 2, M = 3, JR = [3, 4], MR = [5, 2, 4], LIST = [[1, 4], [2], [1, 2]];
  const NM = N + M + 2, SNK = NM - 1, INF = 1e9;
  const NAME = i => i === 0 ? '명진' : i === SNK ? '주은' : i <= N ? `주친${i}` : `명친${i - N}`;
  const POS = [[40, 150], [320, 95], [320, 205], [170, 55], [170, 150], [170, 245], [455, 150]];

  SIMS['Main_17222_최대유량_위스키거래'] = {
    summary: `명진이(위스키 공급)가 친구들에게 위스키를 보내고, 친구들은 서로 연락해 주은이의 친구들에게 넘기며, 주은이의 친구들은 받은 것을 모두 주은이에게 줍니다. 각 친구는 한 사람에게서 받을 수 있는 양이 정해져 있습니다. 주은이가 한 번에 받을 수 있는 최대 양을 구합니다.`,
    idea: `사람을 정점, "한 사람에게서 받을 수 있는 양"을 그 사람으로 들어가는 간선 용량으로 둔 최대 유량 문제입니다. 명진이 → 명진 친구 → (연락 가능한 사람) → 주은 친구 → 주은이로 간선을 만들고, BFS로 남은 용량이 있는 경로를 찾을 때마다 그 경로의 최소 용량만큼 흘려보냅니다(에드먼즈-카프). 흘린 만큼 역방향 용량을 늘려 두면 나중에 흐름을 되돌릴 수도 있습니다.`,
    input: `${N} ${M}\n${JR.join(' ')}\n${MR.join(' ')}\n${LIST.map(l => `${l.length} ${l.join(' ')}`).join('\n')}`,
    output: '11',
    inputNote: `주은 친구 2명(받을 수 있는 양 3, 4), 명진 친구 3명(5, 2, 4). 명친1은 주친1·명친2, 명친2는 주친2, 명친3은 주친1·주친2에게 연락할 수 있습니다.`,
    ranges: [[42, 59]],
    legend: [['try', '이번에 찾은 경로'], ['tree', '흐르고 있는 간선 (흐름/용량)'], ['done', '경로 위의 사람']],
    gen() {
      const cap = Array.from({ length: NM }, () => Array(NM).fill(0)), E = [];
      for (let i = 1; i <= N; i++) { cap[i][SNK] = INF; E.push([i, SNK]); }
      for (let j = 0; j < M; j++) { cap[0][N + 1 + j] = MR[j]; E.push([0, N + 1 + j]); }
      LIST.forEach((l, j) => l.forEach(num => { cap[N + 1 + j][num] = num <= N ? JR[num - 1] : MR[num - N - 1]; E.push([N + 1 + j, num]); }));
      const orig = cap.map(r => [...r]), res = cap.map(r => [...r]);
      const st = { E, orig, res, path: [], result: 0, min: null };
      const rec = recorder();
      const vars = () => [['찾은 경로', st.path.length ? st.path.map(NAME).join(' → ') : '-'], ['이번에 흘린 양', st.min ?? '-'], ['총 유량', st.result]];
      rec.push(44, '명진이에서 주은이까지 남은 용량이 있는 경로를 BFS로 찾아 흘려보내기를 반복합니다. 간선의 숫자는 받을 수 있는 양(용량)입니다.', st, vars());
      for (;;) {
        const prev = Array(NM).fill(-1), q = [0]; let found = false;
        while (q.length && !found) { const u = q.shift(); for (let v = 1; v < NM; v++) { if (res[u][v] <= 0 || prev[v] !== -1) continue; prev[v] = u; if (v === SNK) { found = true; break; } q.push(v); } }
        if (!found) break;
        const path = [SNK]; while (path[0] !== 0) path.unshift(prev[path[0]]);
        let mn = INF; for (let k = 1; k < path.length; k++) mn = Math.min(mn, res[path[k - 1]][path[k]]);
        for (let k = 1; k < path.length; k++) { res[path[k - 1]][path[k]] -= mn; res[path[k]][path[k - 1]] += mn; }
        st.result += mn; st.path = path; st.min = mn;
        rec.push(55, `경로 ${J(path.map(NAME).join(' → '), '을/를')} 찾았습니다. 가장 좁은 곳의 남은 용량 ${mn}만큼 흘려보냅니다. 총 ${st.result}병.`, st, vars());
      }
      st.path = []; st.min = null;
      rec.push(58, `더 이상 명진이에서 주은이까지 남은 용량이 있는 경로가 없습니다. 최대 ${st.result}병이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const onPath = (a, b) => s.path.some((v, k) => k > 0 && s.path[k - 1] === a && v === b);
      return graphSvg(POS, s.E.map(([a, b]) => {
        const c = s.orig[a][b], fl = c - s.res[a][b];
        return { u: a, v: b, dir: true, w: c >= INF ? (fl ? fl : null) : `${fl}/${c}`, cls: onPath(a, b) ? 'try' : fl > 0 ? 'tree' : '' };
      }), i => ({ label: NAME(i).replace('명친', 'M').replace('주친', 'J').replace('명진', 'S').replace('주은', 'T'), cls: s.path.includes(i) ? 'done' : '' }), 300)
        .replace(/class="w" x="([\d.]+)" y="([\d.]+)"/g, 'class="w" x="$1" y="$2" style="font-size:11px"').replace(/width="22" height="20"/g, 'width="34" height="20" transform="translate(-6 0)"');
    },
  };
}

// ───────── 3779 주기 ─────────
{
  const S = 'aabaabaa', N = S.length;

  SIMS['Main_3779_KMP_주기'] = {
    summary: `문자열 S의 길이 2 이상인 모든 접두사에 대해, 그 접두사가 어떤 문자열 A를 K번(K > 1) 이어 붙인 모양이면 접두사 길이와 가장 큰 K를 출력합니다.`,
    idea: `KMP의 실패 함수 fail[i] = S[0..i]에서 "접두사이면서 접미사인 가장 긴 부분"의 길이를 구합니다. 길이 L인 접두사에서 b = L − fail[L−1]이 가장 짧은 반복 단위 후보이고, L이 b로 나누어떨어지면서 b < L이면 그 접두사는 길이 b인 문자열을 L / b번 반복한 것입니다.`,
    input: `${N}\n${S}\n0`,
    output: 'Test case #1\n2 2\n6 2',
    inputNote: `문자열 "aabaabaa" 하나(마지막 0은 입력 끝).`,
    ranges: [[20, 46]],
    legend: [['cur', '지금 보는 글자 i'], ['dep', '맞춰 보는 위치 j'], ['path', '반복 단위 A'], ['vis', '구한 fail 값']],
    gen() {
      const fail = Array(N).fill(null); fail[0] = 0;
      const st = { fail, i: -1, j: -1, phase: 'fail', L: 0, b: 0, ok: false, out: [] };
      const rec = recorder();
      const vars = calc => [['fail', fail.map(v => v ?? '·').join(' ')], ['출력', st.out.join(' / ') || '-'], ['계산', calc || '-']];
      rec.push(35, `fail[0] = 0에서 시작해 실패 함수를 채웁니다.`, st, vars());
      let j = 0;
      for (let i = 1; i < N; i++) {
        const fallback = [];
        while (j > 0 && S[i] !== S[j]) { fallback.push(j); j = fail[j - 1]; }
        if (S[i] === S[j]) fail[i] = ++j; else fail[i] = 0;
        st.i = i; st.j = j;
        rec.push(fallback.length ? 39 : 42, `i = ${i} ('${S[i]}'): ${fallback.length ? `${J(`S[${fallback[0]}]`, '과/와')} 달라서 j를 fail로 되돌려 ${fallback.map(x => x).join(' → ')} → ${j}까지 물러난 뒤 ` : ''}${fail[i] ? `앞에서 ${fail[i]}글자가 맞으므로 fail[${i}] = ${fail[i]}` : `맞는 접두사가 없어 fail[${i}] = 0`}`, st, vars());
      }
      st.phase = 'check'; st.i = st.j = -1;
      for (let i = 1; i < N; i++) {
        const a = fail[i], b = i + 1 - a, L = i + 1; st.L = L; st.b = b; st.ok = !(a < b || a % b !== 0);
        if (st.ok) st.out.push(`${L} ${L / b}`);
        rec.push(st.ok ? 28 : 27, `길이 ${L}인 접두사: fail = ${a}, 반복 단위 후보 b = ${L} − ${a} = ${b}. ${st.ok ? `${J(L, '이/가')} ${J(b, '으로/로')} 나누어떨어져 "${S.slice(0, b)}"를 ${L / b}번 반복한 모양입니다 → "${L} ${L / b}" 출력` : `${a < b ? '겹치는 부분이 단위보다 짧아' : `${J(L, '이/가')} ${J(b, '으로/로')} 나누어떨어지지 않아`} 주기 문자열이 아닙니다.`}`, st, vars(`b = ${b}`));
      }
      st.L = 0;
      rec.push(30, `출력은 ${st.out.join(', ')}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 54, X0 = 70;
      let o = `<text class="cap" x="6" y="44">S</text><text class="cap" x="6" y="120">fail</text>`;
      for (let k = 0; k < N; k++) {
        const x = X0 + k * C;
        let cls = '';
        if (s.phase === 'fail') cls = k === s.i ? 'cur' : (s.j > 0 && k === s.j - 1) ? 'dep' : '';
        else if (s.L) cls = k < s.L ? (s.ok && k < s.b ? 'path' : s.ok ? 'vis' : 'win') : 'gone';
        o += `<g class="ac ${cls}"><rect x="${x + 3}" y="20" width="${C - 6}" height="40" rx="7"/><text x="${x + C / 2}" y="46" text-anchor="middle">${S[k]}</text></g><text class="cn" x="${x + C / 2}" y="74" text-anchor="middle">${k}</text>`;
        o += `<g class="ac ${s.fail[k] != null ? (s.phase === 'fail' && k === s.i ? 'cur' : 'vis') : 'blank'}"><rect x="${x + 3}" y="96" width="${C - 6}" height="38" rx="7"/><text x="${x + C / 2}" y="121" text-anchor="middle">${s.fail[k] ?? ''}</text></g>`;
      }
      if (s.phase === 'check' && s.ok && s.L) for (let r = 0; r < s.L / s.b; r++) o += `<path class="rngp" d="M${X0 + r * s.b * C + 6},14 H${X0 + (r + 1) * s.b * C - 6}"/>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * C + 6} 142" role="img" aria-label="문자열과 실패 함수">${o}</svg>`;
    },
  };
}

// ───────── 1701 Cubeditor ─────────
{
  const S = 'bababcab', N = S.length;
  const failOf = t => { const a = Array(t.length).fill(0); let j = 0; for (let i = 1; i < t.length; i++) { while (t[i] !== t[j] && j > 0) j = a[j - 1]; if (t[i] === t[j]) a[i] = ++j; } return a; };

  SIMS['Main_1701_KMP_Cubeditor'] = {
    summary: `문자열에서 두 번 이상 나오는(겹쳐도 됨) 부분 문자열 중 가장 긴 것의 길이를 구합니다.`,
    idea: `두 번 나오는 부분 문자열은 어떤 시작 위치 i에서 시작하는 접미사의 "앞부분"이면서, 그 접미사 안에서 다시 한 번 나타납니다. 그래서 시작 위치마다 접미사 S[i..]의 KMP 실패 함수를 구하면, 실패 함수의 최댓값이 "이 위치에서 시작해 뒤에서 다시 나오는 가장 긴 문자열"의 길이입니다. 모든 시작 위치에서 최댓값을 고릅니다.`,
    input: S,
    output: '3',
    inputNote: `문자열 "bababcab". "bab"가 0번과 2번 위치에서 겹쳐서 두 번 나옵니다.`,
    ranges: [[15, 38]],
    legend: [['dep', '지금 보는 접미사'], ['path', '두 번 나오는 가장 긴 부분'], ['vis', '실패 함수 값'], ['gone', '접미사 밖']],
    gen() {
      const st = { start: -1, fail: [], best: 0, bestAt: -1, localMax: 0, localAt: -1 };
      const rec = recorder();
      const vars = () => [['접미사', st.start >= 0 ? S.slice(st.start) : '-'], ['이번 최댓값', st.localMax], ['전체 최댓값', st.best]];
      rec.push(18, '시작 위치 i마다 접미사 S[i..]의 실패 함수를 구합니다.', st, vars());
      for (let i = 0; i < N; i++) {
        const t = S.slice(i), a = failOf(t), mx = Math.max(0, ...a), at = a.indexOf(mx);
        st.start = i; st.fail = a; st.localMax = mx; st.localAt = mx ? at : -1;
        const better = mx > st.best; if (better) { st.best = mx; st.bestAt = i; }
        rec.push(19, `i = ${i}: "${t}"의 실패 함수 최댓값은 ${mx}${mx ? ` — 맨 앞 "${t.slice(0, mx)}"가 ${at - mx + 1}칸 뒤에서 다시 나옵니다` : ''}.${better ? ' 지금까지 최대.' : ''}`, st, vars());
      }
      st.start = st.bestAt; st.fail = failOf(S.slice(st.bestAt)); st.localMax = st.best; st.localAt = st.fail.indexOf(st.best);
      rec.push(21, `두 번 이상 나오는 가장 긴 부분 문자열의 길이는 ${st.best}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 54, X0 = 70;
      let o = `<text class="cap" x="6" y="46">S</text><text class="cap" x="6" y="122">fail</text>`;
      for (let k = 0; k < N; k++) {
        const x = X0 + k * C, rel = k - s.start, inS = rel >= 0;
        const first = inS && s.localMax && rel < s.localMax, second = inS && s.localAt >= 0 && rel > s.localAt - s.localMax && rel <= s.localAt;
        const cls = !inS ? 'gone' : first || second ? 'path' : 'dep';
        o += `<g class="ac ${cls}"><rect x="${x + 3}" y="22" width="${C - 6}" height="40" rx="7"/><text x="${x + C / 2}" y="48" text-anchor="middle">${S[k]}</text></g><text class="cn" x="${x + C / 2}" y="76" text-anchor="middle">${k}</text>`;
        const v = inS ? s.fail[rel] : null;
        o += `<g class="ac ${v == null ? 'blank' : v === s.localMax && v > 0 && rel === s.localAt ? 'cur' : 'vis'}"><rect x="${x + 3}" y="98" width="${C - 6}" height="38" rx="7"/><text x="${x + C / 2}" y="123" text-anchor="middle">${v ?? ''}</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * C + 6} 144" role="img" aria-label="문자열과 실패 함수">${o}</svg>`;
    },
  };
}

// ───────── 1332 풀자 ─────────
{
  const V = 6, P = [5, 1, 8, 2, 9, 4, 3], N = P.length;
  const hop = (a, b) => { const r = []; let x = a; while (x < b) { x = Math.min(b, x + 2); r.push(x); } return r; }; // a에서 b까지 최대한 2칸씩

  SIMS['Main_1332_풀자'] = {
    summary: `문제를 1번부터 풀고, 다음에는 바로 다음 문제나 한 문제 건너뛴 문제를 풉니다. 지금까지 푼 문제들의 흥미도 최댓값과 최솟값의 차이가 V 이상이 되면 그만둡니다. 풀어야 하는 문제 수의 최솟값을 구합니다(끝까지 안 멈추면 N).`,
    idea: `멈추려면 흥미도 차이가 V 이상인 두 문제 i < j를 둘 다 풀어야 합니다. 그런 쌍마다 1번 → i → j를 최대한 2칸씩 건너뛰며 가는 것이 가장 적게 푸는 방법이고, 그 개수는 1 + ⌈i/2⌉ + ⌈(j−i)/2⌉입니다. 모든 쌍 중 최솟값이 답입니다.`,
    input: `${N} ${V}\n${P.join(' ')}`,
    output: '3',
    inputNote: `문제 7개, V = 6.`,
    ranges: [[23, 32]],
    legend: [['dep', '흥미도 차이가 V 이상인 두 문제'], ['path', '풀게 되는 문제'], ['vis', '건너뛴 문제']],
    gen() {
      const st = { i: -1, j: -1, solved: [], result: N, cnt: null };
      const rec = recorder();
      const vars = () => [['지금 쌍', st.i >= 0 ? `${J(`${st.i + 1}번(${P[st.i]})`, '과/와')} ${st.j + 1}번(${P[st.j]})` : '-'], ['푸는 문제 수', st.cnt ?? '-'], ['result', st.result]];
      rec.push(24, `멈추지 않으면 ${N}문제를 다 풀게 됩니다. 흥미도 차이가 ${V} 이상인 쌍을 찾아봅니다.`, st, vars());
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        if (Math.abs(P[i] - P[j]) < V) continue;
        const cnt = Math.ceil(i / 2) + Math.ceil((j - i) / 2) + 1;
        st.i = i; st.j = j; st.cnt = cnt; st.solved = [0, ...hop(0, i), ...hop(i, j)];
        const better = cnt < st.result; st.result = Math.min(st.result, cnt);
        rec.push(28, `${J(`${i + 1}번(${P[i]})`, '과/와')} ${j + 1}번(${P[j]})의 차이 ${Math.abs(P[i] - P[j])} ≥ ${V}. 1번 → ${i + 1}번 → ${j + 1}번을 2칸씩 건너뛰면 ${st.solved.map(x => x + 1).join(', ')}번, ${cnt}문제.${better ? ' 지금까지 최소.' : ''}`, st, vars());
      }
      rec.push(31, `가장 적게 푸는 문제 수는 ${st.result}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 62, X0 = 10;
      let o = '';
      for (let k = 0; k < N; k++) {
        const x = X0 + k * C, cls = k === s.i || k === s.j ? 'dep' : s.solved.includes(k) ? 'path' : s.i >= 0 ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${x + 4}" y="40" width="${C - 8}" height="48" rx="8"/><text x="${x + C / 2}" y="70" text-anchor="middle">${P[k]}</text></g><text class="cn" x="${x + C / 2}" y="104" text-anchor="middle">${k + 1}번</text>`;
      }
      for (let k = 1; k < s.solved.length; k++) {
        const a = X0 + s.solved[k - 1] * C + C / 2, b = X0 + s.solved[k] * C + C / 2;
        o += `<path class="flowl" d="M${a},36 C${a},12 ${b},12 ${b},34" marker-end="url(#parr)"/>`;
      }
      const defs = `<defs><marker id="parr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead hi"/></marker></defs>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * C} 112" role="img" aria-label="문제와 흥미도">${defs}${o}</svg>`;
    },
  };
}

// ───────── 32518 대충 블록에서 영혼 탈출시키는 게임 ─────────
{
  const NB = 16;

  SIMS['Main_32518_대충블록에서영혼탈출시키는게임'] = {
    summary: `블록 N개가 일렬로 사슬에 이어져 있습니다. 길이 3 이상인 체인을 골라, 길이 4 이하면 블록 1개, 아니면 이웃하지 않은 블록 2개를 양 끝이 아닌 곳에서 빼는데, 새로 생기는 체인 중 가장 짧은 것이 최대한 길어지게 해야 합니다. 뺄 수 있는 블록 수의 최댓값을 구합니다.`,
    idea: `길이 x(≥ 5)인 체인에서 블록 2개를 빼면 남은 x − 2개가 체인 3개로 나뉘고, "가장 짧은 체인을 최대로" 하려면 최대한 고르게 3등분해야 합니다. 그러면 답은 f(x) = f(y) + f(z) + f(w) + 2라는 재귀가 되고(1·2는 0개, 3·4는 1개), 나머지가 2일 때는 (y, y, y+2)로 나누는 경우도 가장 짧은 길이가 같아서 함께 비교합니다. 같은 길이가 반복해서 나오므로 HashMap에 기억해 둡니다.`,
    input: `${NB}`,
    output: '7',
    inputNote: `블록 16개짜리 체인.`,
    ranges: [[18, 40]],
    legend: [['cur', '지금 계산하는 체인 길이'], ['vis', '값을 구한 체인 (→ 뺄 수 있는 블록 수)'], ['dep', '기억해 둔 값을 바로 꺼냄'], ['path', '(y, y, y+2)로 나누는 다른 경우']],
    gen() {
      const memo = new Map([[1, 0], [2, 0], [3, 1], [4, 1]]);
      const nodes = [], st = { nodes, cur: -1 };
      const rec = recorder();
      const vars = () => [['기억한 값', [...memo].sort((a, b) => a[0] - b[0]).map(([k, v]) => `f(${k})=${v}`).join(' ')]];
      const call = (x, parent, alt) => {
        const id = nodes.length; nodes.push({ x, parent, val: null, memo: false, alt }); st.cur = id;
        if (memo.has(x)) {
          nodes[id].val = memo.get(x); nodes[id].memo = true;
          rec.push(28, x <= 4 ? `길이 ${x}: 기본값 f(${x}) = ${memo.get(x)} (3·4는 가운데 블록 1개, 1·2는 뺄 수 없음).` : `길이 ${x}: 이미 구해 둔 f(${x}) = ${J(memo.get(x), '을/를')} 바로 씁니다.`, st, vars());
          return memo.get(x);
        }
        const x_ = x - 2, y = Math.floor(x_ / 3), z = y + (x_ % 3 > 1 ? 1 : 0), w = y + (x_ % 3 > 0 ? 1 : 0);
        rec.push(33, `길이 ${x}: 블록 2개를 빼고 남은 ${x_}개를 ${y}, ${z}, ${w}로 최대한 고르게 나눕니다.`, st, vars());
        let sum = call(y, id) + call(z, id) + call(w, id) + 2;
        if (x_ % 3 === 2) {
          st.cur = id;
          rec.push(36, `나머지가 2라서 ${y}, ${y}, ${y + 2}로 나누는 경우도 가장 짧은 체인이 ${y}로 같습니다. 이쪽도 계산해 큰 값을 고릅니다.`, st, vars());
          sum = Math.max(sum, call(y, id, true) + call(y, id, true) + call(y + 2, id, true) + 2);
        }
        memo.set(x, sum); nodes[id].val = sum; st.cur = id;
        rec.push(38, `f(${x}) = ${J(sum, '을/를')} 기억해 둡니다.`, st, vars());
        return sum;
      };
      const ans = call(NB, -1);
      st.cur = 0;
      rec.push(23, `블록 ${NB}개에서 최대 ${ans}개를 뺄 수 있습니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, ns = s.nodes, kids = ns.map(() => []);
      ns.forEach((n, i) => { if (n.parent >= 0) kids[n.parent].push(i); });
      const leaves = i => kids[i].length ? kids[i].reduce((a, c) => a + leaves(c), 0) : 1;
      const total = ns.length ? leaves(0) : 1, W = Math.max(500, total * 56), pos = {};
      let maxD = 0;
      const place = (i, left, d) => { const w = leaves(i) / total * (W - 20); pos[i] = [10 + left + w / 2, 30 + d * 76]; maxD = Math.max(maxD, d); let l = left; for (const c of kids[i]) { place(c, l, d + 1); l += leaves(c) / total * (W - 20); } };
      if (ns.length) place(0, 0, 0);
      let o = '';
      ns.forEach((n, i) => { if (n.parent >= 0) { const [x1, y1] = pos[n.parent], [x2, y2] = pos[i]; o += `<line class="gridl${n.alt ? ' altl' : ''}" x1="${x1}" y1="${y1 + 18}" x2="${x2}" y2="${y2 - 18}"/>`; } });
      ns.forEach((n, i) => {
        const [x, y] = pos[i], cls = i === s.cur ? 'cur' : n.memo ? 'dep' : n.alt ? 'path' : n.val != null ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${x - 25}" y="${y - 18}" width="50" height="36" rx="8"/><text x="${x}" y="${y + 1}" text-anchor="middle" style="font-size:13px">${n.x}</text><text class="cn" x="${x}" y="${y + 13}" text-anchor="middle">${n.val != null ? '→' + n.val : '…'}</text></g>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${W} ${30 + maxD * 76 + 30}" role="img" aria-label="재귀 호출 트리">${o}</svg>`;
    },
  };
}

// ───────── 27945 슬슬 가지를 먹지 않으면 죽는다 ─────────
{
  const N = 5, ED = [[1, 2, 1], [2, 3, 2], [3, 4, 3], [1, 3, 4], [4, 5, 5], [2, 5, 6]];
  const POS = Array.from({ length: N }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [250 + 110 * Math.cos(a), 140 + 110 * Math.sin(a)]; });

  SIMS['Main_27945_슬슬가지를먹지않으면죽는다'] = {
    summary: `학원 N개 사이의 길마다 정확히 t일에만 여는 노점이 있습니다(t는 모두 다름). 모든 학원을 잇도록 길 N−1개를 고르고, 1일차부터 매일 고른 길의 노점에서 먹어야 할 때, 쓰러지는 날 d의 최댓값을 구합니다.`,
    idea: `1일, 2일, 3일 … 노점이 연속으로 이어지는 길들을 최대한 많이 골라야 합니다. 여는 날 순서로 길을 보며(크루스칼처럼) 유니온 파인드로 두 학원을 잇되, 그날이 지금 필요한 날짜가 아니거나 이미 이어진 두 학원을 잇는 길(사이클)이면 거기서 끊깁니다. 끊긴 날이 쓰러지는 날입니다. 나머지 길은 아무렇게나 골라 신장 트리를 완성하면 됩니다.`,
    input: `${N} ${ED.length}\n${ED.map(e => e.join(' ')).join('\n')}`,
    output: '4',
    inputNote: `학원 5개, 길 6개. 4일차에 여는 길(1–3)은 이미 이어진 두 학원을 다시 잇습니다.`,
    ranges: [[30, 62]],
    legend: [['tree', '고른 길 (먹은 날)'], ['try', '지금 보는 길'], ['skip', '고를 수 없는 길']],
    gen() {
      const par = Array.from({ length: N + 1 }, (_, i) => i), find = a => par[a] === a ? a : (par[a] = find(par[a]));
      const st = { pick: [], cur: -1, bad: -1, day: 1, sets: '' };
      const rec = recorder();
      const groups = () => { const g = {}; for (let i = 1; i <= N; i++) (g[find(i)] = g[find(i)] || []).push(i); return Object.values(g).map(x => '{' + x.join(',') + '}').join(' '); };
      const vars = () => [['지금 필요한 날', st.day], ['연결된 학원', groups()]];
      rec.push(32, '1일차부터 시작합니다. 길을 여는 날 순서로 봅니다.', st, vars());
      const order = ED.map((e, k) => k).sort((a, b) => ED[a][2] - ED[b][2]);
      for (const k of order) {
        const [u, v, t] = ED[k]; st.cur = k;
        const ru = find(u), rv = find(v);
        if (ru === rv) { st.bad = k; rec.push(37, `${t}일에 여는 ${u}–${v} 길: 두 학원은 이미 이어져 있어 고르면 사이클이 됩니다. ${st.day}일차에 먹을 곳이 없어 쓰러집니다.`, st, vars()); break; }
        par[rv] = ru;
        if (t !== st.day) { st.bad = k; rec.push(38, `${t}일에 여는 길이라 ${st.day}일차에는 먹을 곳이 없습니다.`, st, vars()); break; }
        st.pick.push(k); st.day++;
        rec.push(39, `${t}일에 여는 ${u}–${v} 길을 고릅니다. ${t}일차를 버텼고, 이제 ${st.day}일차 노점이 필요합니다.`, st, vars());
      }
      st.cur = -1;
      rec.push(41, `쓰러지는 날의 최댓값은 ${st.day}일차입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, ED.map(([u, v, t], k) => ({ u: u - 1, v: v - 1, w: `${t}일`, cls: k === s.bad ? 'skip try' : k === s.cur ? 'try' : s.pick.includes(k) ? 'tree' : '' })), i => ({ label: i + 1, cls: s.pick.some(k => ED[k][0] === i + 1 || ED[k][1] === i + 1) ? 'front' : '' }), 280)
        .replace(/width="22" height="20"/g, 'width="32" height="20" transform="translate(-5 0)"');
    },
  };
}

// ───────── 32936 타임머신 ─────────
{
  const N = 6, A = 3, B = 4, CC = 5, ED = [[1, 2], [2, 3], [3, 5], [5, 6], [4, 6]];
  const POS = [[40, 120], [150, 60], [265, 60], [300, 230], [380, 60], [470, 150]];

  SIMS['Main_32936_타임머신'] = {
    summary: `간선마다 1의 시간이 걸리는 방향 그래프에서, a번 정점의 타임머신을 타면 b번 정점으로 가면서 시간이 c만큼 되돌아갑니다(횟수 제한 없음). 1번에서 N번까지 도착 시간의 최솟값을 구하고, 갈 수 없으면 x, 무한히 작게 만들 수 있으면 -inf를 출력합니다.`,
    idea: `타임머신을 쓰는지만 다르므로 BFS 두 번이면 됩니다: 1번에서의 거리 d1과 b번에서의 거리 dB. 타임머신 없이 가는 시간은 d1[N], 한 번 쓰면 d1[a] − c + dB[N]입니다. 그런데 b에서 a로 c보다 짧게 돌아올 수 있으면(dB[a] < c) 타임머신을 탈 때마다 시간이 줄어드는 순환이 생기므로, 거기서 N에 갈 수만 있으면 -inf입니다.`,
    input: `${N} ${ED.length} ${A} ${B} ${CC}\n${ED.map(e => e.join(' ')).join('\n')}`,
    output: '-2',
    inputNote: `정점 6개, 간선 5개. 3번 정점의 타임머신은 4번으로 가며 시간을 5 되돌립니다.`,
    ranges: [[33, 59]],
    legend: [['done', 'BFS로 거리를 구한 정점'], ['curn', 'BFS 시작점'], ['try', '타임머신'], ['tree', '가장 빠른 경로']],
    gen() {
      const adj = Array.from({ length: N + 1 }, () => []); ED.forEach(([u, v]) => adj[u].push(v));
      const bfs = s => { const d = Array(N + 1).fill(Infinity); d[s] = 0; const q = [s], layers = [[s]]; while (q.length) { const u = q.shift(); for (const v of adj[u]) if (d[v] === Infinity) { d[v] = d[u] + 1; q.push(v); (layers[d[v]] = layers[d[v]] || []).push(v); } } return { d, layers }; };
      const one = bfs(1), fromB = bfs(B);
      const st = { d: Array(N + 1).fill(Infinity), src: 1, which: 'd1', path: [], tm: false, ans: null };
      const rec = recorder();
      const show = v => v === Infinity ? '∞' : v;
      const vars = () => [['d1 (1번에서)', one.d.slice(1).map(show).join(' ')], ['dB (b번에서)', st.which === 'dB' || st.ans != null ? fromB.d.slice(1).map(show).join(' ') : '-'], ['답', st.ans ?? '-']];
      one.layers.forEach((layer, k) => { layer.forEach(v => { st.d[v] = k; }); rec.push(k ? 56 : 45, k ? `1번에서 거리 ${k}인 정점: ${layer.join(', ')}` : '1번 정점에서 BFS를 시작합니다 (d1).', st, vars()); });
      st.d = Array(N + 1).fill(Infinity); st.src = B; st.which = 'dB';
      fromB.layers.forEach((layer, k) => { layer.forEach(v => { st.d[v] = k; }); rec.push(k ? 56 : 45, k ? `${B}번에서 거리 ${k}인 정점: ${layer.join(', ')}` : `타임머신이 도착하는 ${B}번 정점에서 BFS를 한 번 더 합니다 (dB).`, st, vars()); });
      st.tm = true;
      rec.push(37, `${B}번에서 ${A}번(타임머신)으로 ${fromB.d[A] === Infinity ? '돌아올 수 없으므로' : `${fromB.d[A]}만에 돌아올 수 있지만 c = ${CC} 이상이라`} 시간이 끝없이 줄어드는 순환은 없습니다.`, st, vars());
      const direct = one.d[N], viaTM = one.d[A] - CC + fromB.d[N];
      st.ans = Math.min(direct, viaTM); st.path = viaTM < direct ? [[1, 2], [2, 3], [4, 6]] : [];
      rec.push(38, `그냥 가면 d1[${N}] = ${direct}, 타임머신을 쓰면 d1[${A}] − ${CC} + dB[${N}] = ${one.d[A]} − ${CC} + ${fromB.d[N]} = ${viaTM}. 더 작은 ${st.ans}가 답이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const onP = (u, v) => s.path.some(([a, b]) => a === u && b === v);
      let svg = graphSvg(POS, ED.map(([u, v]) => ({ u: u - 1, v: v - 1, dir: true, cls: onP(u, v) ? 'tree' : '' })), i => ({ label: i + 1, cls: [s.d[i + 1] < Infinity ? 'done' : '', i + 1 === s.src ? 'curn' : ''].join(' '), badge: s.d[i + 1] < Infinity ? s.d[i + 1] : null }), 300);
      const [x1, y1] = POS[A - 1], [x2, y2] = POS[B - 1];
      const tmLine = `<g class="ae ${s.tm || s.path.length ? 'try' : ''}"><path d="M${x1 + 6},${y1 + 20} Q${x1 + 60},${(y1 + y2) / 2} ${x2 - 4},${y2 - 22}" fill="none" stroke-dasharray="7 5" marker-end="url(#aarr)"/><text class="w" x="${(x1 + x2) / 2 + 48}" y="${(y1 + y2) / 2 + 4}" text-anchor="middle">타임머신 −${CC}</text></g>`;
      return svg.replace('</defs>', '</defs>' + tmLine);
    },
  };
}

// ───────── 16509 장군 ─────────
{
  const SR = 6, SC = 1, KR = 1, KC = 4, R = 10, C = 9;
  const MOVES = [];
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc], i) => [-1, 1].forEach(s => {
    const pr = dr === 0 ? s : dr, pc = dc === 0 ? s : dc; // 같은 방향 쪽 대각선
    MOVES.push({ one: [dr, dc], two: [dr + pr, dc + pc], three: [dr + 2 * pr, dc + 2 * pc] });
  }));

  SIMS['Main_16509_장군'] = {
    summary: `10×9 장기판에서 상은 상하좌우로 한 칸 간 뒤 같은 쪽 대각선으로 두 칸 가는 식으로 8방향으로 움직이며, 가는 길에 다른 기물이 있으면 그쪽으로 못 갑니다. 상이 왕에게 닿는 최소 이동 횟수를 구합니다.`,
    idea: `칸마다 이동 1번씩 걸리는 최단 거리이므로 BFS입니다. 상의 8가지 이동마다 지나가는 두 칸(한 칸 간 곳, 대각선 첫 칸)에 왕이 있으면 막히고, 도착 칸이 판 안이면서 처음 가 보는 칸이면 큐에 넣습니다. 왕의 칸에 처음 도착할 때의 이동 횟수가 답입니다.`,
    input: `${SR} ${SC}\n${KR} ${KC}`,
    output: '4',
    inputNote: `상은 (6, 1), 왕은 (1, 4)에 있습니다(0부터 세는 행·열).`,
    ranges: [[21, 51]],
    legend: [['cur', '이번 이동 횟수로 닿은 칸'], ['vis', '이전에 닿은 칸 (숫자 = 이동 횟수)'], ['path', '왕까지 가장 빠른 길'], ['dep', '왕']],
    gen() {
      const dist = Array.from({ length: R }, () => Array(C).fill(-1)), par = {};
      const st = { dist, layer: 0, path: [] };
      const rec = recorder();
      const vars = () => [['이동 횟수', st.layer], ['닿은 칸 수', dist.flat().filter(d => d >= 0).length]];
      dist[SR][SC] = 0;
      rec.push(25, `상이 (${SR}, ${SC})에서 출발합니다.`, st, vars());
      let q = [[SR, SC]], found = null;
      while (q.length && !found) {
        const next = [];
        for (const [r, c] of q) {
          for (const m of MOVES) {
            const [or, oc] = [r + m.one[0], c + m.one[1]], [tr, tc] = [r + m.two[0], c + m.two[1]], [mr, mc] = [r + m.three[0], c + m.three[1]];
            if ((or === KR && oc === KC) || (tr === KR && tc === KC)) continue;
            if (mr < 0 || mc < 0 || mr >= R || mc >= C || dist[mr][mc] >= 0) continue;
            dist[mr][mc] = dist[r][c] + 1; par[`${mr},${mc}`] = `${r},${c}`;
            if (mr === KR && mc === KC) { found = [mr, mc]; break; }
            next.push([mr, mc]);
          }
          if (found) break;
        }
        st.layer++;
        if (!found) rec.push(46, `${st.layer}번 움직여 새로 닿는 칸 ${next.length}개를 큐에 넣습니다.`, st, vars());
        q = next;
      }
      const path = []; let k = `${KR},${KC}`; while (k) { path.unshift(k.split(',').map(Number)); k = par[k]; }
      st.path = path;
      rec.push(45, `${st.layer}번째 이동으로 왕(${KR}, ${KC})에 닿았습니다: ${path.map(([a, b]) => `(${a},${b})`).join(' → ')}. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 40, O = 22;
      let o = '';
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const x = O + c * S, y = O + r * S, d = s.dist[r][c], onP = s.path.some(([a, b]) => a === r && b === c);
        const king = r === KR && c === KC, start = r === SR && c === SC;
        const cls = onP ? 'path' : king ? 'dep' : d < 0 ? '' : d === s.layer && !s.path.length ? 'cur' : 'vis';
        o += `<g class="ac ${cls}"><rect x="${x + 1.5}" y="${y + 1.5}" width="${S - 3}" height="${S - 3}" rx="5"/><text x="${x + S / 2}" y="${y + S / 2 + 5}" text-anchor="middle" style="font-size:13px">${king ? '왕' : start ? '상' : d >= 0 ? d : ''}</text></g>`;
      }
      for (let r = 0; r < R; r++) o += `<text class="cn" x="${O - 8}" y="${O + r * S + S / 2 + 4}" text-anchor="end">${r}</text>`;
      for (let c = 0; c < C; c++) o += `<text class="cn" x="${O + c * S + S / 2}" y="${O - 6}" text-anchor="middle">${c}</text>`;
      for (let k = 1; k < s.path.length; k++) { const [a, b] = s.path[k - 1], [c2, d2] = s.path[k]; o += `<line class="chord" x1="${O + b * S + S / 2}" y1="${O + a * S + S / 2}" x2="${O + d2 * S + S / 2}" y2="${O + c2 * S + S / 2}" style="stroke:var(--hi);opacity:.45"/>`; }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + C * S} ${O * 2 + R * S}" style="max-width:${(O * 2 + C * S) * 1.2}px" role="img" aria-label="장기판">${o}</svg>`;
    },
  };
}

// ───────── 23349 졸업 사진 ─────────
{
  const SUB = [['amy', 'park', 2, 6], ['bob', 'gate', 1, 4], ['amy', 'gate', 3, 8], ['cat', 'park', 4, 7], ['dan', 'gate', 2, 5]];
  const TMAX = 8, PLACES = ['gate', 'park'];

  SIMS['Main_23349_졸업사진'] = {
    summary: `학생들이 (이름, 장소, 시작 시각, 끝 시각)을 제출합니다(같은 학생은 첫 제출만 인정). 가장 많은 사람이 몰리는 (장소, 시간대)를 고르되, 같으면 장소 이름이 사전 순으로 앞선 곳, 그다음 가장 이른 시간대를 고르고, 그 혼잡이 이어지는 가장 긴 시간대를 출력합니다.`,
    idea: `이미 낸 학생은 HashSet으로 걸러 냅니다. 장소마다 시각별 인원 배열을 두고 [시작, 끝) 구간에 1씩 더합니다. 장소를 TreeMap으로 사전 순으로 돌면서 인원이 지금까지의 최댓값보다 "클 때만" 갱신하므로, 같은 인원이면 앞선 장소·이른 시각이 자연스럽게 남습니다. 최댓값이 이어지다 끊기는 시각이 끝 시각입니다.`,
    input: `${SUB.length}\n${SUB.map(s => s.join(' ')).join('\n')}`,
    output: 'gate 2 4',
    inputNote: `제출 5개. amy는 두 번 냈으므로 두 번째(gate 3 8)는 무시됩니다.`,
    ranges: [[21, 57]],
    legend: [['dep', '지금 반영하는 제출'], ['vis', '시각별 인원'], ['path', '가장 혼잡한 시간대'], ['gone', '무시된 제출']],
    gen() {
      const cnt = Object.fromEntries(PLACES.map(p => [p, Array(TMAX + 1).fill(0)]));
      const st = { cnt, sub: -1, ignored: [], best: null, place: null };
      const rec = recorder();
      const vars = () => [['결과', st.best ? `${st.best.place} ${st.best.s} ${st.best.e}` : '-']];
      const seen = new Set();
      SUB.forEach(([name, place, s, e], k) => {
        st.sub = k;
        if (seen.has(name)) { st.ignored.push(k); rec.push(25, `${name}는 이미 제출했으므로 이 제출(${place} ${s}~${e})은 무시합니다.`, st, vars()); return; }
        seen.add(name); for (let t = s; t < e; t++) cnt[place][t]++;
        rec.push(32, `${name}: ${place}의 ${s}~${e} 시각 구간 [${s}, ${e})에 1씩 더합니다.`, st, vars());
      });
      st.sub = -1;
      let count = 0, start = 0, end = 0, result = null, check = false;
      for (const p of PLACES) {
        st.place = p; const before = result;
        for (let t = 1; t <= TMAX; t++) {
          if (cnt[p][t] > count) { check = true; start = t; count = cnt[p][t]; result = p; }
          if (check && cnt[p][t] !== count) { end = t; check = false; }
        }
        st.best = result ? { place: result, s: start, e: end, c: count } : null;
        rec.push(43, result !== before || !before ? `${p}: 인원이 최대 ${count}명이 되는 첫 시각 ${start}부터 ${end} 전까지가 가장 혼잡합니다.` : `${p}: 최대 인원이 ${count}명을 넘지 않아 사전 순으로 앞선 ${result}가 그대로 남습니다.`, st, vars());
      }
      st.place = null;
      rec.push(56, `"${result} ${start} ${end}"를 출력합니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 46, LX = 70, Y0 = 150;
      let o = '';
      SUB.forEach(([name, place, a, b], k) => {
        const y = 8 + k * 26, ign = s.ignored.includes(k);
        o += `<text class="${ign ? 'cn faded' : 'cn'}" x="6" y="${y + 14}" style="${k === s.sub ? 'font-weight:700;fill:var(--accent-ink)' : ''}${ign ? ';text-decoration:line-through' : ''}">${name} · ${place} ${a}~${b}</text>`;
      });
      for (let t = 1; t <= TMAX; t++) o += `<text class="cap" x="${LX + (t - 1) * C + C / 2}" y="${Y0 - 8}" text-anchor="middle">${t}</text>`;
      PLACES.forEach((p, k) => {
        const y = Y0 + k * 52;
        o += `<text class="cap" x="6" y="${y + 26}">${p}</text>`;
        for (let t = 1; t <= TMAX; t++) {
          const v = s.cnt[p][t], inBest = s.best && s.best.place === p && t >= s.best.s && t < s.best.e;
          const cur = s.sub >= 0 && !s.ignored.includes(s.sub) && SUB[s.sub][1] === p && t >= SUB[s.sub][2] && t < SUB[s.sub][3];
          o += `<g class="ac ${inBest ? 'path' : cur ? 'dep' : v ? 'vis' : 'blank'}${s.place === p ? '' : ''}"><rect x="${LX + (t - 1) * C + 2}" y="${y}" width="${C - 4}" height="42" rx="7"/><text x="${LX + (t - 1) * C + C / 2}" y="${y + 27}" text-anchor="middle">${v || ''}</text></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${LX + TMAX * C + 6} ${Y0 + PLACES.length * 52 + 4}" role="img" aria-label="장소별 시각 인원">${o}</svg>`;
    },
  };
}

// ───────── 17250 은하철도 ─────────
{
  const PL = [2, 5, 1, 4, 3], LINKS = [[1, 2], [3, 4], [2, 1], [4, 5], [1, 3]], N = PL.length;
  const POS = Array.from({ length: N }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [250 + 110 * Math.cos(a), 140 + 110 * Math.sin(a)]; });

  SIMS['Main_17250_은하철도'] = {
    summary: `은하 N개에 행성이 각각 몇 개씩 있고, 철도가 하나씩 개통될 때마다 두 은하가 이어집니다. 철도가 생길 때마다 그 철도로 서로 오갈 수 있게 된 행성 수의 합을 출력합니다.`,
    idea: `이어진 은하들을 하나의 집합으로 보고 유니온 파인드로 합칩니다. 집합의 대표(루트)에 그 집합의 행성 수 합을 저장해 두면, 두 집합을 합칠 때 합만 더하면 됩니다. 이미 같은 집합이면 합은 그대로입니다.`,
    input: `${N} ${LINKS.length}\n${PL.join('\n')}\n${LINKS.map(l => l.join(' ')).join('\n')}`,
    output: '7\n5\n7\n8\n15',
    inputNote: `은하 5개(행성 2, 5, 1, 4, 3), 철도 5개. 세 번째 철도는 이미 이어진 1·2번을 다시 잇습니다.`,
    ranges: [[30, 58]],
    legend: [['try', '이번에 개통된 철도'], ['tree', '이전에 개통된 철도'], ['done', '집합의 대표 (위 숫자 = 행성 수 합)']],
    gen() {
      const par = Array.from({ length: N + 1 }, (_, i) => i), cnt = [0, ...PL], find = a => par[a] === a ? a : (par[a] = find(par[a]));
      const st = { par, cnt, used: [], cur: -1, out: [] };
      const rec = recorder();
      const vars = () => [['출력', st.out.join(', ') || '-']];
      rec.push(42, `처음에는 은하마다 혼자 한 집합이고, 행성 수는 ${PL.join(', ')}입니다.`, st, vars());
      LINKS.forEach(([a, b], k) => {
        st.cur = k; const ra = find(a), rb = find(b);
        if (ra === rb) { st.out.push(cnt[ra]); rec.push(56, `${a}–${b} 철도: 이미 같은 집합이라 오갈 수 있는 행성은 그대로 ${cnt[ra]}개입니다.`, st, vars()); }
        else { par[rb] = ra; cnt[ra] += cnt[rb]; st.out.push(cnt[ra]); rec.push(58, `${a}–${b} 철도: 두 집합을 합쳐 행성 ${cnt[ra] - cnt[rb]} + ${cnt[rb]} = ${cnt[ra]}개가 서로 오갈 수 있습니다.`, st, vars()); }
        st.used.push(k);
      });
      st.cur = -1;
      rec.push(35, `출력은 ${st.out.join(', ')}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, root = i => { let x = i; while (s.par[x] !== x) x = s.par[x]; return x; };
      const seen = new Set(); const edges = [];
      LINKS.forEach(([a, b], k) => { if (!s.used.includes(k) && k !== s.cur) return; const key = [Math.min(a, b), Math.max(a, b)].join('-'); if (seen.has(key) && k !== s.cur) return; seen.add(key); edges.push({ u: a - 1, v: b - 1, cls: k === s.cur ? 'try' : 'tree' }); });
      return graphSvg(POS, edges, i => ({ label: `${i + 1}`, cls: root(i + 1) === i + 1 ? 'done' : 'front', badge: root(i + 1) === i + 1 ? `${s.cnt[i + 1]}` : null }), 280);
    },
  };
}

// ═══════════════ 프로그래머스 ═══════════════
// 프로그래머스 풀이는 main이 없어서 call(자바 식)로 solution을 호출하고, input에는 매개변수를 적는다.

// ───────── 억억단을 외우자 ─────────
{
  const E = 10, STARTS = [1, 5, 9];

  SIMS['Solution_억억단'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/138475',
    summary: `억억단(1억×1억 곱셈표)에서 e 이하의 수가 몇 번 나오는지를 기준으로, 각 s마다 s 이상 e 이하인 수 중 가장 많이 나오는 수(같으면 작은 수)를 구합니다.`,
    idea: `어떤 수가 곱셈표에 나오는 횟수는 약수의 개수와 같습니다. i의 배수마다 1씩 더해 약수 개수를 한 번에 세고, e부터 거꾸로 내려오며 "i 이상에서 가장 많이 나오는 수"를 미리 채워 두면 각 질문은 바로 답할 수 있습니다.`,
    call: `new Solution_억억단().solution(${E}, new int[]{${STARTS.join(', ')}})`,
    input: `e = ${E}\nstarts = [${STARTS.join(', ')}]`,
    output: '[6, 6, 10]',
    inputNote: `e = 10이면 6, 8, 10이 4번씩 나와 가장 많습니다. 시작점에 따라 답이 6이 되기도, 10이 되기도 합니다.`,
    ranges: [[2, 19]],
    legend: [['cur', '지금 보는 수'], ['fresh', '1 늘어난 칸 · 비교하는 칸'], ['path', '답으로 고른 칸']],
    gen() {
      const count = Array(E + 1).fill(0), num = Array(E + 1).fill(null), answer = [];
      const st = { count, num, i: 0, row: 'count', fresh: [], pick: -1, answer, q: -1 };
      const rec = recorder();
      const vars = () => [['i', st.i || '-'], ['answer', `[${answer.join(', ')}]`]];
      rec.push(3, `count[k]에 k가 곱셈표에 나오는 횟수(약수의 개수)를 셉니다.`, st, vars());
      for (let i = 1; i <= E; i++) {
        st.i = i; st.fresh = [];
        for (let j = 1; j <= Math.floor(E / i); j++) { count[i * j]++; st.fresh.push(i * j); }
        rec.push(6, `i = ${i}: ${i}의 배수 ${st.fresh.join(', ')}에 1씩 더합니다. ${J(i, '은/는')} 이 수들의 약수입니다.`, st, vars());
      }
      st.fresh = []; st.row = 'num'; num[E] = E; st.i = E;
      rec.push(10, `num[i] = i 이상 e 이하에서 가장 많이 나오는 수. 맨 끝 num[${E}]는 ${E} 자신입니다.`, st, vars());
      for (let i = E - 1; i > 0; i--) {
        st.i = i; const nx = num[i + 1], keep = count[i] >= count[nx];
        num[i] = keep ? i : nx;
        rec.push(12, keep ? `count[${i}] = ${count[i]} ≥ count[${nx}] = ${count[nx]}이라 같거나 많으니 더 작은 ${J(i, '을/를')} 고릅니다.` : `count[${i}] = ${count[i]} < count[${nx}] = ${count[nx]}이라 num[${i + 1}] = ${J(nx, '을/를')} 그대로 씁니다.`, st, vars());
      }
      st.row = 'ans'; st.i = 0;
      STARTS.forEach((s, k) => {
        st.q = k; st.pick = s; answer.push(num[s]);
        rec.push(16, `s = ${s}: num[${s}] = ${num[s]}. ${s}~${E}에서 ${J(num[s], '이/가')} ${count[num[s]]}번으로 가장 많이 나옵니다.`, st, vars());
      });
      st.q = -1; st.pick = -1;
      rec.push(18, `반환값 [${answer.join(', ')}]이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 44, LX = 64, W = LX + E * S + 8;
      let o = '';
      for (let k = 1; k <= E; k++) o += `<text class="cn" x="${LX + (k - 1) * S + S / 2}" y="16" text-anchor="middle">${k}</text>`;
      const row = (y, name, vals, cls) => {
        o += `<text class="cap" x="4" y="${y + 26}">${name}</text>`;
        for (let k = 1; k <= E; k++) o += `<g class="ac ${cls(k)}"><rect x="${LX + (k - 1) * S + 1.5}" y="${y}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${LX + (k - 1) * S + S / 2}" y="${y + S / 2 + 3}" text-anchor="middle">${vals[k] ?? ''}</text></g>`;
      };
      row(24, 'count', s.count, k => s.row === 'count' ? (k === s.i ? 'cur' : s.fresh.includes(k) ? 'fresh' : '') : s.row === 'num' && s.num[s.i] === k ? 'path' : s.row === 'ans' && s.pick > 0 && s.num[s.pick] === k ? 'path' : '');
      row(84, 'num', s.num, k => s.row === 'num' && k === s.i ? 'cur' : s.row === 'num' && k === s.i + 1 ? 'fresh' : s.row === 'ans' && k === s.pick ? 'cur' : s.num[k] == null ? 'blank' : '');
      if (s.row === 'ans' || s.answer.length) o += `<text class="cap" x="4" y="164">starts = [${STARTS.join(', ')}] → answer = [${s.answer.join(', ')}]</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${W} 176" role="img" aria-label="약수 개수와 구간 최댓값 배열">${o}</svg>`;
    },
  };
}

// ───────── N으로 표현 ─────────
{
  const N = 3, NUMBER = 4;

  SIMS['Solution_N으로표현'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/42895',
    summary: `숫자 N과 사칙연산(나눗셈은 몫만)만으로 number를 만들 때 N을 가장 적게 쓰는 횟수를 구합니다. NN, NNN처럼 이어 붙인 수도 쓸 수 있고, 8번보다 많이 써야 하면 -1입니다.`,
    idea: `N, NN, NNN…을 먼저 만들어 두고, 지금 만든 수에 이 수들을 사칙연산으로 붙여 가며 DFS로 넓혀 갑니다. array[x]에 x를 만드는 데 쓴 N의 최소 개수를 적어 두고, 그보다 많거나 같은 개수로 다시 오면 더 내려가지 않습니다.`,
    call: `new Solution_N으로표현().solution(${N}, ${NUMBER})`,
    input: `N = ${N}\nnumber = ${NUMBER}`,
    output: '3',
    inputNote: `limit = N × number = 12라서 1~12만 기록합니다. 33은 12보다 커서 이어 붙인 수는 3 하나뿐입니다. 4 = 3 + 3 / 3이라 답은 3입니다.`,
    ranges: [[8, 40]],
    legend: [['cur', '방금 적은 칸'], ['path', 'number 칸'], ['vis', '이미 적힌 칸']],
    gen() {
      const limit = N * NUMBER, arr = Array(limit + 1).fill(null), expr = Array(limit + 1).fill(''), list = [];
      const st = { arr, expr, cur: -1, list, prev: null };
      const rec = recorder();
      const vars = () => [['list', `[${list.join(', ')}]`], ['array[4]', arr[NUMBER] ?? '∞']];
      for (let num = N; num <= limit; num = num * 10 + N) { list.push(num); rec.push(16, `이어 붙인 수 ${J(num, '을/를')} list에 넣습니다. 다음 수 ${num * 10 + N}은 limit ${limit}보다 커서 멈춥니다.`, st, vars()); }
      const wrap = e => /[+\-]/.test(e) ? `(${e})` : e;
      const f = (num, d, e) => {
        if (d > 9 || num > limit || num <= 0 || (arr[num] != null && arr[num] <= d)) return;
        st.prev = arr[num]; arr[num] = d; expr[num] = e; st.cur = num;
        rec.push(30, st.prev == null ? `${num} = ${e}: N을 ${d}번 써서 처음 만들었습니다. array[${num}] = ${d}.` : `${num} = ${e}: 전에는 ${st.prev}번이 필요했는데 ${d}번으로 줄어서 다시 적고 이 수에서 다시 넓혀 갑니다.`, st, vars());
        list.forEach((n, i) => {
          const dd = d + i + 1;
          f(num + n, dd, `${e} + ${n}`); f(num - n, dd, `${e} - ${n}`); f(n - num, dd, `${n} - ${wrap(e)}`);
          f(num * n, dd, `${wrap(e)} × ${n}`); f(Math.trunc(num / n), dd, `${wrap(e)} / ${n}`); f(Math.trunc(n / num), dd, `${n} / ${wrap(e)}`);
        });
      };
      list.forEach((x, i) => f(x, i + 1, String(x)));
      st.cur = -1; st.prev = null;
      rec.push(23, `탐색이 끝났습니다. array[${NUMBER}] = ${arr[NUMBER]} (${NUMBER} = ${expr[NUMBER]})이라 반환값은 ${arr[NUMBER]}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(s.arr.slice(1), {
        base: 1,
        caption: s.cur > 0 ? `${s.cur} = ${s.expr[s.cur]}  (N ${s.arr[s.cur]}개${s.prev != null ? `, 전에는 ${s.prev}개` : ''})` : `칸 = 그 수를 만드는 데 쓴 N의 최소 개수`,
        cls: i => i + 1 === s.cur ? 'cur' : i + 1 === NUMBER ? 'path' : s.arr[i + 1] != null ? 'vis' : 'blank',
      });
    },
  };
}

// ───────── 고고학 최고의 발견 ─────────
{
  const G = [[3, 2], [1, 3]], n = G.length, ARW = ['↑', '→', '↓', '←'], HR = ['12시', '3시', '6시', '9시'];

  SIMS['Solution_고고학최고의발견'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/131702',
    summary: `n×n 시계의 바늘을 90도씩 돌리면 상하좌우로 붙은 시계도 같이 돌아갑니다. 모든 바늘이 12시를 가리키게 하는 최소 조작 횟수를 구합니다.`,
    idea: `첫 줄을 각각 몇 번 돌릴지(0~3번)만 정하면 나머지는 자동으로 정해집니다. 윗칸을 12시로 맞출 수 있는 건 바로 아래 칸뿐이라, 둘째 줄부터는 윗칸에 필요한 만큼만 돌립니다. 끝까지 내려간 뒤 마지막 줄이 모두 12시면 성공입니다.`,
    call: `new Solution_고고학최고의발견().solution(new int[][]{{3, 2}, {1, 3}})`,
    input: `clockHands = [[3, 2], [1, 3]]`,
    output: '5',
    inputNote: `0 = 12시, 1 = 3시, 2 = 6시, 3 = 9시. 2×2라 첫 줄의 경우는 4 × 4 = 16가지입니다.`,
    ranges: [[5, 51]],
    legend: [['path', '12시를 가리키는 시계'], ['cur', '첫 줄에서 돌린 시계'], ['trybad2', '맞추지 못한 마지막 줄']],
    gen() {
      const st = { h: G.map(r => [...r]), rot: G.map(r => r.map(() => 0)), row: -1, fail: false, best: null, c: 0 };
      const rec = recorder();
      let min = Infinity;
      const vars = () => [['조작 수', st.c], ['min', min === Infinity ? '∞' : min]];
      const op = (h, r, c, k) => [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([y, x]) => { if (y >= 0 && y < n && x >= 0 && x < n) h[y][x] = (h[y][x] + k) % 4; });
      rec.push(7, `처음 시계는 ${G.flat().map(v => HR[v]).join(', ')} 방향입니다. 첫 줄 두 시계를 각각 0~3번 돌리는 16가지를 모두 해 봅니다.`, st, vars());
      for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
        const h = G.map(r => [...r]), rot = G.map(r => r.map(() => 0));
        op(h, 0, 0, a); op(h, 0, 1, b); rot[0] = [a, b];
        Object.assign(st, { h: h.map(r => [...r]), rot: rot.map(r => [...r]), row: 0, fail: false, c: a + b });
        rec.push(14, `첫 줄: 왼쪽을 ${a}번, 오른쪽을 ${b}번 돌렸습니다. 이제 아래 줄이 윗칸을 12시로 맞춥니다.`, st, vars());
        let c = a + b;
        for (let x = 0; x < n; x++) { const k = (4 - h[0][x]) % 4; op(h, 1, x, k); rot[1][x] = k; c += k; }
        const ok = h[1].every(v => v === 0);
        Object.assign(st, { h, rot, row: 1, fail: !ok, c });
        if (ok && c < min) { min = c; st.best = [a, b]; }
        rec.push(ok ? 35 : 33, ok ? `둘째 줄을 ${rot[1].join('번, ')}번 돌리자 모든 바늘이 12시입니다. 조작 ${a} + ${b} + ${rot[1].join(' + ')} = ${J(c, '으로/로')} 성공해서 min = ${min}입니다.` : `둘째 줄을 ${rot[1].join('번, ')}번 돌려 윗줄은 맞췄지만, 마지막 줄이 ${h[1].map(v => HR[v]).join(', ')}라 실패입니다.`, st, vars());
      }
      st.row = -1; st.fail = false;
      rec.push(8, `16가지 중 성공한 경우는 첫 줄을 ${st.best.join('번, ')}번 돌린 경우뿐이고, 반환값은 ${min}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 72, X0 = 60, Y0 = 34;
      let o = `<text class="cap" x="4" y="18">${s.row < 0 ? '처음 상태' : s.row === 0 ? '첫 줄을 돌린 뒤' : '둘째 줄까지 돌린 뒤'}</text>`;
      for (let r = 0; r < n; r++) {
        o += `<text class="cap" x="4" y="${Y0 + r * S + S / 2}">${r + 1}행</text>`;
        for (let c = 0; c < n; c++) {
          const v = s.row < 0 ? G[r][c] : s.h[r][c], x = X0 + c * S, y = Y0 + r * S;
          const cls = s.row >= 1 && r === n - 1 && s.fail && v !== 0 ? 'trybad2' : v === 0 ? 'path' : s.row === 0 && r === 0 && s.rot[0][c] ? 'cur' : '';
          o += `<g class="ac ${cls}"><rect x="${x + 3}" y="${y + 3}" width="${S - 6}" height="${S - 6}" rx="12"/><text x="${x + S / 2}" y="${y + S / 2 + 2}" text-anchor="middle" style="font-size:24px">${ARW[v]}</text><text x="${x + S / 2}" y="${y + S - 14}" text-anchor="middle" style="font-size:12px">${HR[v]}</text></g>`;
          if (s.row >= r) o += `<text class="cn" x="${x + S - 10}" y="${y + 20}" text-anchor="end">${s.rot[r][c]}번</text>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + n * S + 260} ${Y0 + n * S + 8}" role="img" aria-label="시계 행렬">${o}</svg>`;
    },
  };
}

// ───────── 블록 이동하기 ─────────
{
  const B = [[0, 0, 1, 1, 1], [0, 0, 0, 0, 1], [1, 1, 0, 0, 1], [1, 1, 1, 0, 0], [1, 1, 1, 0, 0]], n = B.length;
  const nm = ([x, y, t]) => t === 0 ? `(${x + 1},${y + 1})-(${x + 1},${y + 2}) 가로` : `(${x + 1},${y + 1})-(${x + 2},${y + 1}) 세로`;

  SIMS['Solution_블록이동하기'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/60063',
    summary: `N×N 지도에서 두 칸짜리 로봇을 (1,1)-(1,2) 가로 상태에서 출발시켜, 한 칸이라도 (N,N)에 닿게 하는 최소 시간을 구합니다. 한 칸 이동과 90도 회전이 각각 1초이고, 회전할 때는 쓸고 지나가는 대각선 칸도 비어 있어야 합니다.`,
    idea: `로봇 상태를 (왼쪽 또는 위쪽 칸의 위치, 가로/세로)로 나타내고 BFS로 퍼뜨립니다. 가로 상태는 위·아래로, 세로 상태는 왼쪽·오른쪽으로 회전할 수 있고, 회전 축을 어느 칸으로 하느냐에 따라 새 상태가 두 개씩 생깁니다. 목적지에 닿는 상태를 큐에 넣는 순간 그 시간이 답입니다.`,
    call: `new Solution_블록이동하기().solution(new int[][]{${B.map(r => `{${r.join(', ')}}`).join(', ')}})`,
    input: `board = [${B.map(r => `[${r.join(', ')}]`).join(',\n         ')}]`,
    output: '7',
    inputNote: `좁은 길이 두 번 꺾여 있어서, 오른쪽 아래까지 가려면 가로 → 세로 → 가로로 회전해야 합니다.`,
    ranges: [[14, 47], [75, 87]],
    legend: [['cur', '지금 꺼낸 로봇'], ['fresh', '이번에 큐에 넣은 상태'], ['vis', '이미 방문한 상태'], ['path', '최단 경로']],
    gen() {
      const K = (x, y, t) => `${x},${y},${t}`, vis = new Map(), q = [[0, 0, 0, 0]];
      vis.set(K(0, 0, 0), null);
      const st = { cur: null, added: [], seen: [[0, 0, 0]], path: [], step: -1 };
      const rec = recorder();
      const vars = () => [['큐', q.length ? q.map(s => `${s[2] ? '세로' : '가로'}(${s[0] + 1},${s[1] + 1})`).join(' ') : '비어 있음'], ['시간', st.cur ? st.cur[3] : 0]];
      rec.push(20, `처음 로봇은 ${nm([0, 0, 0])} 상태로 큐에 들어갑니다.`, st, vars());
      const dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];
      let ans = -1, endLine = 26, goal = null;
      const off = (cur, x, y, t, how) => { if (vis.has(K(x, y, t))) return; vis.set(K(x, y, t), cur); q.push([x, y, t, cur[3] + 1]); st.added.push([x, y, t, how]); st.seen.push([x, y, t]); };
      while (q.length) {
        const cur = q.shift(), [x, y, t, c] = cur; st.cur = cur; st.added = [];
        let done = false, ln;
        if (t === 0) {
          for (let i = 0; i < 4 && !done; i++) { const nx = x + dx[i], ny = y + dy[i]; if (nx >= n || nx < 0 || ny >= n - 1 || ny < 0 || vis.has(K(nx, ny, 0)) || B[nx][ny] || B[nx][ny + 1]) continue; off(cur, nx, ny, 0, '이동'); if (nx === n - 1 && ny === n - 2) { done = true; goal = [nx, ny, 0]; } }
          ln = done ? 26 : 25;
          if (!done && !(x <= 0 || B[x - 1][y] || B[x - 1][y + 1])) { off(cur, x - 1, y, 1, '위로 회전'); off(cur, x - 1, y + 1, 1, '위로 회전'); ln = 29; }
          if (!done && !(x >= n - 1 || B[x + 1][y] || B[x + 1][y + 1])) { off(cur, x, y, 1, '아래로 회전'); off(cur, x, y + 1, 1, '아래로 회전'); ln = 30; if (x + 1 === n - 1 && y + 1 === n - 1) { done = true; ln = 31; goal = [x, y + 1, 1]; } }
        } else {
          for (let i = 0; i < 4 && !done; i++) { const nx = x + dx[i], ny = y + dy[i]; if (nx >= n - 1 || nx < 0 || ny >= n || ny < 0 || vis.has(K(nx, ny, 1)) || B[nx][ny] || B[nx + 1][ny]) continue; off(cur, nx, ny, 1, '이동'); if (nx === n - 2 && ny === n - 1) { done = true; goal = [nx, ny, 1]; } }
          ln = done ? 36 : 35;
          if (!done && !(y <= 0 || B[x][y - 1] || B[x + 1][y - 1])) { off(cur, x, y - 1, 0, '왼쪽으로 회전'); off(cur, x + 1, y - 1, 0, '왼쪽으로 회전'); ln = 39; }
          if (!done && !(y >= n - 1 || B[x][y + 1] || B[x + 1][y + 1])) { off(cur, x, y, 0, '오른쪽으로 회전'); off(cur, x + 1, y, 0, '오른쪽으로 회전'); ln = 40; if (x + 1 === n - 1 && y + 1 === n - 1) { done = true; ln = 41; goal = [x + 1, y, 0]; } }
        }
        const addTxt = st.added.length ? st.added.map(a => `${a[3]} → ${nm(a)}`).join(', ') : '새로 갈 수 있는 상태가 없습니다';
        rec.push(ln, `${c}초: ${nm(cur)} 꺼냄. ${addTxt}${done ? `. 목적지에 닿았으니 ${c + 1}초가 답입니다.` : '.'}`, st, vars());
        if (done) { ans = c + 1; endLine = ln; break; }
      }
      const path = []; for (let s = [...goal, ans]; s; s = vis.get(K(s[0], s[1], s[2]))) path.unshift(s);
      st.cur = null; st.added = [];
      path.forEach((p, k) => { st.path = path.slice(0, k + 1); st.step = k; rec.push(46, k === 0 ? `찾은 최단 경로를 처음부터 따라가 봅니다. 0초: ${nm(p)}` : `${k}초: ${nm(p)}`, st, vars()); });
      rec.push(14, `반환값 ${ans}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 56, O = 6;
      let o = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        o += `<g class="ac ${B[r][c] ? 'wall' : ''}"><rect x="${O + c * S + 1.5}" y="${O + r * S + 1.5}" width="${S - 3}" height="${S - 3}" rx="6"/></g>`;
        if (r === n - 1 && c === n - 1) o += `<text class="cn" x="${O + c * S + S / 2}" y="${O + r * S + S - 8}" text-anchor="middle">도착</text>`;
      }
      const bot = ([x, y, t], cls, pad, label = '') => {
        const w = t === 0 ? 2 * S : S, h = t === 0 ? S : 2 * S, X = O + y * S + pad, Y = O + x * S + pad;
        return `<g class="ac ${cls}"><rect x="${X}" y="${Y}" width="${w - 2 * pad}" height="${h - 2 * pad}" rx="${S / 2 - pad}"/>${label ? `<text x="${X + (w - 2 * pad) / 2}" y="${Y + (h - 2 * pad) / 2 + 5}" text-anchor="middle">${label}</text>` : ''}</g>`;
      };
      if (s.step >= 0) {
        s.path.forEach((p, k) => { if (k < s.path.length - 1) o += bot(p, 'pathsoft', 12); });
        o += bot(s.path[s.path.length - 1], 'path', 8, `${s.step}초`);
      } else {
        s.seen.forEach(p => { if (!s.added.some(a => a[0] === p[0] && a[1] === p[1] && a[2] === p[2])) o += bot(p, 'vis', 14); });
        s.added.forEach(p => { o += bot(p, 'fresh', 10); });
        if (s.cur) o += bot(s.cur, 'cur', 8, `${s.cur[3]}초`);
      }
      return `<svg class="anim-svg" viewBox="0 0 ${2 * O + n * S} ${2 * O + n * S}" role="img" aria-label="로봇 지도">${o}</svg>`;
    },
  };
}

// ───────── 광고 삽입 ─────────
{
  const PLAY = 12, ADV = 4, LOGS = [[1, 6], [3, 9], [5, 11], [7, 10]];
  const T = s => `00:00:${String(s).padStart(2, '0')}`;

  SIMS['Solution_광고삽입'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/72414',
    summary: `동영상 길이, 광고 길이, 시청자들의 재생 구간 기록이 주어질 때, 광고 구간 동안 시청자들의 누적 재생 시간이 가장 큰 광고 시작 시각(같으면 가장 빠른 시각)을 구합니다.`,
    idea: `시간을 초 단위 칸으로 보고, 재생 시작 칸에 +1, 끝 칸에 -1을 적은 뒤 누적합을 내면 칸마다 시청자 수가 나옵니다. 광고 길이만큼의 창을 한 칸씩 밀면서 빠지는 칸을 빼고 들어오는 칸을 더하면 모든 시작 시각의 누적 재생 시간을 한 번씩만 계산하면 됩니다.`,
    call: `new Solution_광고삽입().solution("${T(PLAY)}", "${T(ADV)}", new String[]{${LOGS.map(([a, b]) => `"${T(a)}-${T(b)}"`).join(', ')}})`,
    input: `play_time = "${T(PLAY)}"\nadv_time = "${T(ADV)}"\nlogs = [${LOGS.map(([a, b]) => `"${T(a)}-${T(b)}"`).join(',\n        ')}]`,
    output: T(5),
    inputNote: `동영상 12초, 광고 4초. 재생 기록 4개가 5~10초 부근에서 겹칩니다.`,
    ranges: [[21, 44]],
    legend: [['fresh', '지금 보는 기록 · 칸'], ['cur', '광고 창'], ['path', '지금까지 가장 좋은 창']],
    gen() {
      const count = Array(PLAY + 1).fill(0);
      const st = { count, phase: 'diff', log: -1, win: -1, best: -1, sum: 0, max: 0, out: -1, inn: -1 };
      const rec = recorder();
      const vars = () => [['sum', st.phase === 'slide' || st.phase === 'end' ? st.sum : '-'], ['max', st.phase === 'slide' || st.phase === 'end' ? st.max : '-'], ['start', st.best >= 0 ? st.best : '-']];
      rec.push(22, `0~12초 칸을 만듭니다. count[t]는 t초부터 1초 동안 보고 있던 시청자 수가 됩니다.`, st, vars());
      LOGS.forEach(([a, b], k) => { st.log = k; count[a] += 1; count[b] -= 1; rec.push(25, `${k + 1}번 기록 ${a}~${b}초: count[${a}]에 +1, count[${b}]에 -1을 적습니다.`, st, vars()); });
      st.log = -1;
      for (let i = 1; i <= PLAY; i++) count[i] += count[i - 1];
      st.phase = 'prefix';
      rec.push(28, `앞에서부터 누적합을 내면 칸마다 시청자 수가 됩니다: ${count.join(' ')}.`, st, vars());
      st.phase = 'slide'; st.win = 0; st.sum = count.slice(0, ADV).reduce((x, y) => x + y, 0); st.max = st.sum; st.best = 0;
      rec.push(33, `처음 창(0~${ADV - 1}초)의 합은 ${count.slice(0, ADV).join(' + ')} = ${st.sum}입니다. 일단 이것이 최대입니다.`, st, vars());
      for (let i = 1; i + ADV - 1 <= PLAY; i++) {
        st.win = i; st.out = i - 1; st.inn = i + ADV - 1;
        const prev = st.sum; st.sum = prev - count[i - 1] + count[i + ADV - 1];
        const up = st.sum > st.max;
        if (up) { st.max = st.sum; st.best = i; }
        rec.push(up ? 40 : 37, `시작 ${i}초: ${prev} - ${count[i - 1]}(${i - 1}초) + ${count[i + ADV - 1]}(${i + ADV - 1}초) = ${st.sum}. ${up ? `최대를 넘어서 start = ${i}로 바꿉니다.` : `최대 ${st.max}보다 크지 않아 그대로 둡니다.`}`, st, vars());
      }
      st.phase = 'end'; st.win = st.best; st.out = st.inn = -1;
      rec.push(43, `가장 좋은 시작은 ${st.best}초(누적 ${st.max}초)이고, 반환값 "${T(st.best)}"이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 40, LX = 54, Y0 = 26, RH = 22;
      let o = '';
      for (let t = 0; t <= PLAY; t++) o += `<text class="cn" x="${LX + t * S + S / 2}" y="16" text-anchor="middle">${t}</text>`;
      LOGS.forEach(([a, b], k) => {
        const y = Y0 + k * RH;
        o += `<text class="cap" x="4" y="${y + 14}" style="font-size:12px">${k + 1}번</text>`;
        o += `<g class="ac ${s.log === k ? 'fresh' : 'vis'}"><rect x="${LX + a * S + 3}" y="${y + 3}" width="${(b - a) * S - 6}" height="${RH - 6}" rx="8"/></g>`;
      });
      const y = Y0 + LOGS.length * RH + 16;
      o += `<text class="cap" x="4" y="${y + 25}">count</text>`;
      const lo = s.win, hi = s.win + ADV - 1;
      for (let t = 0; t <= PLAY; t++) {
        const inWin = s.win >= 0 && t >= lo && t <= hi, inBest = s.best >= 0 && t >= s.best && t < s.best + ADV;
        const cls = s.phase === 'diff' ? (s.log >= 0 && (LOGS[s.log][0] === t || LOGS[s.log][1] === t) ? 'fresh' : '') : s.phase === 'end' ? (inBest ? 'path' : '') : inWin ? 'cur' : inBest ? 'pathsoft' : t === s.out ? 'dead' : '';
        const v = s.count[t];
        o += `<g class="ac ${cls}"><rect x="${LX + t * S + 1.5}" y="${y}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${LX + t * S + S / 2}" y="${y + S / 2 + 3}" text-anchor="middle">${s.phase === 'diff' && v > 0 ? '+' + v : v}</text></g>`;
      }
      if (s.win >= 0) o += `<text class="cap" x="${LX + lo * S}" y="${y + S + 22}">${s.phase === 'end' ? '광고 위치' : '광고 창'} ${lo}~${hi + 1}초 · 합 ${s.phase === 'end' ? s.max : s.sum}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${LX + (PLAY + 1) * S + 6} ${y + S + 32}" role="img" aria-label="재생 기록과 시청자 수">${o}</svg>`;
    },
  };
}

// ───────── 카드 짝 맞추기 ─────────
{
  const B0 = [[1, 0, 0, 0], [0, 2, 0, 0], [0, 0, 0, 1], [2, 0, 0, 0]], R0 = 0, C0 = 3;
  const dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];
  const P = ([r, c]) => `(${r},${c})`;
  // 풀이와 같은 순서로 DFS를 돌리며, min이 줄어든 순간의 경로를 기록한다
  function solve() {
    const B = B0.map(r => [...r]), vis = new Map(), path = [], imp = [];
    let all = 0, cnt = 0, min = Infinity, calls = 0;
    B.flat().forEach(v => { if (v) { all |= 1 << (v - 1); cnt++; } });
    const V = (r, c, b) => vis.get(`${r},${c},${b}`) ?? Infinity;
    const ctrl = (r, c, i) => { let nr = r, nc = c; for (;;) { nr += dx[i]; nc += dy[i]; if (nr < 0 || nc < 0 || nr >= 4 || nc >= 4) { nr -= dx[i]; nc -= dy[i]; break; } if (B[nr][nc]) break; } return [nr, nc]; };
    const match = (r, c) => {
      const card = B[r][c], seen = new Set([`${r},${c}`]), q = [[r, c, 0]];
      while (q.length) {
        const cur = q.shift();
        const nexts = [...[0, 1, 2, 3].map(i => [dx[i] + cur[0], dy[i] + cur[1]]).filter(([a, b]) => a >= 0 && b >= 0 && a < 4 && b < 4), ...[0, 1, 2, 3].map(i => ctrl(cur[0], cur[1], i))];
        for (const [nr, nc] of nexts) { if (seen.has(`${nr},${nc}`)) continue; if (B[nr][nc] === card) return { goal: [nr, nc], move: cur[2] + 1, card }; q.push([nr, nc, cur[2] + 1]); seen.add(`${nr},${nc}`); }
      }
    };
    const f = (bit, r, c, move) => {
      calls++;
      if (bit === all) { if (move < min) { min = move; imp.push({ min, path: path.map(p => ({ ...p })) }); } return; }
      if (V(r, c, bit) <= move) return;
      vis.set(`${r},${c},${bit}`, move);
      if (B[r][c]) {
        const p = match(r, c); B[r][c] = 0; B[p.goal[0]][p.goal[1]] = 0;
        path.push({ t: 'm', from: [r, c], to: p.goal, k: p.move, card: p.card }); f(bit | (1 << (p.card - 1)), p.goal[0], p.goal[1], move + p.move); path.pop();
        B[r][c] = p.card; B[p.goal[0]][p.goal[1]] = p.card;
      }
      for (let i = 0; i < 4; i++) { const nr = dx[i] + r, nc = dy[i] + c; if (nr < 0 || nc < 0 || nr >= 4 || nc >= 4 || V(nr, nc, bit) <= move + 1) continue; path.push({ t: 'a', from: [r, c], to: [nr, nc] }); f(bit, nr, nc, move + 1); path.pop(); }
      for (let i = 0; i < 4; i++) { const [nr, nc] = ctrl(r, c, i); if (V(nr, nc, bit) <= move + 1) continue; path.push({ t: 'c', from: [r, c], to: [nr, nc] }); f(bit, nr, nc, move + 1); path.pop(); }
    };
    f(0, R0, C0, 0);
    return { cnt, min, calls, imp };
  }
  const desc = p => p.t === 'a' ? `방향키 ${P(p.to)}` : p.t === 'c' ? `Ctrl+방향키 ${P(p.to)}` : `${p.card}번 카드 뒤집고 짝 ${P(p.to)}까지 ${p.k}번 이동`;
  const cost = p => p.t === 'm' ? p.k : 1;

  SIMS['Solution_카드짝맞추기'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/72415',
    summary: `4×4 판에 같은 그림 카드가 두 장씩 있습니다. 커서를 방향키(1칸) 또는 Ctrl+방향키(그 방향의 가장 가까운 카드나 끝 칸)로 움직이고 Enter로 뒤집어 짝을 맞출 때, 모든 카드를 없애는 최소 키 조작 수를 구합니다.`,
    idea: `Enter는 카드마다 한 번씩이라 횟수가 정해져 있으니 이동 횟수만 줄이면 됩니다. (커서 위치, 지금까지 없앤 그림의 비트마스크) 상태로 DFS를 하며 더 적은 이동으로 같은 상태에 온 적이 있으면 되돌아갑니다. 커서가 카드 위에 있으면 그 카드를 뒤집고 BFS로 짝까지 가장 빠른 이동 수를 구해 한 번에 없앱니다.`,
    call: `new Solution_카드짝맞추기().solution(new int[][]{${B0.map(r => `{${r.join(', ')}}`).join(', ')}}, ${R0}, ${C0})`,
    input: `board = [${B0.map(r => `[${r.join(', ')}]`).join(',\n         ')}]\nr = ${R0}\nc = ${C0}`,
    output: '10',
    inputNote: `카드 두 쌍(1번, 2번)에 커서는 오른쪽 위 (0,3)에서 시작합니다. DFS가 여러 순서를 시도하며 더 짧은 경로를 찾을 때마다 min이 줄어듭니다.`,
    ranges: [[11, 68]],
    legend: [['cur', '커서'], ['blank', '빈 칸 (없앤 카드 포함)'], ['try', '방향키 이동 (점선은 Ctrl)'], ['tree', '카드를 뒤집고 짝까지 이동']],
    gen() {
      const { cnt, min, calls, imp } = solve();
      const st = { board: B0.map(r => [...r]), cur: [R0, C0], path: [], hl: -1, start: [R0, C0] };
      const rec = recorder();
      let shownMin = '∞', moved = 0;
      const vars = () => [['min', shownMin], ['이동', moved]];
      rec.push(23, `카드는 ${cnt}장이라 Enter는 ${cnt}번으로 정해져 있습니다. 이제 이동 횟수의 최솟값만 찾으면 됩니다.`, st, vars());
      imp.forEach((it, k) => {
        st.path = it.path; st.hl = -1; shownMin = it.min;
        rec.push(33, `${k === 0 ? '처음으로' : '더 짧은 경로를'} 찾아 모든 카드를 없앴습니다: ${it.path.map(desc).join(' → ')}. 이동 ${it.path.map(cost).join(' + ')} = ${it.min}번이라 min = ${it.min}입니다.`, st, vars());
      });
      const best = imp[imp.length - 1].path;
      st.path = best;
      best.forEach((p, k) => {
        st.hl = k; st.cur = p.to; moved += cost(p);
        if (p.t === 'm') { st.board[p.from[0]][p.from[1]] = 0; st.board[p.to[0]][p.to[1]] = 0; }
        rec.push(p.t === 'm' ? 42 : p.t === 'a' ? 51 : 67, `최단 경로 ${k + 1}단계: ${desc(p)}${p.t === 'm' ? `. 두 장이 같아서 사라집니다` : ''}. 지금까지 이동 ${moved}번.`, st, vars());
      });
      st.hl = -1;
      rec.push(28, `DFS는 ${calls}번 호출되었고, 최소 이동은 ${min}번입니다. 이동 ${min} + Enter ${cnt} = ${min + cnt}가 반환값이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 70, O = 8, ctr = ([r, c]) => [O + c * S + S / 2, O + r * S + S / 2];
      let o = `<defs><marker id="karr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead hi"/></marker><marker id="karr2" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead"/></marker></defs>`;
      const board = s.hl < 0 ? B0 : s.board, cur = s.hl < 0 && s.path.length ? [R0, C0] : s.cur;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const v = board[r][c], isCur = cur[0] === r && cur[1] === c;
        o += `<g class="ac ${isCur ? 'cur' : v ? '' : 'blank'}"><rect x="${O + c * S + 2}" y="${O + r * S + 2}" width="${S - 4}" height="${S - 4}" rx="8"/><text x="${O + c * S + S / 2}" y="${O + r * S + S / 2 + 5}" text-anchor="middle">${v || ''}</text></g>`;
      }
      s.path.forEach((p, k) => {
        if (s.hl >= 0 && k > s.hl) return;
        const [x1, y1] = ctr(p.from), [x2, y2] = ctr(p.to), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        const off = p.t === 'm' ? 6 : 0;
        o += `<g class="ae ${p.t === 'm' ? 'tree' : 'try'}${p.t === 'c' ? ' shaft' : ''}${s.hl >= 0 && k < s.hl ? ' faded' : ''}"><line x1="${x1 + ux * 16 - uy * off}" y1="${y1 + uy * 16 + ux * off}" x2="${x2 - ux * 18 - uy * off}" y2="${y2 - uy * 18 + ux * off}" marker-end="url(#${p.t === 'm' ? 'karr2' : 'karr'})"/></g>`;
        if (p.t === 'm') o += `<text class="cn" x="${(x1 + x2) / 2 - uy * 18}" y="${(y1 + y2) / 2 + ux * 18 + 4}" text-anchor="middle">+${p.k}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${2 * O + 4 * S} ${2 * O + 4 * S}" role="img" aria-label="카드 판과 커서 경로">${o}</svg>`;
    },
  };
}

// ───────── 양과 늑대 ─────────
{
  const INFO = [0, 1, 0, 1, 0, 1, 0], EDGES = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [5, 6]], n = INFO.length;
  const POS = [[250, 40], [160, 110], [340, 110], [160, 180], [340, 180], [160, 250], [160, 320]];
  const KIND = i => INFO[i] ? '늑대' : '양';
  const setTxt = bit => [...Array(n).keys()].filter(i => bit & (1 << i)).join(', ');

  SIMS['Solution_양과늑대'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/92343',
    summary: `이진 트리의 노드마다 양이나 늑대가 한 마리 있습니다. 루트에서 출발해 노드를 방문하면 그곳의 동물이 따라오는데, 늑대 수가 양 수 이상이 되면 양이 모두 잡아먹힙니다. 모을 수 있는 양의 최대 수를 구합니다.`,
    idea: `지금까지 방문한 노드 집합을 비트마스크로 나타냅니다. 집합에 부모가 들어 있고 자신은 아직 없는 노드라면 언제든 갈 수 있으므로, 그런 노드를 하나씩 더해 가며 DFS를 합니다. 늑대가 양 이상이 되면 멈추고, 이미 본 집합이면 다시 보지 않습니다.`,
    call: `new Solution_양과늑대().solution(new int[]{${INFO.join(', ')}}, new int[][]{${EDGES.map(e => `{${e.join(', ')}}`).join(', ')}})`,
    input: `info = [${INFO.join(', ')}]\nedges = [${EDGES.map(e => `[${e.join(', ')}]`).join(', ')}]`,
    output: '3',
    inputNote: `양은 0, 2, 4, 6번에 있습니다. 6번 양은 늑대 세 마리(1, 3, 5번) 밑에 있어서 데려올 수 없습니다.`,
    ranges: [[7, 32]],
    legend: [['done', '모은 노드'], ['path', '이번에 데려온 노드'], ['curn', '가 봤지만 버린 노드'], ['front', '다음에 갈 수 있는 노드']],
    gen() {
      const seen = new Set(), st = { bit: 1, cur: 0, bad: false, sheep: 1, wolf: 0 };
      const rec = recorder();
      let max = 0;
      const vars = () => [['방문 집합', `{${setTxt(st.bit)}}`], ['양 / 늑대', `${st.sheep} / ${st.wolf}`], ['max', max]];
      const f = (bit, sheep, wolf, cur) => {
        Object.assign(st, { bit, cur, sheep, wolf, bad: false });
        if (sheep <= wolf) { st.bad = true; rec.push(17, `${cur}번 늑대까지 가면 양 ${sheep}, 늑대 ${wolf}라 양이 잡아먹힙니다. 이 길은 버립니다.`, st, vars()); return; }
        if (seen.has(bit)) { st.bad = true; rec.push(17, `{${setTxt(bit)}} 집합은 이미 다른 순서로 와 본 적이 있어서 다시 보지 않습니다.`, st, vars()); return; }
        max = Math.max(max, sheep); seen.add(bit);
        rec.push(18, cur === 0 ? `루트 0번에서 양 1마리로 시작합니다.` : `${cur}번 ${KIND(cur)}를 데려와 양 ${sheep}, 늑대 ${wolf}입니다. max = ${max}.`, st, vars());
        for (const [p, c] of EDGES) {
          if (bit & (1 << c) || !(bit & (1 << p))) continue;
          const nb = bit | (1 << c);
          INFO[c] === 0 ? f(nb, sheep + 1, wolf, c) : f(nb, sheep, wolf + 1, c);
        }
      };
      f(1, 1, 0, 0);
      Object.assign(st, { bit: 0, cur: -1, bad: false, sheep: 0, wolf: 0 });
      rec.push(13, `모든 경우를 확인했습니다. 양은 최대 ${max}마리이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, has = i => (s.bit & (1 << i)) !== 0;
      const front = i => !has(i) && EDGES.some(([p, c]) => c === i && has(p));
      const svg = graphSvg(POS, EDGES.map(([u, v]) => ({ u, v, cls: has(u) && has(v) && !(s.bad && v === s.cur) ? 'tree' : '' })), i => ({ label: `${i}`, cls: i === s.cur ? (s.bad ? 'cmp' : 'goal') : has(i) ? 'done' : front(i) ? 'front' : '' }), 350);
      const side = POS.map(([x, y], i) => `<text class="cap" x="${x + 28}" y="${y + 5}" style="font-size:13px${INFO[i] ? ';fill:var(--bad)' : ''}">${KIND(i)}</text>`).join('');
      return svg.replace('</svg>', `${side}</svg>`);
    },
  };
}

// ───────── 등대 ─────────
{
  const N = 8, LH = [[1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [6, 8]];
  const POS = [[40, 150], [115, 150], [190, 150], [190, 250], [265, 150], [340, 150], [420, 80], [420, 220]];

  SIMS['Solution_등대'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/133500',
    summary: `등대 n개가 n-1개의 뱃길로 이어진 트리입니다. 모든 뱃길의 양 끝 중 적어도 하나는 켜져 있도록 할 때, 켜 두어야 하는 등대의 최소 개수를 구합니다.`,
    idea: `잎(연결이 하나뿐인 등대)은 끄고 그 이웃을 켜는 것이 항상 손해가 아닙니다. 잎부터 큐에 넣고 하나씩 떼어 내며, 꺼진 등대의 이웃은 켜고 이웃의 남은 연결 수를 줄입니다. 연결이 하나만 남은 이웃은 새 잎이 되어 큐에 들어갑니다. 마지막에 양쪽이 모두 꺼진 뱃길이 남으면 하나를 더 켭니다.`,
    call: `new Solution_등대().solution(${N}, new int[][]{${LH.map(e => `{${e.join(', ')}}`).join(', ')}})`,
    input: `n = ${N}\nlighthouse = [${LH.map(e => `[${e.join(', ')}]`).join(', ')}]`,
    output: '3',
    inputNote: `1-2-3-5-6으로 이어진 길에 4번, 7번, 8번 잎이 붙어 있습니다. 2, 3, 6번을 켜면 모든 뱃길이 안전합니다.`,
    ranges: [[26, 58]],
    legend: [['path', '켜진 등대'], ['cur', '지금 떼어 내는 등대'], ['front', '큐에 있는 등대 (위 숫자 = 남은 연결)']],
    gen() {
      const nx = Array.from({ length: N }, () => []), link = Array(N).fill(0), light = Array(N).fill(false), vis = Array(N).fill(false), done = Array(N).fill(false);
      for (const [a, b] of LH) { nx[a - 1].push(b - 1); link[a - 1]++; nx[b - 1].push(a - 1); link[b - 1]++; }
      const q = [], st = { link, light, vis, done, cur: -1, q };
      const rec = recorder();
      const vars = () => [['큐', q.length ? q.map(i => i + 1).join(' ') : '비어 있음'], ['켜진 등대', light.map((l, i) => l ? i + 1 : 0).filter(Boolean).join(', ') || '없음']];
      for (let i = 0; i < N; i++) if (link[i] === 1) { q.push(i); vis[i] = true; }
      rec.push(30, `연결이 하나뿐인 잎 ${q.map(i => i + 1).join(', ')}번을 큐에 넣습니다. 처음에는 모든 등대가 꺼져 있습니다.`, st, vars());
      while (q.length) {
        const u = q.shift(); st.cur = u;
        const changed = [], fresh = [];
        for (const v of nx[u]) {
          if (vis[v]) continue;
          const was = light[v]; light[v] = light[v] || !light[u]; if (!was && light[v]) changed.push(v + 1);
          link[v]--; if (link[v] === 1) { q.push(v); vis[v] = true; fresh.push(v + 1); }
        }
        const nb = nx[u].filter(v => !done[v]).map(v => v + 1);
        rec.push(38, `${u + 1}번(${light[u] ? '켜짐' : '꺼짐'})을 떼어 냅니다. ${changed.length ? `꺼진 등대 옆이라 ${changed.join(', ')}번을 켭니다. ` : light[u] ? `${u + 1}번이 켜져 있어 이웃은 켤 필요가 없습니다. ` : nb.length ? `이웃 ${nb.join(', ')}번은 이미 켜져 있습니다. ` : '남은 이웃이 없습니다. '}${fresh.length ? `연결이 하나 남은 ${fresh.join(', ')}번이 새 잎이 되어 큐에 들어갑니다.` : ''}`, st, vars());
        done[u] = true;
      }
      st.cur = -1;
      const cnt = light.filter(Boolean).length, extra = LH.filter(([a, b]) => !light[a - 1] && !light[b - 1]).length;
      rec.push(56, `켜진 등대는 ${cnt}개이고, 양쪽이 모두 꺼진 뱃길은 ${extra}개라 더 켤 필요가 없습니다. 반환값 ${cnt + extra}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, LH.map(([a, b]) => ({ u: a - 1, v: b - 1, cls: s.light[a - 1] || s.light[b - 1] ? 'tree' : '' })), i => ({
        label: `${i + 1}`,
        cls: i === s.cur ? 'cur' : s.light[i] ? 'goal' : s.q.includes(i) ? 'front' : s.done[i] ? 'faded' : '',
        badge: s.done[i] || i === s.cur ? null : `${s.link[i]}`,
      }), 300);
    },
  };
}

// ───────── 제곱 개수 배열 ─────────
{
  const ARR = [3, 2, 4, 1], L = 2, R = 3;
  const BRR = ARR.flatMap(v => Array(v).fill(v));

  SIMS['Solution_제곱개수배열'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/468380',
    summary: `arr의 각 수 v를 v개씩 이어 붙여 brr를 만듭니다. brr의 l~r번째 원소 합 K와, 같은 길이의 부분 배열 중 합이 K인 것의 개수 C를 구합니다.`,
    idea: `brr를 실제로 만들지 않고 누적 개수(sum)에 이분 탐색해 위치가 어느 덩어리에 있는지 찾습니다. 창을 한 칸 밀 때 합은 (오른쪽 끝 값 - 왼쪽 끝 값)만큼 바뀌므로, 양 끝이 덩어리 경계를 넘기 전까지는 합이 등차수열입니다. 그래서 경계까지 한 번에 건너뛰며 그 사이에 K가 나오는지만 계산합니다.`,
    call: `new Solution_제곱개수배열().solution(new int[]{${ARR.join(', ')}}, ${L}L, ${R}L)`,
    input: `arr = [${ARR.join(', ')}]\nl = ${L}\nr = ${R}`,
    output: '[6, 3]',
    inputNote: `brr = [${BRR.join(', ')}]. 길이 2인 창의 합은 왼쪽부터 6, 6, 5, 4, 6, 8, 8, 8, 5라 합이 6인 창은 3개입니다.`,
    ranges: [[2, 77]],
    legend: [['cur', '이번에 보는 창'], ['dep', '건너뛰는 동안 창이 지나는 칸'], ['path', '합이 K인 창']],
    gen() {
      const sum = [0]; ARR.forEach(v => sum.push(sum[sum.length - 1] + v));
      const bs = p => { let lo = 0, hi = sum.length - 1, res = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (sum[m] < p) lo = m + 1; else { res = m; hi = m - 1; } } return res; };
      const val = i => sum[i] - sum[i - 1];
      const gas = (l, r, li, ri) => { if (li === ri) return val(li) * (r - l + 1); let res = 0; for (let i = li + 1; i < ri; i++) res += val(i) * val(i); return res + val(li) * (sum[li] - l + 1) + val(ri) * (r - sum[ri - 1]); };
      const st = { win: [L, R], span: 0, hits: [] };
      const rec = recorder();
      let K = '-', C = 0;
      const vars = () => [['sum', `[${sum.join(', ')}]`], ['K', K], ['count', C]];
      const li = bs(L), ri = bs(R); K = gas(L, R, li, ri);
      rec.push(6, `누적 개수 sum에서 ${J(`l = ${L}`, '은/는')} ${li}번째 덩어리, ${J(`r = ${R}`, '은/는')} ${ri}번째 덩어리에 있습니다. 덩어리별로 (값 × 겹친 칸 수)를 더하면 K = ${K}입니다.`, st, vars());
      const range = R - L;
      let idx = 1;
      while (idx + range <= sum[sum.length - 1]) {
        const l = idx, r = idx + range, a = bs(l), b = bs(r);
        const c = Math.min(sum[a] - l + 1, sum[b] - r + 1), s = gas(l, r, a, b), s2 = gas(l + c - 1, r + c - 1, a, b);
        const sub = Math.abs(val(a) - val(b)), mx = Math.max(s, s2), mn = Math.min(s, s2);
        let add = 0, hit = [];
        if (sub === 0 && K === s) { add = c; for (let k = 0; k < c; k++) hit.push(l + k); }
        else if (sub !== 0 && mx >= K && K >= mn && (mx - K) % sub === 0 && (K - mn) % sub === 0) { add = 1; for (let k = 0; k < c; k++) if (s + k * (val(b) - val(a)) === K) hit.push(l + k); }
        C += add; st.hits.push(...hit); st.win = [l, r]; st.span = c;
        const how = c === 1 ? `바로 다음 칸에서 끝이 덩어리 경계를 넘으므로 이 창 하나만 봅니다. 합은 ${s}` : `양 끝이 경계를 넘기 전까지 ${c}칸을 한 번에 봅니다. ${val(b) === val(a) ? `양 끝 값이 같아서 합은 계속 ${s}` : `합은 ${s}에서 ${val(b) - val(a) > 0 ? '+' : ''}${val(b) - val(a)}씩 바뀌어 ${s2}까지`}`;
        rec.push(add ? (sub === 0 ? 68 : 71) : 73, `시작 ${l}번째: ${how}. ${add ? `${J(`K = ${K}`, '이/가')} 나오므로 count += ${add}.` : `${J(`K = ${K}`, '은/는')} 나오지 않습니다.`}`, st, vars());
        idx += c;
      }
      st.span = 0; st.win = null;
      rec.push(8, `창을 끝까지 밀었습니다. 반환값 [${K}, ${C}]이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, [l, r] = s.win || [0, -1];
      return arraySvg(BRR, {
        base: 1,
        caption: s.win ? `창 ${l}~${r}번째${s.span > 1 ? `, 오른쪽으로 ${s.span - 1}칸 더 밀어 봄` : ''}` : `합이 K인 창의 시작: ${s.hits.join(', ')}번째`,
        
        cls: i => { const p = i + 1; if (s.win && p >= l && p <= r) return 'cur'; if (s.win && p > r && p <= r + s.span - 1) return 'dep'; if (!s.win && s.hits.some(h => p >= h && p <= h + R - L)) return 'path'; return ''; },
        marks: s.win ? null : Object.fromEntries(s.hits.map(h => [h - 1, ['시작']])),
      });
    },
  };
}

// ───────── 사라지는 발판 ─────────
{
  const B0 = [[1, 1, 1], [1, 1, 0]], A0 = [0, 0], BL0 = [0, 2], MX = 1e6;
  const P = ([r, c]) => `(${r},${c})`;
  const res = v => v > 0 ? `A 승 · ${MX - v}번` : `B 승 · ${MX + v}번`;

  SIMS['Solution_사라지는발판'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/92345',
    summary: `A와 B가 번갈아 상하좌우로 한 칸씩 움직이고, 떠난 발판은 사라집니다. 움직일 곳이 없거나 서 있던 발판이 사라지면 집니다. 이길 수 있는 쪽은 최대한 빨리, 지는 쪽은 최대한 오래 버틸 때 두 캐릭터의 총 이동 횟수를 구합니다.`,
    idea: `모든 수를 DFS로 따라가는 미니맥스입니다. 결과를 A가 이기면 MAX - 깊이, B가 이기면 -MAX + 깊이로 나타내면, A는 이 값을 가장 크게(빨리 이기거나 오래 버팀), B는 가장 작게 고르기만 하면 됩니다. 마지막에 MAX - |값|이 총 이동 횟수입니다.`,
    call: `new Solution_사라지는발판().solution(new int[][]{${B0.map(r => `{${r.join(', ')}}`).join(', ')}}, new int[]{${A0.join(', ')}}, new int[]{${BL0.join(', ')}})`,
    input: `board = [${B0.map(r => `[${r.join(', ')}]`).join(', ')}]\naloc = [${A0.join(', ')}]\nbloc = [${BL0.join(', ')}]`,
    output: '3',
    inputNote: `발판 5개짜리 작은 판입니다. A는 (0,0), B는 (0,2)에서 시작합니다. A가 첫 수를 잘못 두면 지고, 잘 두면 3번 만에 이깁니다.`,
    ranges: [[8, 68]],
    legend: [['path', '지금 보는 상태'], ['done', '결과가 정해진 상태'], ['front', '결과를 기다리는 상태'], ['wall', '발판 없음']],
    gen() {
      const B = B0.map(r => [...r]), a = [...A0], b = [...BL0], dx = [1, -1, 0, 0], dy = [0, 0, 1, -1];
      const nodes = [], st = { nodes, cur: -1, B: B.map(r => [...r]), a: [...a], b: [...b] };
      const rec = recorder();
      const snap = id => { st.cur = id; st.B = B.map(r => [...r]); st.a = [...a]; st.b = [...b]; };
      const vars = d => [['깊이', d], ['차례', d % 2 === 0 ? 'A' : 'B']];
      const g = (d, parent, mv) => {
        const id = nodes.length, f = d % 2 === 0, loc = f ? a : b, who = f ? 'A' : 'B';
        nodes.push({ parent, d, mv, val: null }); snap(id);
        rec.push(17, mv ? `${mv}. 이제 ${who} 차례입니다.` : `A는 ${P(a)}, B는 ${P(b)}에서 시작하고 A 차례입니다.`, st, vars(d));
        const fin = (v, line, why) => { nodes[id].val = v; snap(id); rec.push(line, `${why} → ${res(v)}.`, st, vars(d)); return v; };
        if (!B[loc[0]][loc[1]]) return fin(f ? -MX + d : MX - d, f ? 25 : 27, `${who}가 서 있던 발판이 방금 사라져 ${who}가 집니다`);
        let best = f ? -MX : MX;
        for (let i = 0; i < 4; i++) {
          const nx = dx[i] + loc[0], ny = dy[i] + loc[1];
          if (nx < 0 || ny < 0 || nx >= B.length || ny >= B[0].length || !B[nx][ny]) continue;
          const from = [...loc];
          B[loc[0]][loc[1]] = 0; loc[0] = nx; loc[1] = ny;
          const r = g(d + 1, id, `${who}가 ${P(from)}에서 ${P(loc)}로 이동`);
          loc[0] -= dx[i]; loc[1] -= dy[i]; B[loc[0]][loc[1]] = 1;
          best = f ? Math.max(best, r) : Math.min(best, r);
        }
        if (best === (f ? -MX : MX)) return fin(f ? -MX + d : MX - d, f ? 45 : 64, `${who}가 움직일 칸이 없어 집니다`);
        const kids = nodes.map((n, k) => n.parent === id ? k : -1).filter(k => k >= 0);
        return fin(best, f ? 47 : 66, kids.length > 1 ? `${who}는 ${kids.map(k => res(nodes[k].val)).join(', ')} 중 ${who}에게 가장 좋은 쪽을 고릅니다` : `${who}의 수는 하나뿐입니다`);
      };
      const v = g(0, -1, null);
      st.cur = -1;
      rec.push(11, `최종 값 ${res(v)}. MAX - |값| = ${MX - Math.abs(v)}이 반환값이고, 실제 실행 결과와 같습니다.`, st, [['결과', res(v)]]);
      // 트리 배치: 잎을 왼쪽부터 놓고 부모는 자식들의 가운데
      const kids = id => nodes.map((n, k) => n.parent === id ? k : -1).filter(k => k >= 0);
      let leaf = 0; const X = [];
      const place = id => { const ks = kids(id); if (!ks.length) X[id] = leaf++; else { ks.forEach(place); X[id] = (X[ks[0]] + X[ks[ks.length - 1]]) / 2; } };
      place(0);
      rec.frames.forEach(fr => fr.s.X = X);
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 44, O = 10;
      let o = '';
      for (let r = 0; r < B0.length; r++) for (let c = 0; c < B0[0].length; c++) {
        const isA = s.a[0] === r && s.a[1] === c, isB = s.b[0] === r && s.b[1] === c;
        o += `<g class="ac ${s.B[r][c] ? '' : 'wall'}"><rect x="${O + c * S + 1.5}" y="${O + 30 + r * S + 1.5}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${O + c * S + S / 2}" y="${O + 30 + r * S + S / 2 + 5}" text-anchor="middle">${isA && isB ? 'AB' : isA ? 'A' : isB ? 'B' : ''}</text></g>`;
      }
      o += `<text class="cap" x="${O}" y="${O + 16}">${s.cur >= 0 ? '이 상태의 판' : '시작 판'}</text>`;
      const TX = 190, DX = 110, DY = 64, cx = k => TX + s.X[k] * DX, cy = k => 40 + s.nodes[k].d * DY;
      s.nodes.forEach((n, k) => { if (n.parent >= 0) o += `<g class="ae ${n.val != null ? 'tree' : ''}"><line x1="${cx(n.parent)}" y1="${cy(n.parent) + 16}" x2="${cx(k)}" y2="${cy(k) - 16}"/></g>`; });
      s.nodes.forEach((n, k) => {
        o += `<g class="an ${k === s.cur ? 'goal' : n.val != null ? 'done' : 'front'}"><circle cx="${cx(k)}" cy="${cy(k)}" r="16"/><text x="${cx(k)}" y="${cy(k) + 5}" text-anchor="middle" style="font-size:12px">${n.d % 2 === 0 ? 'A' : 'B'}</text></g>`;
        if (n.val != null) o += `<text class="cn" x="${cx(k) + 22}" y="${cy(k) + 5}" style="${n.val > 0 ? 'fill:var(--accent-ink)' : 'fill:var(--bad)'}">${res(n.val)}</text>`;
      });
      const W = TX + (Math.max(...s.X) + 1) * DX, H = 40 + (Math.max(...s.nodes.map(n => n.d)) + 1) * DY;
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(W, 520)} ${Math.max(H, 150)}" role="img" aria-label="게임 트리">${o}</svg>`;
    },
  };
}

// ───────── 등산코스 정하기 ─────────
{
  const N = 7, PATHS = [[1, 2, 4], [1, 3, 2], [2, 3, 3], [2, 4, 5], [3, 4, 6], [2, 5, 7], [4, 5, 6], [4, 6, 2], [3, 6, 4], [5, 6, 5], [5, 7, 6], [6, 7, 3]];
  const GATES = [1], SUMMITS = [7, 5];

  SIMS['Solution_등산코스정하기'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/118669',
    summary: `출입구에서 출발해 산봉우리 한 곳만 들렀다가 같은 출입구로 돌아오는 등산코스 중, 쉬지 않고 걷는 가장 긴 구간(intensity)이 가장 작은 코스의 산봉우리 번호와 intensity를 구합니다.`,
    idea: `돌아오는 길은 올라간 길을 되짚으면 되므로 편도만 보면 됩니다. 다익스트라를 거리의 합 대신 "지나온 등산로 중 최댓값"으로 바꿔, 모든 출입구를 한꺼번에 시작점으로 넣고 돌립니다. 산봉우리에 닿으면 거기서 더 나아가지 않고, 끝나면 산봉우리 중 값이 가장 작은 곳(같으면 번호가 작은 곳)을 고릅니다.`,
    call: `new Solution_등산코스정하기().solution(${N}, new int[][]{${PATHS.map(p => `{${p.join(', ')}}`).join(', ')}}, new int[]{${GATES.join(', ')}}, new int[]{${SUMMITS.join(', ')}})`,
    input: `n = ${N}\npaths = [${PATHS.map(p => `[${p.join(', ')}]`).join(', ')}]\ngates = [${GATES.join(', ')}]\nsummits = [${SUMMITS.join(', ')}]`,
    output: '[7, 4]',
    inputNote: `출입구는 1번, 산봉우리는 5번과 7번입니다. 1 → 3 → 6 → 7로 가면 가장 긴 구간이 4시간이라 5번보다 7번이 낫습니다.`,
    ranges: [[19, 58]],
    legend: [['curn', '지금 꺼낸 지점'], ['done', '처리한 지점'], ['front', '큐에 있는 지점 (위 숫자 = 지금까지의 intensity)'], ['path', '산봉우리']],
    gen() {
      const adj = Array.from({ length: N }, () => []);
      PATHS.forEach(([a, b, w], k) => { adj[a - 1].push([b - 1, w, k]); adj[b - 1].push([a - 1, w, k]); });
      const cost = Array(N).fill(Infinity), goal = new Set(SUMMITS.map(s => s - 1)), pq = [], from = Array(N).fill(-1);
      const st = { cost, cur: -1, done: [], tryE: [], from, best: null };
      const rec = recorder();
      const fmt = v => v === Infinity ? '∞' : v;
      const vars = () => [['pq', pq.length ? [...pq].sort((a, b) => a[1] - b[1] || a[0] - b[0]).map(([g, i]) => `${g + 1}(${i})`).join(' ') : '비어 있음'], ['cost', cost.map(fmt).join(' ')]];
      GATES.forEach(g => { pq.push([g - 1, 0]); cost[g - 1] = 0; });
      rec.push(30, `출입구 ${GATES.join(', ')}번을 intensity 0으로 큐에 넣습니다. 산봉우리 ${SUMMITS.join(', ')}번에 닿으면 더 나아가지 않습니다.`, st, vars());
      while (pq.length) {
        pq.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
        const [u, iu] = pq.shift(); st.cur = u; st.tryE = [];
        if (goal.has(u) || iu > cost[u]) {
          rec.push(37, goal.has(u) ? `${u + 1}번은 산봉우리라 여기서 멈춥니다. 이 봉우리의 intensity는 ${cost[u]}입니다.` : `${u + 1}번(${iu})은 이미 더 작은 값 ${J(cost[u], '으로/로')} 처리해서 건너뜁니다.`, st, vars());
          continue;
        }
        const ups = [];
        for (const [v, w, k] of adj[u]) {
          const ni = Math.max(w, iu);
          if (ni >= cost[v]) continue;
          cost[v] = ni; from[v] = u; pq.push([v, ni]); ups.push(`${v + 1}번 ${fmt(ni)}`); st.tryE.push(k);
        }
        rec.push(41, `${u + 1}번(${iu})을 꺼냅니다. ${ups.length ? `이어진 지점의 값을 max(등산로, ${iu}) 기준으로 줄입니다: ${ups.join(', ')}.` : '더 줄일 수 있는 지점이 없습니다.'}`, st, vars());
        st.done.push(u);
      }
      st.cur = -1; st.tryE = [];
      const sorted = [...SUMMITS].sort((a, b) => a - b);
      let g = 0, m = Infinity;
      for (const s of sorted) if (m > cost[s - 1]) { g = s; m = cost[s - 1]; }
      const path = []; for (let v = g - 1; v >= 0; v = from[v]) path.unshift(v);
      st.best = path;
      rec.push(55, `산봉우리를 번호순으로 보면 ${J(sorted.map(s => `${s}번 ${cost[s - 1]}`).join(', '), '이라/라')} ${g}번이 가장 작습니다. 경로 ${path.map(v => v + 1).join(' → ')}, 반환값 [${g}, ${m}]이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, inPq = i => s.cost[i] !== Infinity && !s.done.includes(i) && i !== s.cur;
      const onBest = k => { if (!s.best) return false; const [a, b] = PATHS[k]; const ia = s.best.indexOf(a - 1), ib = s.best.indexOf(b - 1); return ia >= 0 && ib >= 0 && Math.abs(ia - ib) === 1; };
      return graphSvg(GPOS, PATHS.map(([a, b, w], k) => ({ u: a - 1, v: b - 1, w, cls: onBest(k) ? 'try' : s.tryE.includes(k) ? 'try' : '' })), i => ({
        label: `${i + 1}`,
        cls: i === s.cur ? 'cmp' : SUMMITS.includes(i + 1) ? 'goal' : s.done.includes(i) ? 'done' : inPq(i) ? 'front' : '',
        badge: s.cost[i] === Infinity ? null : `${s.cost[i]}`,
      }), 300);
    },
  };
}

// ───────── 발전소 회로 복구 ─────────
{
  const H = 2, GRID = ['@...', '.#..', '....'], PANELS = [[1, 3, 4], [2, 1, 3], [1, 1, 3]], SEQS = [[3, 2]];
  const n = GRID.length, m = GRID[0].length, k = PANELS.length;
  const setTxt = bit => `{${[...Array(k).keys()].filter(i => bit & (1 << i)).map(i => i + 1).join(', ')}}`;

  SIMS['Solution_발전소회로복구'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/468375',
    summary: `여러 층이 같은 격자 구조이고, 다른 층으로는 엘리베이터 칸에서만 (층 차이)초에 갈 수 있습니다. 1번 패널 위치에서 출발해, 안전 순서([a, b] = a를 b보다 먼저)를 지키며 패널 k개를 모두 켜는 최소 시간을 구합니다.`,
    idea: `먼저 패널 사이의 이동 시간을 표로 만듭니다. 같은 층이면 BFS, 다른 층이면 (엘리베이터까지 + 층 차이 + 엘리베이터에서). 그다음 dp[지금 위치][켠 패널 집합] = 남은 패널을 모두 켜는 최소 시간으로 두고, 선행 패널이 모두 켜진 패널만 골라 가는 비트마스크 DP를 메모이제이션으로 풉니다.`,
    call: `new Solution_발전소회로복구().solution(${H}, new String[]{${GRID.map(g => `"${g}"`).join(', ')}}, new int[][]{${PANELS.map(p => `{${p.join(', ')}}`).join(', ')}}, new int[][]{${SEQS.map(p => `{${p.join(', ')}}`).join(', ')}})`,
    input: `h = ${H}\ngrid = [${GRID.map(g => `"${g}"`).join(', ')}]\npanels = [${PANELS.map(p => `[${p.join(', ')}]`).join(', ')}]\nseqs = [${SEQS.map(p => `[${p.join(', ')}]`).join(', ')}]`,
    output: '8',
    inputNote: `2층짜리 3×4 격자에 패널 3개가 있습니다. 2번 패널(2층)은 3번 패널을 켠 뒤에만 켤 수 있습니다.`,
    ranges: [[25, 46]],
    legend: [['path', '지금 위치한 패널'], ['cur', '켜진 패널'], ['fresh', '아직 꺼진 패널'], ['wall', '폐쇄 구역']],
    gen() {
      const dx = [0, 0, 1, -1], dy = [1, -1, 0, 0];
      const bfs = (sx, sy) => { const t = Array.from({ length: n }, () => Array(m).fill(Infinity)); t[sx][sy] = 0; const q = [[sx, sy]]; while (q.length) { const [x, y] = q.shift(); for (let i = 0; i < 4; i++) { const nx = x + dx[i], ny = y + dy[i]; if (nx < 0 || nx >= n || ny < 0 || ny >= m || t[nx][ny] !== Infinity || GRID[nx][ny] === '#') continue; t[nx][ny] = t[x][y] + 1; q.push([nx, ny]); } } return t; };
      let ex = 0, ey = 0; GRID.forEach((r, i) => { const j = r.indexOf('@'); if (j >= 0) { ex = i; ey = j; } });
      const fromE = bfs(ex, ey), pos = PANELS.map(([, r, c]) => [r - 1, c - 1]);
      const T = Array.from({ length: k }, () => Array(k).fill(0)), how = [];
      for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
        if (PANELS[i][0] === PANELS[j][0]) { T[i][j] = T[j][i] = bfs(...pos[i])[pos[j][0]][pos[j][1]]; how.push(`${i + 1}↔${j + 1}: 같은 층이라 BFS로 ${T[i][j]}초`); }
        else { const a = fromE[pos[i][0]][pos[i][1]], b = fromE[pos[j][0]][pos[j][1]], d = Math.abs(PANELS[i][0] - PANELS[j][0]); T[i][j] = T[j][i] = a + b + d; how.push(`${i + 1}↔${j + 1}: 엘리베이터까지 ${a} + 층 ${d} + 엘리베이터에서 ${b} = ${T[i][j]}초`); }
      }
      const prev = Array(k).fill(0); SEQS.forEach(([a, b]) => { prev[b - 1] |= 1 << (a - 1); });
      const dp = new Map(), st = { T, cur: 0, bit: 0, memo: [], tab: false };
      const rec = recorder();
      const vars = () => [['위치', `${st.cur + 1}번 패널`], ['켠 패널', setTxt(st.bit)]];
      st.tab = true;
      rec.push(25, `패널 사이 이동 시간을 먼저 구합니다. ${how.join('. ')}.`, st, vars());
      const find = (cur, bit) => {
        if (bit === (1 << k) - 1) return 0;
        const key = `${cur},${bit}`;
        if (dp.has(key)) { Object.assign(st, { cur, bit }); rec.push(39, `${cur + 1}번 위치·${setTxt(bit)} 상태는 이미 계산해서 dp 값 ${dp.get(key)}을 그대로 씁니다.`, st, vars()); return dp.get(key); }
        let best = Infinity; const opts = [];
        for (let i = 0; i < k; i++) {
          const c = 1 << i;
          if (bit & c || (bit & prev[i]) !== prev[i]) continue;
          const v = find(i, c | bit) + T[i][cur];
          opts.push(`${i + 1}번으로 ${T[i][cur]} + ${v - T[i][cur]} = ${v}`); best = Math.min(best, v);
        }
        dp.set(key, best); st.memo.push([cur, bit, best]); Object.assign(st, { cur, bit });
        const blocked = [...Array(k).keys()].filter(i => !(bit & (1 << i)) && (bit & prev[i]) !== prev[i]).map(i => i + 1);
        rec.push(45, `${cur + 1}번 위치, 켠 패널 ${setTxt(bit)}: ${opts.join(', ')}${blocked.length ? ` (${blocked.join(', ')}번은 선행 패널이 아직 꺼져 있어 못 감)` : ''}. dp = ${best}.`, st, vars());
        return best;
      };
      const ans = find(0, 0);
      Object.assign(st, { cur: 0, bit: 0 });
      rec.push(31, `출발 상태 dp[1번][{}] = ${ans}이 반환값이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 34, FW = m * S + 20;
      let o = '';
      for (let fl = 1; fl <= H; fl++) {
        const X0 = 8 + (fl - 1) * FW, Y0 = 24;
        o += `<text class="cap" x="${X0}" y="16">${fl}층</text>`;
        for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) {
          const ch = GRID[r][c], p = PANELS.findIndex(([pf, pr, pc]) => pf === fl && pr === r + 1 && pc === c + 1);
          const cls = ch === '#' ? 'wall' : p >= 0 ? (p === s.cur ? 'path' : s.bit & (1 << p) ? 'cur' : 'front') : '';
          o += `<g class="ac ${cls === 'front' ? 'fresh' : cls}"><rect x="${X0 + c * S + 1.5}" y="${Y0 + r * S + 1.5}" width="${S - 3}" height="${S - 3}" rx="5"/><text x="${X0 + c * S + S / 2}" y="${Y0 + r * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${ch === '@' ? '@' : p >= 0 ? p + 1 : ''}</text></g>`;
        }
      }
      const TX = 8 + H * FW + 10, CW = 34;
      o += `<text class="cap" x="${TX}" y="16">이동 시간</text>`;
      for (let i = 0; i < k; i++) {
        o += `<text class="cn" x="${TX + 22 + i * CW + CW / 2}" y="38" text-anchor="middle">${i + 1}</text><text class="cn" x="${TX + 8}" y="${58 + i * 24}" text-anchor="middle">${i + 1}</text>`;
        for (let j = 0; j < k; j++) o += `<text class="cap" x="${TX + 22 + j * CW + CW / 2}" y="${58 + i * 24}" text-anchor="middle" style="font-size:14px">${s.T[i][j]}</text>`;
      }
      const MY = 24 + n * S + 30;
      o += `<text class="cap" x="8" y="${MY}">계산한 dp (위치, 켠 패널 → 남은 최소 시간)</text>`;
      s.memo.forEach(([c, b, v], q) => { o += `<text class="cn" x="${8 + (q % 3) * 190}" y="${MY + 22 + Math.floor(q / 3) * 20}"${c === s.cur && b === s.bit ? ' style="font-weight:700;fill:var(--accent-ink)"' : ''}>${c + 1}번, ${setTxt(b)} → ${v}</text>`; });
      const H2 = MY + 30 + Math.ceil(Math.max(1, s.memo.length) / 3) * 20;
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(TX + 22 + k * CW + 8, 580)} ${H2}" role="img" aria-label="층별 격자와 dp">${o}</svg>`;
    },
  };
}

// ───────── 최고 속도 ─────────
{
  const CITY = [[0, 0], [8, 4], [2, 4]], ROAD = [[0, 0, 8, 0, 50], [0, 0, 0, 4, 30], [8, 0, 8, 4, 70], [0, 4, 8, 4, 40], [6, 0, 6, 4, 20]];
  const K = (x, y) => `${x} ${y}`, sp = v => v === Infinity ? '제한 없음' : v;

  SIMS['Solution_최고속도'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/468376',
    summary: `x축·y축에 평행한 도로들이 만나는 곳에서 서로 이어지고, 도로 정중앙마다 제한 속도 카메라가 있습니다. 1번 도시에서 출발해 일정한 속도로 달릴 때, 각 도시까지 낼 수 있는 최고 속도를 구합니다(카메라를 안 지나면 0).`,
    idea: `카메라, 도시, 도로 끝, 도로끼리 교차하는 점을 모두 꼭짓점으로 만들고, 도로를 그 점들로 잘라 간선으로 잇습니다. 그다음 다익스트라를 "지나온 카메라 제한 중 최솟값을 최대로"로 바꿔, 속도가 가장 큰 상태부터 꺼내며 퍼뜨립니다. 도시를 처음 꺼낼 때의 속도가 답입니다.`,
    call: `new Solution_최고속도().solution(new int[][]{${CITY.map(c => `{${c.join(', ')}}`).join(', ')}}, new int[][]{${ROAD.map(r => `{${r.join(', ')}}`).join(', ')}})`,
    input: `city = [${CITY.map(c => `[${c.join(', ')}]`).join(', ')}]\nroad = [${ROAD.map(r => `[${r.join(', ')}]`).join(',\n        ')}]`,
    output: '[50, 40]',
    inputNote: `3번 도시는 바로 위로 가면 카메라 30을 지나지만, 오른쪽으로 크게 돌면 50 → 70 → 40이라 40까지 낼 수 있습니다.`,
    ranges: [[87, 113]],
    legend: [['curn', '지금 꺼낸 점'], ['done', '처리한 점'], ['path', '도시 (아래 숫자 = 최고 속도)']],
    gen() {
      const pts = new Map(), add = (x, y, o = {}) => { if (!pts.has(K(x, y))) pts.set(K(x, y), { x, y, limit: Infinity, city: -1, adj: [], ...o }); return pts.get(K(x, y)); };
      ROAD.forEach(([x1, y1, x2, y2, l]) => { const p = add((x1 + x2) >> 1, (y1 + y2) >> 1); p.limit = Math.min(p.limit, l); });
      CITY.forEach(([x, y], i) => { const p = add(x, y); if (p.city < 0) p.city = i; });
      ROAD.forEach(a => ROAD.forEach(b => { if (a[1] === a[3] || b[0] === b[2]) return; if (a[0] < b[0] || a[2] > b[2] || a[1] > b[1] || a[3] < b[3]) return; add(a[0], b[1]); }));
      ROAD.forEach(([x1, y1, x2, y2]) => {
        add(x1, y1); add(x2, y2);
        const on = [...pts.values()].filter(p => x1 <= p.x && p.x <= x2 && y1 <= p.y && p.y <= y2).sort((a, b) => a.x - b.x || a.y - b.y);
        for (let i = 0; i + 1 < on.length; i++) { on[i].adj.push(K(on[i + 1].x, on[i + 1].y)); on[i + 1].adj.push(K(on[i].x, on[i].y)); }
      });
      const res = Array(CITY.length - 1).fill(null), vis = new Set(), pq = [[...CITY[0], Infinity]];
      const st = { vis: [], cur: null, res, speed: {}, pts: [...pts.values()].map(p => [p.x, p.y, p.limit, p.city]) };
      const rec = recorder();
      const vars = () => [['pq', pq.length ? [...pq].sort((a, b) => b[2] - a[2]).map(([x, y, v]) => `(${x},${y}) ${v === Infinity ? '∞' : v}`).join(' ') : '비어 있음']];
      rec.push(92, `카메라 5개, 도시 3개, 도로 끝과 교차점까지 꼭짓점 ${pts.size}개로 도로를 잘랐습니다. 1번 도시에서 속도 제한 없이(∞) 출발합니다.`, st, vars());
      let count = 0;
      while (pq.length) {
        pq.sort((a, b) => b[2] - a[2]);
        const [x, y, v] = pq.shift(), p = pts.get(K(x, y));
        if (vis.has(K(x, y))) continue;
        vis.add(K(x, y)); st.vis.push([x, y]); st.cur = [x, y]; st.speed[K(x, y)] = v;
        let note = '';
        if (p.city > 0) { res[p.city - 1] = v === Infinity ? 0 : v; count++; note = ` ${p.city + 1}번 도시에 처음 닿았으니 최고 속도는 ${sp(v)}입니다.`; }
        const pushed = [];
        if (count !== CITY.length - 1) for (const q of p.adj) { if (vis.has(q)) continue; const np = pts.get(q), nv = Math.min(np.limit, v); pq.push([np.x, np.y, nv]); pushed.push(`(${np.x},${np.y}) ${nv === Infinity ? '∞' : nv}`); }
        rec.push(p.city > 0 ? 103 : 107, `(${x},${y})를 속도 ${v === Infinity ? '∞' : v}로 꺼냅니다${p.limit !== Infinity ? ` (카메라 ${p.limit})` : ''}.${note}${count === CITY.length - 1 ? ' 모든 도시에 닿아 멈춥니다.' : pushed.length ? ` 이웃 ${pushed.join(', ')}을 넣습니다.` : ''}`, st, vars());
        if (count === CITY.length - 1) break;
      }
      st.cur = null;
      rec.push(113, `반환값 [${res.join(', ')}]이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X = x => 50 + x * 55, Y = y => 250 - y * 52;
      let o = '';
      ROAD.forEach(([x1, y1, x2, y2]) => { o += `<g class="ae"><line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" style="stroke-width:6;stroke-linecap:round"/></g>`; });
      s.pts.forEach(([x, y, lim, city]) => {
        const key = K(x, y), isCur = s.cur && s.cur[0] === x && s.cur[1] === y, done = s.vis.some(([a, b]) => a === x && b === y);
        const cls = isCur ? 'cmp' : city >= 0 ? 'goal' : done ? 'done' : 'front';
        const r = lim !== Infinity ? 15 : city >= 0 ? 15 : 7;
        o += `<g class="an ${cls}"><circle cx="${X(x)}" cy="${Y(y)}" r="${r}"/>${lim !== Infinity ? `<text x="${X(x)}" y="${Y(y) + 5}" text-anchor="middle" style="font-size:11px">${lim}</text>` : city >= 0 ? `<text x="${X(x)}" y="${Y(y) + 5}" text-anchor="middle" style="font-size:12px">${city + 1}</text>` : ''}</g>`;
        if (city > 0 && s.res[city - 1] != null) o += `<text class="cn" x="${X(x)}" y="${Y(y) + 32}" text-anchor="middle" style="font-weight:700;fill:var(--accent-ink)">${s.res[city - 1] || '0'}</text>`;
        if (done && !isCur && city < 0 && lim === Infinity && s.speed[key] !== undefined) o += `<text class="cn" x="${X(x) + 10}" y="${Y(y) - 10}">${s.speed[key] === Infinity ? '∞' : s.speed[key]}</text>`;
      });
      o += `<text class="cn" x="${X(0) - 34}" y="${Y(0) + 34}">도시 1에서 출발 · 원 안 숫자 = 카메라 제한</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X(8) + 50} ${Y(0) + 46}" role="img" aria-label="도로와 카메라">${o}</svg>`;
    },
  };
}

// ───────── 보물 찾기 ─────────
{
  const D = [2, 5, 1, 3, 4, 1], W = D.length, TREASURE = 5, MONEY = 8;
  const rng = (l, r) => l === r ? `${l + 1}열` : `${l + 1}~${r + 1}열`;

  SIMS['Solution_보물찾기'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/468378',
    summary: `열마다 파는 비용(깊이)이 다르고, 한 열을 파면 보물이 그 열에 있는지, 아니면 왼쪽인지 오른쪽인지 알려 줍니다. 보물이 어디 있든 money 안에서 반드시 찾아내는 전략으로 excavate를 호출해 보물이 있는 열을 반환합니다.`,
    idea: `dp[l][r] = 보물이 l~r열 중 어디에 있어도 반드시 찾는 데 드는 최소 비용입니다. 구간 안의 한 열 p를 먼저 파면, 최악의 경우는 depth[p] + max(왼쪽 구간 비용, 오른쪽 구간 비용)입니다. 짧은 구간부터 채우며 가장 싼 p를 choice에 적어 두고, 실제로 팔 때는 choice를 따라 구간을 좁힙니다.`,
    call: `new Solution_보물찾기().solution(new int[]{${D.join(', ')}}, ${MONEY}, x -> Integer.compare(${TREASURE}, x))`,
    input: `depth = [${D.join(', ')}]\nmoney = ${MONEY}\n(보물은 ${TREASURE}열에 있음)`,
    output: String(TREASURE),
    inputNote: `excavate는 보물 열보다 작은 열을 받으면 1(오른쪽), 큰 열을 받으면 -1(왼쪽), 같으면 0을 돌려줍니다. 어디에 있어도 찾는 최소 비용이 8이라 money를 8로 두었습니다.`,
    ranges: [[5, 41]],
    legend: [['cur', '지금 채우는 구간'], ['dep', '참고한 왼쪽·오른쪽 구간'], ['path', '파는 열 / 남은 구간']],
    gen() {
      const dp = Array.from({ length: W }, () => Array(W).fill(null)), choice = Array.from({ length: W }, () => Array(W).fill(null));
      for (let i = 0; i < W; i++) { dp[i][i] = D[i]; choice[i][i] = i; }
      const st = { dp, choice, cell: null, refs: [], dig: null, lr: null, cost: 0 };
      const rec = recorder();
      const vars = () => [['dp[1][6]', dp[0][W - 1] ?? '-'], ['쓴 비용', st.cost]];
      rec.push(11, `한 열짜리 구간은 그 열을 파면 끝이라 dp[i][i] = depth[i]입니다.`, st, vars());
      for (let size = 1; size < W; size++) for (let l = 0, r = size; r < W; l++, r++) {
        let best = Infinity, bp = -1, bl = 0, br = 0;
        for (let p = l; p <= r; p++) { const a = l < p ? dp[l][p - 1] : 0, b = p < r ? dp[p + 1][r] : 0, c = D[p] + Math.max(a, b); if (c < best) { best = c; bp = p; bl = a; br = b; } }
        dp[l][r] = best; choice[l][r] = bp; st.cell = [l, r];
        st.refs = [bp > l ? [l, bp - 1] : null, bp < r ? [bp + 1, r] : null].filter(Boolean);
        rec.push(22, `${rng(l, r)}: ${bp + 1}열을 먼저 파는 게 가장 쌉니다. ${D[bp]} + max(${bl}, ${br}) = ${best}.`, st, vars());
      }
      st.cell = null; st.refs = [];
      let l = 0, r = W - 1;
      while (l <= r) {
        const p = choice[l][r], res = Math.sign(TREASURE - (p + 1));
        st.cost += D[p]; st.dig = p; st.lr = [l, r];
        if (res === 0) { rec.push(34, `${rng(l, r)}에서 choice대로 ${p + 1}열을 팝니다(비용 ${D[p]}). 보물이 나왔습니다! 총비용 ${st.cost} ≤ ${MONEY}, ${J(p + 1, '을/를')} 반환하고 실제 실행 결과와 같습니다.`, st, vars()); break; }
        rec.push(res < 0 ? 36 : 38, `${rng(l, r)}에서 choice대로 ${p + 1}열을 팝니다(비용 ${D[p]}). 보물은 ${res < 0 ? '왼쪽' : '오른쪽'}에 있다고 알려 줍니다.`, st, vars());
        if (res < 0) r = p - 1; else l = p + 1;
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52, X0 = 56, BY = 66;
      let o = `<text class="cap" x="4" y="16">열별 깊이</text>`;
      for (let i = 0; i < W; i++) {
        const x = X0 + i * S, h = D[i] * 10, inLR = s.lr && i >= s.lr[0] && i <= s.lr[1];
        o += `<g class="ac ${s.dig === i ? 'path' : inLR ? 'pathsoft' : s.lr ? 'blank' : ''}"><rect x="${x + 6}" y="${BY - h}" width="${S - 12}" height="${h}" rx="4"/></g><text class="cn" x="${x + S / 2}" y="${BY + 14}" text-anchor="middle">${i + 1}열 (${D[i]})</text>`;
      }
      const TY = BY + 40;
      o += `<text class="cap" x="4" y="${TY + 4}">dp</text>`;
      for (let a = 0; a < W; a++) {
        o += `<text class="cn" x="${X0 - 14}" y="${TY + 18 + a * S + S / 2}" text-anchor="middle">${a + 1}</text>`;
        for (let b = a; b < W; b++) {
          const x = X0 + b * S, y = TY + 18 + a * S, v = s.dp[a][b];
          const cur = s.cell && s.cell[0] === a && s.cell[1] === b, ref = s.refs.some(([p, q]) => p === a && q === b), lr = s.lr && s.lr[0] === a && s.lr[1] === b;
          o += `<g class="ac ${cur ? 'cur' : ref ? 'dep' : lr ? 'path' : v == null ? 'blank' : ''}"><rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${x + S / 2}" y="${y + S / 2 + 2}" text-anchor="middle">${v ?? ''}</text>${v != null ? `<text class="cn" x="${x + S - 7}" y="${y + S - 7}" text-anchor="end" style="font-size:10px">${s.choice[a][b] + 1}열</text>` : ''}</g>`;
        }
      }
      for (let b = 0; b < W; b++) o += `<text class="cn" x="${X0 + b * S + S / 2}" y="${TY + 12}" text-anchor="middle">${b + 1}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + W * S + 8} ${TY + 22 + W * S}" role="img" aria-label="깊이와 구간 dp 표">${o}</svg>`;
    },
  };
}

// ───────── 2차원 동전 뒤집기 ─────────
{
  const BEG = [[0, 1, 0, 1], [1, 0, 0, 1], [0, 0, 1, 1]], TGT = [[1, 1, 1, 1], [1, 1, 0, 0], [1, 0, 0, 1]];
  const R = BEG.length, C = BEG[0].length, bits = b => [...Array(C).keys()].map(j => (b >> j) & 1).join('');
  const KIND = { base: '기준', same: '같음', flip: '반대 → 뒤집기', bad: '불가능' };

  SIMS['Solution_2차원동전뒤집기'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/131703',
    summary: `동전을 뒤집을 때는 한 행 전체나 한 열 전체를 한꺼번에 뒤집어야 합니다. 처음 상태를 목표 상태로 만드는 최소 뒤집기 횟수를 구하고, 불가능하면 -1을 반환합니다.`,
    idea: `처음과 목표가 다른 칸을 1로 표시하면, 어떤 행·열을 뒤집을지는 순서와 상관없이 (행을 뒤집었는지 XOR 열을 뒤집었는지)로 정해집니다. 그래서 모든 행의 "다른 칸 모양"은 첫 행과 같거나 정확히 반대여야 하고, 반대인 행만 뒤집으면 됩니다. 행과 열을 전부 반대로 고르는 경우도 같은 결과라서 둘 중 작은 쪽이 답입니다.`,
    call: `new Solution_2차원동전뒤집기().solution(new int[][]{${BEG.map(r => `{${r.join(', ')}}`).join(', ')}}, new int[][]{${TGT.map(r => `{${r.join(', ')}}`).join(', ')}})`,
    input: `beginning = [${BEG.map(r => `[${r.join(', ')}]`).join(', ')}]\ntarget = [${TGT.map(r => `[${r.join(', ')}]`).join(', ')}]`,
    output: '3',
    inputNote: `3×4 판입니다. 2행과 1·3열을 뒤집으면 목표가 됩니다.`,
    ranges: [[2, 30]],
    legend: [['cur', '처음과 목표가 다른 칸'], ['path', '첫 행과 반대라 뒤집을 행'], ['fresh', '지금 보는 행']],
    gen() {
      const st = { row: -1, kind: Array(R).fill(null) };
      const rec = recorder();
      let pattern = 0, cCount = 0, rCount = 0;
      for (let j = 0; j < C; j++) if (BEG[0][j] !== TGT[0][j]) { pattern |= 1 << j; cCount++; }
      const vars = () => [['pattern', bits(pattern)], ['cCount', cCount], ['rCount', rCount]];
      st.row = 0; st.kind[0] = 'base';
      rec.push(12, `첫 행에서 다른 칸은 ${[...Array(C).keys()].filter(j => pattern >> j & 1).map(j => j + 1).join(', ')}열입니다. 첫 행은 그대로 두고 이 열들을 뒤집는다고 정하면 열 ${cCount}번이 필요합니다.`, st, vars());
      for (let i = 1; i < R; i++) {
        let bit = 0; for (let j = 0; j < C; j++) if (BEG[i][j] !== TGT[i][j]) bit |= 1 << j;
        st.row = i;
        const xor = (1 << C) - 1;
        if (bit !== pattern && (bit ^ pattern) !== xor) { st.kind[i] = 'bad'; rec.push(23, `${i + 1}행은 첫 행과 같지도, 반대도 아니라 만들 수 없습니다.`, st, vars()); return rec.frames; }
        if ((bit ^ pattern) === xor) { rCount++; st.kind[i] = 'flip'; rec.push(26, `${i + 1}행의 다른 칸 모양 ${bits(bit)}은 첫 행 ${bits(pattern)}과 정반대라 이 행을 뒤집습니다.`, st, vars()); }
        else { st.kind[i] = 'same'; rec.push(22, `${i + 1}행의 다른 칸 모양 ${bits(bit)}은 첫 행과 같아서 열 뒤집기만으로 맞춰집니다.`, st, vars()); }
      }
      st.row = -1;
      const a = rCount + cCount, b = R - rCount + C - cCount;
      rec.push(29, `행 ${rCount} + 열 ${cCount} = ${a}번, 또는 모두 반대로 골라 행 ${R - rCount} + 열 ${C - cCount} = ${b}번. 작은 값 ${Math.min(a, b)}이 반환값이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 34;
      let o = '';
      const grid = (X0, title, val, cls) => {
        o += `<text class="cap" x="${X0}" y="16">${title}</text>`;
        for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) o += `<g class="ac ${cls(i, j)}"><rect x="${X0 + j * S + 1.5}" y="${26 + i * S + 1.5}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${X0 + j * S + S / 2}" y="${26 + i * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${val(i, j)}</text></g>`;
      };
      const diff = (i, j) => BEG[i][j] !== TGT[i][j];
      grid(6, '처음', (i, j) => BEG[i][j], () => '');
      grid(6 + C * S + 24, '목표', (i, j) => TGT[i][j], () => '');
      const DX = 6 + 2 * (C * S + 24);
      grid(DX, '다른 칸', (i, j) => diff(i, j) ? '1' : '', (i, j) => i === s.row ? (diff(i, j) ? 'cur' : 'fresh') : s.kind[i] === 'flip' ? (diff(i, j) ? 'path' : 'pathsoft') : diff(i, j) ? 'cur' : '');
      for (let i = 0; i < R; i++) if (s.kind[i]) o += `<text class="cn" x="${DX + C * S + 8}" y="${26 + i * S + S / 2 + 5}">${KIND[s.kind[i]]}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${DX + C * S + 110} ${30 + R * S}" role="img" aria-label="동전 판">${o}</svg>`;
    },
  };
}

// ───────── 미로 탈출 명령어 ─────────
{
  const N = 3, M = 3, X = 1, Y = 1, RR = 3, CC = 2, K = 5;
  const NAME = { d: '아래', l: '왼쪽', r: '오른쪽', u: '위' };

  SIMS['Solution_미로탈출명령어'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/150365',
    summary: `n×m 격자에서 (x, y)부터 (r, c)까지 정확히 k칸 움직여 탈출하는 경로 중, 이동을 d·l·r·u 문자열로 썼을 때 사전순으로 가장 빠른 경로를 구합니다. 불가능하면 "impossible"입니다.`,
    idea: `거리가 k보다 멀거나, 거리와 k의 홀짝이 다르면 불가능합니다. 가능하면 매 칸마다 사전순으로 빠른 d, l, r, u 순서로 시도해, 그 칸에서 남은 이동 수 안에 도착점까지 갈 수 있는 첫 방향을 고릅니다. 홀짝은 한 칸마다 함께 바뀌므로 거리만 확인하면 됩니다.`,
    call: `new Solution_미로탈출명령어().solution(${N}, ${M}, ${X}, ${Y}, ${RR}, ${CC}, ${K})`,
    input: `n = ${N}, m = ${M}\nx = ${X}, y = ${Y}\nr = ${RR}, c = ${CC}\nk = ${K}`,
    output: 'ddrlr',
    inputNote: `3×3 격자의 (1,1)에서 (3,2)까지는 3칸이면 가지만 k = 5라서, 2칸을 더 돌아야 합니다.`,
    ranges: [[2, 39]],
    legend: [['cur', '현재 위치'], ['path', '탈출 지점'], ['vis', '지나온 칸']],
    gen() {
      const dx = [1, 0, 0, -1], dy = [0, -1, 1, 0], ch = ['d', 'l', 'r', 'u'], dist = (a, b) => Math.abs(a - RR) + Math.abs(b - CC);
      let x = X, y = Y; const ans = [];
      const st = { x, y, trail: [[x, y]], ans };
      const rec = recorder();
      const vars = () => [['경로', ans.join('') || '(빈 문자열)'], ['남은 이동', K - ans.length], ['도착까지 거리', dist(st.x, st.y)]];
      rec.push(9, `출발 (${X},${Y})에서 탈출 (${RR},${CC})까지 거리는 ${dist(X, Y)}이고 k = ${K}입니다. ${dist(X, Y)} ≤ ${K}이고 둘 다 홀수라 가능합니다.`, st, vars());
      for (let i = 0; i < K; i++) {
        const why = [];
        for (let j = 0; j < 4; j++) {
          const nx = x + dx[j], ny = y + dy[j];
          if (nx <= 0 || nx > N || ny <= 0 || ny > M) { why.push(`${ch[j]}는 격자 밖`); continue; }
          if (dist(nx, ny) > K - i - 1) { why.push(`${ch[j]}로 가면 거리 ${dist(nx, ny)} > 남은 ${K - i - 1}`); continue; }
          ans.push(ch[j]); x = nx; y = ny; st.x = x; st.y = y; st.trail.push([x, y]);
          rec.push(19, `${i + 1}번째 이동: ${why.length ? why.join(', ') + '. ' : ''}${ch[j]}(${NAME[ch[j]]})로 (${x},${y})에 갑니다. 남은 ${K - i - 1}번 안에 도착할 수 있습니다.`, st, vars());
          break;
        }
      }
      rec.push(25, `반환값 "${ans.join('')}"이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 70, O = 8;
      let o = '';
      for (let r = 1; r <= N; r++) for (let c = 1; c <= M; c++) {
        const cur = s.x === r && s.y === c, end = r === RR && c === CC, seen = s.trail.some(([a, b]) => a === r && b === c);
        o += `<g class="ac ${cur ? 'cur' : end ? 'path' : seen ? 'vis' : ''}"><rect x="${O + (c - 1) * S + 2}" y="${O + (r - 1) * S + 2}" width="${S - 4}" height="${S - 4}" rx="8"/><text x="${O + (c - 1) * S + S / 2}" y="${O + (r - 1) * S + S / 2 + 5}" text-anchor="middle">${r === X && c === Y ? 'S' : end ? 'E' : ''}</text></g>`;
      }
      const pt = ([r, c]) => `${O + (c - 1) * S + S / 2},${O + (r - 1) * S + S / 2}`;
      if (s.trail.length > 1) o += `<polyline points="${s.trail.map(pt).join(' ')}" style="fill:none;stroke:var(--hi);stroke-width:3;stroke-dasharray:6 4"/>`;
      o += `<text class="cap" x="${O + M * S + 16}" y="${O + 30}" style="font-size:22px">${s.ans.join('') || '·'}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + M * S + 140} ${O * 2 + N * S}" role="img" aria-label="미로 격자">${o}</svg>`;
    },
  };
}

// ───────── 봉인된 주문 ─────────
{
  const NN = 29, BANS = ['z', 'ab', 'c', 'ad', 'f'];
  const idxOf = s => [...s].reduce((r, ch) => r * 26 + ch.charCodeAt(0) - 96, 0);

  SIMS['Solution_봉인된주문'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/389481',
    summary: `a, b, …, z, aa, ab, …처럼 짧은 것부터, 길이가 같으면 사전순으로 늘어선 주문서에서 bans의 주문을 지웠을 때 n번째 주문을 구합니다.`,
    idea: `이 순서는 a=1, …, z=26인 26진법과 같아서 주문과 번호를 바로 바꿀 수 있습니다. 지운 주문을 같은 순서로 정렬하면, i번째(0부터) 지운 주문의 번호에서 i를 뺀 값이 "그 앞에 남은 주문 수 + 1"입니다. 이 값이 n 이하인 마지막 위치를 이분 탐색으로 찾아 그 개수만큼 n을 뒤로 밀고, 다시 문자열로 바꿉니다.`,
    call: `new Solution_봉인된주문().solution(${NN}L, new String[]{${BANS.map(b => `"${b}"`).join(', ')}})`,
    input: `n = ${NN}\nbans = [${BANS.map(b => `"${b}"`).join(', ')}]`,
    output: 'ah',
    inputNote: `지우기 전 29번째 주문은 "ac"입니다. 그 앞에서 c, f, z, ab가 지워져서 실제 답은 네 칸 뒤로 밀립니다. ad도 지워져 있어 한 칸 더 밀립니다.`,
    ranges: [[4, 51]],
    legend: [['path', 'mid'], ['cur', 'n번째 앞에 있는 지운 주문'], ['blank', '탐색 범위 밖']],
    gen() {
      const sorted = [...BANS].sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0));
      const st = { sorted, lo: 0, hi: sorted.length - 1, mid: -1, before: -1, word: '' };
      const rec = recorder();
      let result = NN;
      const vars = () => [['left / right', `${st.lo} / ${st.hi}`], ['result', result]];
      rec.push(6, `지운 주문을 주문서 순서로 정렬하면 ${sorted.join(', ')}이고, 번호는 ${sorted.map(idxOf).join(', ')}입니다.`, st, vars());
      while (st.lo <= st.hi) {
        const mid = (st.lo + st.hi) >> 1, v = idxOf(sorted[mid]) - mid; st.mid = mid;
        if (v <= NN) { result = NN + mid + 1; st.before = mid; rec.push(25, `mid = ${mid} "${sorted[mid]}": 번호 ${idxOf(sorted[mid])} - ${mid} = ${v} ≤ ${NN}이라 이 주문까지 ${mid + 1}개가 n번째 앞에 있습니다. result = ${NN} + ${mid + 1} = ${result}.`, st, vars()); st.lo = mid + 1; }
        else { rec.push(27, `mid = ${mid} "${sorted[mid]}": 번호 ${idxOf(sorted[mid])} - ${mid} = ${v} > ${NN}이라 이 주문은 n번째보다 뒤에 있습니다.`, st, vars()); st.hi = mid - 1; }
      }
      st.mid = -1;
      let index = result; const out = [];
      while (index > 0) {
        const rem = (index - 1) % 26 + 1; const prev = index; index = Math.floor((index - 1) / 26); out.unshift(String.fromCharCode(96 + rem)); st.word = out.join('');
        rec.push(48, `원래 번호 ${prev}: (${prev} - 1) % 26 + 1 = ${rem} → '${String.fromCharCode(96 + rem)}'를 앞에 붙이고, 남은 번호는 ${index}입니다.`, st, vars());
      }
      rec.push(14, `반환값 "${st.word}"이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 96, X0 = 92;
      let o = `<text class="cap" x="4" y="18">${s.word ? `원래 번호 → 문자열: "${s.word}"` : '정렬한 지운 주문'}</text>`;
      [['주문', 52], ['번호', 106], ['번호 - 위치', 132]].forEach(([t, y]) => { o += `<text class="cn" x="4" y="${y}">${t}</text>`; });
      s.sorted.forEach((w, i) => {
        const x = X0 + i * S, cls = i === s.mid ? 'path' : i <= s.before ? 'cur' : (i < s.lo || i > s.hi) ? 'blank' : '';
        o += `<g class="ac ${cls}"><rect x="${x + 3}" y="28" width="${S - 6}" height="40" rx="7"/><text x="${x + S / 2}" y="54" text-anchor="middle">${w}</text></g>`;
        o += `<text class="cn" x="${x + S / 2}" y="86" text-anchor="middle">위치 ${i}</text><text class="cap" x="${x + S / 2}" y="106" text-anchor="middle" style="font-size:14px">${idxOf(w)}</text><text class="cap" x="${x + S / 2}" y="132" text-anchor="middle" style="font-size:14px">${idxOf(w) - i}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + s.sorted.length * S + 8} 146" role="img" aria-label="지운 주문 이분 탐색">${o}</svg>`;
    },
  };
}
