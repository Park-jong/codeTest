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
