const D = /*__DATA__*/null;
const TECH = D.tech;
const P = D.problems;
const byId = new Map(P.map(p => [p.id, p]));

// 기법 설명 (상세 페이지 보조 문구)
const TECH_DESC = {
  bfs: '큐에서 꺼내며 가까운 곳부터 넓혀 가는 탐색', dfs: '자기 자신을 다시 호출하는 메서드가 있음', backtrack: '재귀 후 방문 표시를 되돌림',
  brute: '가능한 경우를 모두 확인', grid: '방향 배열로 상하좌우 이동', dp: 'dp·memo 배열에 부분 답을 저장', greedy: '매 순간 최선의 선택',
  binsearch: 'mid를 기준으로 범위를 절반씩 줄임', twoptr: '두 포인터를 움직이며 구간 탐색', sort: '정렬로 순서를 만든 뒤 처리', prefix: '앞에서부터 누적한 합으로 구간 계산',
  bitmask: '비트 연산으로 상태/집합 표현', adhoc: '정해진 틀 없이 관찰로 해결', simulation: '문제 규칙을 그대로 구현', graph: '정점과 간선으로 모델링',
  adj: '정점마다 연결 목록을 둠', tree: '사이클 없는 연결 그래프', dijkstra: '우선순위 큐로 최단 거리 갱신', floyd: '모든 쌍 최단 거리 (경유점 k)',
  uf: 'find/union으로 집합 관리', mst: '간선을 정렬해 최소 비용으로 연결', topo: '진입 차수로 순서 결정', flow: '용량/유량 배열로 증가 경로 탐색',
  sparse: '2^k 단위로 점프하는 테이블', pq: '가장 작은(큰) 값부터 꺼냄', stack: '나중에 넣은 것을 먼저 꺼냄', hash: '키로 빠르게 찾기',
  treemap: '정렬된 상태를 유지하는 맵/셋', segtree: '구간 질의를 트리로 빠르게', kmp: '실패 함수로 문자열 매칭', math: 'MOD 연산·최대공약수 등', minimax: '번갈아 두는 게임의 최선 수 계산',
};

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tname = id => TECH[id]?.[0] ?? id;
const fmtDate = d => d ? d.replaceAll('-', '.') : '-';
const platName = p => p.platform === 'boj' ? '백준' : '프로그래머스';
const label = p => (p.num != null ? p.num + ' ' : '') + p.title;
const href = p => '#/p/' + encodeURIComponent(p.id);

// 기법별 문제 수
const techCount = {};
for (const p of P) for (const t of p.techs) techCount[t] = (techCount[t] || 0) + 1;
const techOrder = Object.keys(techCount).sort((a, b) => techCount[b] - techCount[a] || tname(a).localeCompare(tname(b)));
const sortedByDate = [...P].sort((a, b) => (a.first || '').localeCompare(b.first || '') || (a.num ?? 0) - (b.num ?? 0));

// ───────── 툴팁 ─────────
const tip = $('#tip');
function showTip(html, ev) {
  tip.innerHTML = html; tip.style.opacity = 1;
  const r = tip.getBoundingClientRect();
  let x = ev.clientX + 14, y = ev.clientY + 14;
  if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - 14;
  if (y + r.height > innerHeight - 8) y = ev.clientY - r.height - 14;
  tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, y) + 'px';
}
function hideTip() { tip.style.opacity = 0; }

// ───────── 테마 ─────────
(function () {
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  if (saved) document.documentElement.dataset.theme = saved;
  $('#theme').addEventListener('click', () => {
    const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();

// ───────── 상태 & 라우팅 ─────────
const state = { q: '', plat: 'all', techs: new Set(), sort: 'new' };
const app = $('#app');
const gsearch = $('#gsearch');
gsearch.addEventListener('input', () => {
  state.q = gsearch.value;
  if (!location.hash.startsWith('#/list')) location.hash = '#/list';
  else renderList(true);
});

function route() {
  hideTip(); stopAnim();
  const h = decodeURIComponent(location.hash.slice(1) || '/');
  document.querySelectorAll('[data-nav]').forEach(a => a.removeAttribute('aria-current'));
  if (h.startsWith('/p/')) {
    const [id, pre] = h.slice(3).split('?t=');
    const p = byId.get(id);
    if (p) { window.scrollTo(0, 0); renderDetail(p, pre); return; }
  }
  if (h.startsWith('/algo')) { $('[data-nav=algo]').setAttribute('aria-current', 'page'); renderAlgo(h.slice(6)); window.scrollTo(0, 0); return; }
  if (h.startsWith('/list')) { $('[data-nav=list]').setAttribute('aria-current', 'page'); renderList(); return; }
  $('[data-nav=home]').setAttribute('aria-current', 'page');
  renderHome();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);

// ───────── 대시보드 ─────────
function renderHome() {
  const boj = P.filter(p => p.platform === 'boj').length;
  const totalLoc = P.reduce((s, p) => s + p.loc, 0);

  app.innerHTML = `
    <section class="hero">
      <h1 class="hero-title">코딩테스트 풀이 지도</h1>
      <p class="hero-lede">직접 푼 문제 ${P.length}개(백준 ${boj}, 프로그래머스 ${P.length - boj})와 코드 ${totalLoc.toLocaleString()}줄을 분석해, 어떤 기법으로 어떻게 풀었는지 정리했습니다.</p>
      <dl class="hero-facts">
        <div><dt>문제당 평균 코드</dt><dd>${Math.round(totalLoc / P.length)}줄</dd></div>
        <div><dt>분석일</dt><dd>${fmtDate(D.generatedAt)}</dd></div>
      </dl>
      <figure class="tmap">
        <div class="tmap-scroll">${techMapSvg()}</div>
        <figcaption>점이 클수록 그 기법을 쓴 문제가 많고, 선이 굵을수록 두 기법을 한 풀이에서 함께 쓴 경우가 많습니다. 점을 누르면 그 기법의 문제, 선을 누르면 두 기법을 모두 쓴 문제 목록으로 갑니다.</figcaption>
      </figure>
    </section>
    <div class="grid two" style="margin-bottom:16px">
      <div class="card"><div class="card-h"><h2>자주 쓴 기법</h2><span class="hint">누르면 해당 문제만</span></div><div class="card-b"><div class="tech-bars">${techBars()}</div></div></div>
      <div class="side-stack">
      <div class="card review" id="review"></div>
      <div class="card"><div class="card-h"><h2>읽는 법</h2></div>
        <div class="card-b" style="font-size:14px;color:var(--ink-2)">
          <p style="margin:0 0 10px"><span class="chip tagged">DP</span> 처럼 채워진 칩은 <b style="color:var(--ink)">파일명·커밋 메시지에 직접 붙인 태그</b>, <span class="chip">BFS</span> 처럼 테두리만 있는 칩은 <b style="color:var(--ink)">코드에서 자동 감지</b>한 기법입니다.</p>
          <p style="margin:0 0 10px">자동 감지는 <code>PriorityQueue</code>, <code>mid = (l + r) / 2</code>, <code>dp[</code> 같은 코드 패턴을 찾는 방식이라 틀릴 수 있어요. 상세 화면에서 근거가 된 줄을 직접 확인할 수 있습니다.</p>
          <p style="margin:0">상세 화면의 <b style="color:var(--ink)">호출 구조도</b>는 메서드가 어떤 순서로 서로를 부르는지 보여 줍니다. 노드를 누르면 해당 메서드 코드로 이동합니다.</p>
        </div></div>
      </div>
    </div>
    <div class="card" id="rep">
      <div class="card-h"><h2>기법별 대표 풀이</h2><span class="hint">기법마다 직접 짠 풀이 중 짧고 그 기법이 잘 드러나는 것</span></div>
      <div class="card-b">
        <div class="rep-pills" id="repPills">${techOrder.map(t => `<button class="tf" data-t="${t}" title="${esc(TECH_DESC[t] || '')}">${esc(tname(t))}<span class="n">${techCount[t]}</span></button>`).join('')}</div>
        <div id="repView"></div>
      </div>
    </div>`;

  app.querySelectorAll('.tech-row').forEach(b => {
    b.addEventListener('click', () => { resetFilters(); state.techs.add(b.dataset.t); location.hash = '#/list'; });
    b.addEventListener('mouseenter', () => focusTechMap(b.dataset.t));
    b.addEventListener('mouseleave', () => focusTechMap(null));
  });
  mountTechMap();

  renderReview();
  $('#repPills').addEventListener('click', e => {
    const b = e.target.closest('.tf'); if (!b) return;
    home.repTech = b.dataset.t; home.repIdx = 0;
    try { localStorage.setItem('repTech', home.repTech); } catch (err) {}
    renderRep();
  });
  renderRep();
}

// ───────── 기법 지도: 점 = 기법, 선 = 한 풀이에서 함께 쓴 기법 ─────────
const TMAP = (() => {
  const nodes = techOrder.filter(t => techCount[t] >= 5);
  const co = {};
  for (const p of P) {
    const ts = p.techs.filter(t => nodes.includes(t));
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      const k = [ts[i], ts[j]].sort().join('|'); co[k] = (co[k] || 0) + 1;
    }
  }
  const edges = Object.entries(co).filter(([, c]) => c >= 3).map(([k, c]) => { const [a, b] = k.split('|'); return { a, b, c }; });
  const W = 960, H = 460, maxC = techCount[nodes[0]], maxE = Math.max(...edges.map(e => e.c));
  const r = Object.fromEntries(nodes.map(t => [t, 11 + 23 * Math.sqrt(techCount[t] / maxC)]));
  // 선이 없는 기법은 배치 계산에서 빼고 왼쪽 아래에 따로 둔다
  const linked = nodes.filter(t => edges.some(e => e.a === t || e.b === t)), alone = nodes.filter(t => !linked.includes(t));
  // 힘 기반 배치 (같은 데이터면 늘 같은 모양이 되도록 정해진 나선 위에서 시작)
  const pos = Object.fromEntries(linked.map((t, i) => { const a = i * 2.39996; const d = 60 + 9 * i; return [t, { x: W / 2 + Math.cos(a) * d * 1.6, y: H / 2 + Math.sin(a) * d }]; }));
  const k = Math.sqrt(W * H / linked.length) * 0.75;
  for (let it = 0, temp = 60; it < 700; it++, temp *= 0.993) {
    const f = Object.fromEntries(linked.map(t => [t, { x: 0, y: 0 }]));
    for (let i = 0; i < linked.length; i++) for (let j = i + 1; j < linked.length; j++) {
      const a = linked[i], b = linked[j], dx = pos[a].x - pos[b].x, dy = pos[a].y - pos[b].y;
      const d = Math.max(1, Math.hypot(dx, dy) - (r[a] + r[b]) * 0.9), rep = k * k / d;
      f[a].x += dx / Math.hypot(dx, dy) * rep; f[a].y += dy / Math.hypot(dx, dy) * rep;
      f[b].x -= dx / Math.hypot(dx, dy) * rep; f[b].y -= dy / Math.hypot(dx, dy) * rep;
    }
    for (const e of edges) {
      const dx = pos[e.a].x - pos[e.b].x, dy = pos[e.a].y - pos[e.b].y, d = Math.max(1, Math.hypot(dx, dy));
      const att = d * d / k * (0.4 + e.c / maxE);
      f[e.a].x -= dx / d * att; f[e.a].y -= dy / d * att; f[e.b].x += dx / d * att; f[e.b].y += dy / d * att;
    }
    for (const t of linked) {
      f[t].x += (W / 2 - pos[t].x) * 0.5; f[t].y += (H / 2 - pos[t].y) * 1.2; // 가운데로 모으는 힘 (세로를 더 세게: 가로로 긴 지도)
      const m = Math.hypot(f[t].x, f[t].y) || 1, step = Math.min(m, temp);
      pos[t].x += f[t].x / m * step; pos[t].y += f[t].y / m * step;
    }
  }
  // 판 안에 맞추기: 가로세로 비율을 유지한 채 가운데에 놓고, 이름이 들어갈 아래 여백을 남김
  const xs = linked.map(t => pos[t].x), ys = linked.map(t => pos[t].y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const PX = 90, PT = 46, PB = 58;
  let sx = (W - 2 * PX) / (x1 - x0 || 1), sy = (H - PT - PB) / (y1 - y0 || 1);
  sx = Math.min(sx, sy * 1.5); sy = Math.min(sy, sx * 1.5);
  const ox = (W - (x1 - x0) * sx) / 2, oy = PT + (H - PT - PB - (y1 - y0) * sy) / 2;
  for (const t of linked) { pos[t].x = ox + (pos[t].x - x0) * sx; pos[t].y = oy + (pos[t].y - y0) * sy; }
  // 원과 이름이 겹치지 않게 서로 밀어냄
  for (let it = 0; it < 240; it++) for (let i = 0; i < linked.length; i++) for (let j = i + 1; j < linked.length; j++) {
    const a = pos[linked[i]], b = pos[linked[j]], need = r[linked[i]] + r[linked[j]] + 40;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    if (d < need) { const m = (need - d) / 2; a.x -= dx / d * m; a.y -= dy / d * m; b.x += dx / d * m; b.y += dy / d * m; }
    for (const p of [a, b]) { p.x = Math.max(PX - 30, Math.min(W - PX + 30, p.x)); p.y = Math.max(PT, Math.min(H - PB, p.y)); }
  }
  alone.forEach((t, i) => { pos[t] = { x: 48 + i * 86, y: H - PB + 4 }; });
  return { nodes, edges, pos, r, W, H, maxE, alone };
})();

function techMapSvg() {
  const { nodes, edges, pos, r, W, H, maxE } = TMAP;
  let s = '';
  for (const e of edges) {
    const a = pos[e.a], b = pos[e.b];
    s += `<line class="tm-e" data-a="${e.a}" data-b="${e.b}" data-c="${e.c}" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" style="stroke-width:${(1.2 + 6 * e.c / maxE).toFixed(1)}"/>`;
  }
  for (const t of nodes) {
    const p = pos[t];
    s += `<g class="tm-n" data-t="${t}" tabindex="0" role="link" aria-label="${esc(tname(t))} ${techCount[t]}문제">
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r[t].toFixed(1)}"/>
      <text class="tm-c" x="${p.x.toFixed(1)}" y="${(p.y + 4.5).toFixed(1)}" text-anchor="middle">${techCount[t]}</text>
      <text class="tm-l" x="${p.x.toFixed(1)}" y="${(p.y + r[t] + 17).toFixed(1)}" text-anchor="middle">${esc(tname(t))}</text>
    </g>`;
  }
  return `<svg class="tm" viewBox="0 0 ${W} ${H}" role="group" aria-label="기법 지도">${s}</svg>`;
}

function focusTechMap(t) {
  const svg = $('.tm'); if (!svg) return;
  const near = new Set(t ? [t] : []);
  if (t) TMAP.edges.forEach(e => { if (e.a === t) near.add(e.b); if (e.b === t) near.add(e.a); });
  svg.classList.toggle('focusing', !!t);
  svg.querySelectorAll('.tm-n').forEach(g => { g.classList.toggle('on', g.dataset.t === t); g.classList.toggle('near', near.has(g.dataset.t)); });
  svg.querySelectorAll('.tm-e').forEach(l => l.classList.toggle('near', !!t && (l.dataset.a === t || l.dataset.b === t)));
}

function mountTechMap() {
  const svg = $('.tm'); if (!svg) return;
  const go = ts => { resetFilters(); ts.forEach(t => state.techs.add(t)); location.hash = '#/list'; };
  const pairs = t => TMAP.edges.filter(e => e.a === t || e.b === t).sort((x, y) => y.c - x.c);
  svg.querySelectorAll('.tm-n').forEach(g => {
    const t = g.dataset.t;
    const tipHtml = () => { const ps = pairs(t).slice(0, 3); return `<b>${esc(tname(t))}</b> ${techCount[t]}문제<br>${esc(TECH_DESC[t] || '')}${ps.length ? `<br>함께 많이 쓴 기법: ${ps.map(e => `${esc(tname(e.a === t ? e.b : e.a))} ${e.c}`).join(', ')}` : ''}`; };
    g.addEventListener('mouseenter', ev => { focusTechMap(t); showTip(tipHtml(), ev); });
    g.addEventListener('mousemove', ev => showTip(tip.innerHTML, ev));
    g.addEventListener('mouseleave', () => { focusTechMap(null); hideTip(); });
    g.addEventListener('focus', () => focusTechMap(t));
    g.addEventListener('blur', () => focusTechMap(null));
    g.addEventListener('click', () => go([t]));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go([t]); } });
  });
  svg.querySelectorAll('.tm-e').forEach(l => {
    const { a, b, c } = l.dataset;
    l.addEventListener('mouseenter', ev => { l.classList.add('hover'); showTip(`<b>${esc(tname(a))} + ${esc(tname(b))}</b><br>함께 쓴 문제 ${c}개`, ev); });
    l.addEventListener('mousemove', ev => showTip(tip.innerHTML, ev));
    l.addEventListener('mouseleave', () => { l.classList.remove('hover'); hideTip(); });
    l.addEventListener('click', () => go([a, b]));
  });
}

// ───────── 오늘의 복습 ─────────
const home = { reviewIdx: null, revealed: false, repTech: null, repIdx: 0 };
try { home.repTech = localStorage.getItem('repTech'); } catch (e) {}

function todayIndex() {
  const d = new Date();
  let h = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  // 날짜 → 섞인 정수 (같은 날엔 같은 문제)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 16;
  return (h >>> 0) % P.length;
}

function renderReview() {
  if (home.reviewIdx == null) home.reviewIdx = todayIndex();
  const p = P[home.reviewIdx];
  const isToday = home.reviewIdx === todayIndex();
  const tags = [...p.techs].sort((a, b) => p.explicit.includes(b) - p.explicit.includes(a));
  const methods = p.methods.filter(m => !m.ctor).length;
  $('#review').innerHTML = `
    <div class="card-h"><h2>${isToday ? '오늘의 복습' : '복습할 문제'}</h2><span class="hint">${isToday ? '하루 동안 같은 문제' : '무작위로 고름'}</span></div>
    <div class="card-b">
      <div class="q"><span class="plat">${platName(p)}</span>${p.num != null ? `<span class="muted" style="font-variant-numeric:tabular-nums;font-size:13px">${p.num}번</span>` : ''}
        ${probUrl(p) ? `<a class="ext" href="${probUrl(p)}" target="_blank" rel="noopener">문제 보기 ↗</a>` : ''}</div>
      <div class="q-title">${esc(p.title)}</div>
      <div class="q-meta">내 풀이: 코드 ${p.loc}줄 · 메서드 ${methods}개${p.loopDepth ? ` · 반복문 최대 ${p.loopDepth}중` : ''}</div>
      <div class="ask">
        ${home.revealed
          ? (tags.length ? `<div class="chips">${tags.map(t => `<span class="chip${p.explicit.includes(t) ? ' tagged' : ''}">${esc(tname(t))}</span>`).join('')}</div>` : '<p style="margin:0">감지된 기법이 없습니다. 구현·수학 계열일 가능성이 큽니다.</p>')
          : `<p>어떤 기법으로 풀었는지 먼저 떠올려 보세요.</p><button class="btn sm" id="reveal">기법 확인</button>`}
      </div>
      <div class="actions">
        <a class="btn primary" href="${href(p)}">내 풀이 보기</a>
        <button class="btn" id="another">다른 문제</button>
        ${isToday ? '' : '<button class="btn" id="backToday">오늘 문제로</button>'}
      </div>
    </div>`;
  $('#reveal')?.addEventListener('click', () => { home.revealed = true; renderReview(); });
  $('#another').addEventListener('click', () => {
    let i; do { i = Math.floor(Math.random() * P.length); } while (P.length > 1 && i === home.reviewIdx);
    home.reviewIdx = i; home.revealed = false; renderReview();
  });
  $('#backToday')?.addEventListener('click', () => { home.reviewIdx = todayIndex(); home.revealed = false; renderReview(); });
}

// ───────── 기법별 대표 풀이 ─────────
// 근거 줄이 있는 풀이를 우선, 그다음 기법 수가 적고(그 기법만 잘 보이게) 코드가 짧은 순
const repCache = {};
function repCandidates(t) {
  if (repCache[t]) return repCache[t];
  const score = p => p.loc + 25 * p.techs.length;
  return repCache[t] = P.filter(p => p.techs.includes(t)).sort((a, b) =>
    ((b.evidence[t]?.length ? 1 : 0) - (a.evidence[t]?.length ? 1 : 0)) || score(a) - score(b));
}

// 근거 줄이 들어 있는 메서드에서 최대 16줄을 잘라 온다
function snippet(p, t) {
  const src = p.source.split('\n');
  const ev = p.evidence[t] || [];
  const inner = l => p.methods.filter(m => m.line <= l && l <= m.endLine).sort((a, b) => (a.endLine - a.line) - (b.endLine - b.line))[0];
  let m = ev.length ? inner(ev[0]) : null;
  if (!m) {
    const own = p.methods.filter(x => !x.ctor && x.owner === p.mainClass);
    m = own.filter(x => x.name !== 'main').sort((a, b) => b.size - a.size)[0] || own[0] || { line: 1, endLine: src.length, name: '' };
  }
  const MAX = 16;
  let from = m.line, to = m.endLine, header = null;
  if (to - from + 1 > MAX + 4) { // 조금 넘치는 정도면 그대로 전부 보여 줌
    let anchor = ev.find(l => l >= m.line && l <= m.endLine);
    if (anchor == null) { // 근거 줄이 없으면 앞부분의 입력 읽기 코드를 건너뜀
      anchor = m.line;
      const half = m.line + Math.floor((m.endLine - m.line) * 0.6);
      for (let i = m.line; i <= half; i++) if (/readLine|nextToken|nextInt|parseInt|split\(/.test(src[i - 1])) anchor = i + 3;
    }
    from = Math.max(m.line, anchor - 4);
    if (from <= m.line + 2) from = m.line; else header = m.line;
    to = Math.min(m.endLine, from + MAX - 1);
  }
  const lines = [];
  if (header) lines.push(header, 'gap');
  for (let i = from; i <= to; i++) lines.push(i);
  if (to < m.endLine) lines.push('gap');
  const real = lines.filter(x => x !== 'gap');
  const indent = Math.min(...real.map(i => src[i - 1]).filter(s => s && s.trim()).map(s => s.match(/^\s*/)[0].replace(/\t/g, '    ').length));
  return { lines, indent: isFinite(indent) ? indent : 0, ev: new Set(ev), method: m.name, evCount: ev.filter(l => real.includes(l)).length };
}

function renderRep() {
  if (!home.repTech || !techCount[home.repTech]) home.repTech = techOrder[0];
  const t = home.repTech;
  document.querySelectorAll('#repPills .tf').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
  const cands = repCandidates(t);
  const idx = home.repIdx % cands.length;
  const p = cands[idx];
  const sn = snippet(p, t);
  const hl = highlight(p.source);
  const dedent = (html, n) => {
    let k = 0;
    while (k < html.length && n > 0 && (html[k] === ' ' || html[k] === '\t')) { n -= html[k] === '\t' ? 4 : 1; k++; }
    return html.slice(k);
  };
  const code = sn.lines.map(l => l === 'gap'
    ? `<div class="cl gap"><span class="no">⋯</span><span class="tx"> </span></div>`
    : `<div class="cl${sn.ev.has(l) ? ' hl' : ''}"><span class="no">${l}</span><span class="tx">${dedent(hl[l - 1] || '', sn.indent) || ' '}</span></div>`).join('');
  const tagged = p.explicit.includes(t);
  const others = p.techs.filter(x => x !== t);
  $('#repView').innerHTML = `
    <div class="rep-view">
      <div class="rep-info">
        <p class="nm">${esc(tname(t))}</p>
        <p class="desc">${esc(TECH_DESC[t] || '')}</p>
        <div class="prob">
          <div class="row" style="display:flex;gap:8px;align-items:center"><span class="plat">${platName(p)}</span>${p.num != null ? `<span class="muted" style="font-size:13px;font-variant-numeric:tabular-nums">${p.num}</span>` : ''}</div>
          <div class="t">${esc(p.title)}</div>
          <div class="m">코드 ${p.loc}줄${others.length ? ` · 함께 쓴 기법 ${others.map(tname).map(esc).join(', ')}` : ' · 이 기법만 사용'}</div>
        </div>
        <div class="acts">
          <a class="btn sm primary" href="${href(p)}?t=${t}">전체 코드 보기</a>
          ${cands.length > 1 ? `<button class="btn sm" id="repNext">다른 예시 ${idx + 1}/${cands.length}</button>` : ''}
          <button class="btn sm" id="repAll">문제 ${techCount[t]}개 모두</button>
          ${ANIM_OF[t] ? `<a class="btn sm" href="#/algo/${ANIM_OF[t]}">동작 원리 ▶</a>` : ''}
        </div>
        <div class="why">${sn.evCount ? `파란 줄은 ${esc(tname(t))}(으)로 판단한 근거입니다.` : tagged ? '파일명·커밋 태그로 분류된 기법이라 근거 줄이 없어, 핵심 메서드를 보여 줍니다.' : ''}</div>
      </div>
      <div class="snip">
        <div class="snip-bar"><span>${esc(sn.method ? sn.method + '()' : p.file)}</span><span class="sel">${esc(p.file)}</span></div>
        <div class="snip-scroll"><pre class="code">${code}</pre></div>
      </div>
    </div>`;
  $('#repNext')?.addEventListener('click', () => { home.repIdx = idx + 1; renderRep(); });
  $('#repAll').addEventListener('click', () => { resetFilters(); state.techs.add(t); location.hash = '#/list'; });
}

function resetFilters() { state.q = ''; gsearch.value = ''; state.plat = 'all'; state.techs.clear(); }

function techBars() {
  const max = Math.max(...techOrder.map(t => techCount[t]));
  return techOrder.slice(0, 12).map(t => `
    <button class="tech-row" data-t="${t}" title="${esc(TECH_DESC[t] || '')}">
      <span class="nm">${esc(tname(t))}</span>
      <span class="track"><span class="fill" style="width:${(techCount[t] / max * 100).toFixed(1)}%;display:block"></span></span>
      <span class="ct">${techCount[t]}</span>
    </button>`).join('');
}

// ───────── 목록 ─────────
function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = P.filter(p => {
    if (state.plat !== 'all' && p.platform !== state.plat) return false;
    for (const t of state.techs) if (!p.techs.includes(t)) return false;
    if (q) {
      const hay = [p.title, p.num ?? '', p.id, p.commitMsg, ...p.techs.map(tname), ...p.extraTags].join(' ').toLowerCase();
      if (!q.split(/\s+/).every(w => hay.includes(w))) return false;
    }
    return true;
  });
  const cmp = {
    new: (a, b) => (b.first || '').localeCompare(a.first || ''),
    old: (a, b) => (a.first || '').localeCompare(b.first || ''),
    num: (a, b) => (a.num ?? 1e9) - (b.num ?? 1e9) || a.title.localeCompare(b.title),
    long: (a, b) => b.loc - a.loc,
    edits: (a, b) => b.commits - a.commits || b.loc - a.loc,
  }[state.sort];
  return list.sort(cmp);
}

function renderList(onlyResults) {
  if (!onlyResults || !$('#results')) {
    app.innerHTML = `
      <div class="page-head"><div><h1>문제 목록</h1><p class="sub">기법을 여러 개 고르면 모두 사용한 문제만 남습니다.</p></div></div>
      <div class="filters">
        <input type="search" id="lsearch" placeholder="번호, 제목, 기법" value="${esc(state.q)}">
        <div class="seg" id="plat">
          <button data-v="all">전체</button><button data-v="boj">백준</button><button data-v="programmers">프로그래머스</button>
        </div>
        <select id="sort" aria-label="정렬">
          <option value="new">최근 푼 순</option><option value="old">오래된 순</option><option value="num">문제 번호순</option>
          <option value="long">코드가 긴 순</option><option value="edits">많이 고친 순</option>
        </select>
      </div>
      <div class="tech-filter" id="tf">${techOrder.map(t => `<button class="tf" data-t="${t}" title="${esc(TECH_DESC[t] || '')}">${esc(tname(t))}<span class="n">${techCount[t]}</span></button>`).join('')}</div>
      <div class="result-meta" id="rmeta"></div>
      <div id="results"></div>`;
    $('#lsearch').addEventListener('input', e => { state.q = e.target.value; gsearch.value = state.q; renderList(true); });
    $('#plat').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.plat = b.dataset.v; renderList(true); });
    $('#sort').value = state.sort;
    $('#sort').addEventListener('change', e => { state.sort = e.target.value; renderList(true); });
    $('#tf').addEventListener('click', e => {
      const b = e.target.closest('.tf'); if (!b) return;
      const t = b.dataset.t; state.techs.has(t) ? state.techs.delete(t) : state.techs.add(t); renderList(true);
    });
  }
  if ($('#lsearch') && document.activeElement !== $('#lsearch')) $('#lsearch').value = state.q;
  document.querySelectorAll('#plat button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === state.plat));
  document.querySelectorAll('#tf .tf').forEach(b => b.setAttribute('aria-pressed', state.techs.has(b.dataset.t)));
  const list = filtered();
  const active = state.techs.size || state.plat !== 'all' || state.q;
  $('#rmeta').innerHTML = `<span><b style="color:var(--ink)">${list.length}</b>개 문제</span>
    ${active ? '<button class="linkish" id="clear">필터 초기화</button>' : ''}`;
  $('#clear')?.addEventListener('click', () => { resetFilters(); renderList(); });
  $('#results').innerHTML = list.length ? `<div class="cards">${list.map(card).join('')}</div>` : '<div class="card empty">조건에 맞는 문제가 없습니다.</div>';
}

function card(p) {
  const tags = [...p.techs].sort((a, b) => p.explicit.includes(b) - p.explicit.includes(a));
  const shown = tags.slice(0, 4);
  return `<a class="card pcard" href="${href(p)}">
    <div class="row"><span class="plat">${platName(p)}</span>${p.num != null ? `<span class="num">${p.num}</span>` : ''}${SIMS[p.id] ? '<span class="simtag" title="단계별 시뮬레이션 있음"><svg width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg><span class="vh">시뮬레이션 있음</span></span>' : ''}</div>
    <div class="t">${esc(p.title)}</div>
    ${tags.length ? `<div class="chips">${shown.map(t => `<span class="chip${p.explicit.includes(t) ? ' tagged' : ''}">${esc(tname(t))}</span>`).join('')}${tags.length > 4 ? `<span class="chip more">+${tags.length - 4}</span>` : ''}</div>` : '<div class="chips"><span class="chip more">감지된 기법 없음</span></div>'}
    <div class="meta"><span>${fmtDate(p.first)}</span><span>${p.loc}줄</span><span>메서드 ${p.methods.filter(m => !m.ctor).length}</span>${p.commits > 1 ? `<span>수정 ${p.commits - 1}회</span>` : ''}</div>
  </a>`;
}

// ───────── 자바 하이라이터 ─────────
const JKW = new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var record true false null'.split(' '));
function highlight(src) {
  const out = []; let line = '';
  const push = (cls, text) => {
    const parts = text.split('\n');
    parts.forEach((part, i) => {
      if (i > 0) { out.push(line); line = ''; }
      if (part) line += cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part);
    });
  };
  const re = /(\/\/[^\n]*)|(\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*")|('(?:[^'\\\n]|\\.)*')|(@\w+)|(\b\d[\d_]*(?:\.\d+)?[lLfFdD]?\b|\b0[xX][\da-fA-F_]+\b)|([A-Za-z_$][\w$]*)(\s*\()?|(\s+)|([^\sA-Za-z_$\d"'\/@]+|\/)/g;
  let m;
  while ((m = re.exec(src))) {
    if (m[1] || m[2]) push('tk-co', m[0]);
    else if (m[3] || m[4]) push('tk-st', m[0]);
    else if (m[5]) push('tk-an', m[0]);
    else if (m[6]) push('tk-nu', m[0]);
    else if (m[7]) {
      const w = m[7];
      if (JKW.has(w)) push('tk-kw', w);
      else if (m[8]) push('tk-fn', w);
      else if (/^[A-Z]/.test(w) && !/^[A-Z0-9_]+$/.test(w)) push('tk-ty', w);
      else push('', w);
      if (m[8]) push('', m[8]);
    }
    else push('', m[0]);
  }
  out.push(line);
  return out;
}

// ───────── 호출 구조도 ─────────
function callGraph(p) {
  const own = p.methods.filter(m => m.owner === p.mainClass && !m.ctor);
  const names = [...new Set(own.map(m => m.name))];
  if (!names.length) return '<p class="muted" style="margin:0;font-size:13px">메서드를 찾지 못했습니다.</p>';
  const info = Object.fromEntries(names.map(n => {
    const ms = own.filter(m => m.name === n);
    return [n, { name: n, line: ms[0].line, size: ms.reduce((s, m) => s + m.size, 0), over: ms.length }];
  }));
  const edges = p.calls.filter(e => info[e.from] && info[e.to]);
  const entry = names.find(n => n === 'main') || names.find(n => n === 'solution') || names[0];
  const level = { [entry]: 0 };
  const q = [entry];
  while (q.length) {
    const n = q.shift();
    for (const e of edges) if (e.from === n && level[e.to] == null) { level[e.to] = level[n] + 1; q.push(e.to); }
  }
  const maxLv = Math.max(...Object.values(level));
  const orphans = names.filter(n => level[n] == null);
  // 행 구성 (한 행에 최대 3개)
  const rows = [];
  for (let lv = 0; lv <= maxLv; lv++) {
    const ns = names.filter(n => level[n] === lv).sort((a, b) => info[a].line - info[b].line);
    for (let i = 0; i < ns.length; i += 3) rows.push({ ns: ns.slice(i, i + 3), orphan: false });
  }
  for (let i = 0; i < orphans.length; i += 3) rows.push({ ns: orphans.slice(i, i + 3), orphan: true });

  const W = 344, NH = 40, GAP_Y = 30, PAD = 8, LOOP = 18;
  const pos = {};
  rows.forEach((r, ri) => {
    const cols = r.ns.length;
    const avail = W - PAD * 2 - LOOP;
    const cw = avail / cols;
    r.ns.forEach((n, ci) => {
      const nw = Math.min(cw - 12, Math.max(78, n.length * 7.6 + 26));
      const cx = PAD + cw * ci + cw / 2;
      pos[n] = { x: cx - nw / 2, y: PAD + ri * (NH + GAP_Y), w: nw, h: NH, row: ri, orphan: r.orphan };
    });
  });
  const H = PAD * 2 + rows.length * (NH + GAP_Y) - GAP_Y + (orphans.length ? 18 : 0);
  if (orphans.length) {
    const firstOrphanRow = rows.findIndex(r => r.orphan);
    for (const n of names) if (pos[n].row >= firstOrphanRow) pos[n].y += 18;
  }
  let s = `<svg class="graph-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="메서드 호출 구조도">
    <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="var(--axis)"/></marker>
    <marker id="ahs" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="var(--accent)"/></marker></defs>`;
  if (orphans.length) {
    const y = pos[orphans[0]].y - 14;
    s += `<text class="sz" x="${PAD}" y="${y}">진입점에서 직접 호출되지 않는 메서드</text>`;
  }
  for (const e of edges) {
    const a = pos[e.from], b = pos[e.to];
    if (e.from === e.to) {
      const x = a.x + a.w, y = a.y + 10;
      s += `<path class="edge self" data-f="${esc(e.from)}" data-t="${esc(e.to)}" d="M${x},${y} C${x + 22},${y - 8} ${x + 22},${y + 28} ${x + 1},${y + 20}" marker-end="url(#ahs)"/>`;
      continue;
    }
    const ax = a.x + a.w / 2, bx = b.x + b.w / 2;
    let d;
    if (b.y > a.y) {
      const y1 = a.y + a.h, y2 = b.y - 2, my = (y1 + y2) / 2;
      d = `M${ax},${y1} C${ax},${my} ${bx},${my} ${bx},${y2}`;
    } else if (b.y === a.y) {
      const dir = bx > ax ? 1 : -1;
      const x1 = dir > 0 ? a.x + a.w : a.x, x2 = dir > 0 ? b.x - 2 : b.x + b.w + 2, y = a.y + a.h / 2;
      d = `M${x1},${y} C${(x1 + x2) / 2},${y - 18} ${(x1 + x2) / 2},${y - 18} ${x2},${y}`;
    } else {
      const x1 = a.x, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y + b.h / 2;
      const cx = Math.min(x1, x2) - 22;
      d = `M${x1},${y1} C${cx},${y1} ${cx},${y2} ${x2 - 2},${y2}`;
    }
    s += `<path class="edge" data-f="${esc(e.from)}" data-t="${esc(e.to)}" d="${d}" marker-end="url(#ah)"/>`;
  }
  const recSet = new Set(edges.filter(e => e.from === e.to).map(e => e.from));
  for (const n of names) {
    const a = pos[n], inf = info[n];
    const cls = ['node', n === entry ? 'entry' : '', a.orphan ? 'orphan' : '', recSet.has(n) ? 'rec' : ''].join(' ');
    const maxChars = Math.floor((a.w - 16) / 7.4);
    const shown = n.length > maxChars ? n.slice(0, maxChars - 1) + '…' : n;
    s += `<g class="${cls}" data-m="${esc(n)}" data-line="${inf.line}" tabindex="0">
      <rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="8"/>
      <text x="${a.x + a.w / 2}" y="${a.y + 17}" text-anchor="middle">${esc(shown)}</text>
      <text class="sz" x="${a.x + a.w / 2}" y="${a.y + 31}" text-anchor="middle">${inf.size}줄${inf.over > 1 ? ` · ${inf.over}개 오버로드` : ''}${recSet.has(n) ? ' · 재귀' : ''}</text>
    </g>`;
  }
  return s + '</svg>';
}

// ───────── 문제별 시뮬레이션 카드 ─────────
// 원문 주소: 백준은 번호로, 프로그래머스는 시뮬레이션에 적어 둔 url로
function probUrl(p, sim = SIMS[p.id]) {
  if (p.platform === 'boj' && p.num != null) return `https://www.acmicpc.net/problem/${p.num}`;
  return sim?.url || '';
}
function simCard(p, sim) {
  const pre = s => `<pre class="sim-pre">${esc(s)}</pre>`;
  return `<div class="card sim-card">
    <div class="card-h"><h2>예시 입력으로 따라가기</h2><span class="hint">작은 입력을 직접 만들어 내 풀이를 실행한 결과</span></div>
    <div class="card-b">
      <div class="sim-top">
        <div class="sim-text">
          <p><b>문제 요약</b> ${esc(sim.summary)}${probUrl(p, sim) ? ` <a class="ext" href="${probUrl(p, sim)}" target="_blank" rel="noopener">원문 ↗</a>` : ''}</p>
          <p><b>풀이 아이디어</b> ${esc(sim.idea)}</p>
        </div>
        <div class="sim-io">
          <div><div class="lbl">${sim.call ? '예시 매개변수' : '예시 입력'}</div>${pre(sim.input)}</div>
          <div><div class="lbl">${sim.call ? '내 풀이 반환값' : '내 풀이 실행 결과'}</div>${pre(sim.output)}</div>
          <p class="sim-note">${esc(sim.inputNote)}</p>
        </div>
      </div>
      ${playerHtml(sim, sourceCodeHtml(p.source, sim.ranges), false)}
    </div>
  </div>`;
}

// ───────── 상세 ─────────
function renderDetail(p, preTech) {
  const sim = SIMS[p.id];
  const idx = sortedByDate.indexOf(p);
  const prev = sortedByDate[idx - 1], next = sortedByDate[idx + 1];
  const techs = [...p.techs].sort((a, b) => (p.explicit.includes(b) - p.explicit.includes(a)) || ((p.evidence[b]?.length ? 1 : 0) - (p.evidence[a]?.length ? 1 : 0)));
  const ownMethods = p.methods.filter(m => !m.ctor);
  const msgDiffers = p.commitMsg && !p.commitMsg.replace(/\s/g, '').includes(p.title.replace(/\s/g, ''));
  const orderLabel = idx >= 0 ? `${idx + 1}번째로 푼 문제` : '';

  app.innerHTML = `
    <a class="crumb" href="#/list"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>문제 목록</a>
    <div class="detail-head">
      <div class="row1"><span class="plat">${platName(p)}</span>${p.num != null ? `<span class="muted" style="font-variant-numeric:tabular-nums">${p.num}번</span>` : ''}
        ${probUrl(p) ? `<a class="ext" href="${probUrl(p)}" target="_blank" rel="noopener">문제 보기 ↗</a>` : ''}</div>
      <h1>${esc(p.title)}</h1>
      <div class="facts">
        <span>처음 커밋 <b>${fmtDate(p.first)}</b></span>
        ${p.commits > 1 ? `<span>수정 <b>${p.commits - 1}</b>회 (마지막 ${fmtDate(p.last)})</span>` : ''}
        <span>코드 <b>${p.loc}</b>줄</span>
        <span>메서드 <b>${ownMethods.length}</b>개</span>
        <span>반복문 최대 <b>${p.loopDepth}</b>중 중첩</span>
        ${p.io.length ? `<span>입출력 <b>${p.io.join(', ')}</b></span>` : ''}
        ${orderLabel ? `<span class="muted">${orderLabel}</span>` : ''}
      </div>
      ${msgDiffers ? `<div class="note">커밋 메모: ${esc(p.commitMsg)}</div>` : ''}
    </div>
    ${sim ? simCard(p, sim) : ''}
    <div class="detail">
      <div class="side">
        <div class="card"><div class="card-h"><h2>사용한 기법</h2><span class="hint">누르면 근거 줄 표시</span></div>
          <div class="card-b">${techs.length ? `<div class="tech-list">${techs.map(t => {
            const ev = p.evidence[t] || [], tagged = p.explicit.includes(t);
            const srcLabel = tagged && ev.length ? '태그 + 감지' : tagged ? '직접 태그' : '자동 감지';
            return `<button class="tech-item" data-t="${t}" aria-pressed="false"${ev.length ? '' : ' data-noev="1"'}>
              <div class="top"><span class="dot${tagged ? '' : ' hollow'}"></span><span class="nm">${esc(tname(t))}</span><span class="src">${srcLabel}</span></div>
              <div class="tech-desc">${esc(TECH_DESC[t] || '')}</div>
              ${ev.length ? `<div class="lines">${ev.slice(0, 10).map(l => `<span>L${l}</span>`).join('')}${ev.length > 10 ? `<span>+${ev.length - 10}</span>` : ''}</div>` : ''}
            </button>`; }).join('')}</div>` : '<p class="muted" style="margin:0;font-size:13.5px">코드 패턴으로 감지된 기법이 없습니다. 구현·수학 계열 문제일 가능성이 큽니다.</p>'}
          ${p.extraTags.length ? `<div class="chips" style="margin-top:10px">${p.extraTags.map(t => `<span class="chip tagged">${esc(t)}</span>`).join('')}</div>` : ''}
          ${(() => { const ids = [...new Set(techs.map(t => ANIM_OF[t]).filter(Boolean))];
            return ids.length ? `<div class="anim-links"><span>동작 원리 보기</span>${ids.map(a => `<a href="#/algo/${a}">${esc(ANIM[a].name)} ▶</a>`).join('')}</div>` : ''; })()}
          </div></div>
        <div class="card"><div class="card-h"><h2>호출 구조도</h2><span class="hint">노드를 누르면 코드로</span></div>
          <div class="card-b">${callGraph(p)}
            <div class="graph-legend"><span><i style="background:var(--accent)"></i>진입점</span><span><i style="border:1.5px solid var(--accent)"></i>재귀 메서드</span><span><i style="border:1px dashed var(--axis)"></i>호출 경로 밖</span></div>
          </div></div>
        ${p.fields.length ? `<div class="card"><div class="card-h"><h2>전역 상태</h2><span class="hint">클래스 필드 ${p.fields.length}개</span></div>
          <div class="card-b"><div class="kv">${p.fields.map(f => `<button data-line="${f.line}"><span class="ty">${esc(f.type)}</span><span>${esc(f.name)}</span><span class="ln">L${f.line}</span></button>`).join('')}</div></div></div>` : ''}
        ${p.classes.length ? `<div class="card"><div class="card-h"><h2>직접 만든 타입</h2></div>
          <div class="card-b"><div class="kv">${p.classes.map(c => `<button data-line="${c.line}" data-end="${c.endLine}"><span class="ty">${esc(c.kind)}</span><span>${esc(c.name)}</span><span class="ln">L${c.line}–${c.endLine}</span></button>`).join('')}</div></div></div>` : ''}
      </div>
      <div class="card code-card">
        <div class="code-bar"><span class="fname">${esc(p.file)}</span><span class="sel" id="sel"></span></div>
        <div class="code-scroll" id="codeScroll"><pre class="code" id="code"></pre></div>
      </div>
    </div>
    <div class="pager">
      ${prev ? `<a class="card" href="${href(prev)}"><div class="dir">← 이전에 푼 문제 · ${fmtDate(prev.first)}</div><div class="nm">${esc(label(prev))}</div></a>` : '<span></span>'}
      ${next ? `<a class="card" href="${href(next)}" style="text-align:right"><div class="dir">다음에 푼 문제 · ${fmtDate(next.first)} →</div><div class="nm">${esc(label(next))}</div></a>` : '<span></span>'}
    </div>`;

  // 코드 렌더
  const hl = highlight(p.source);
  const starts = new Set(p.methods.map(m => m.line));
  $('#code').innerHTML = hl.map((h, i) => `<div class="cl${starts.has(i + 1) ? ' mstart' : ''}" data-l="${i + 1}"><span class="no">${i + 1}</span><span class="tx">${h || ' '}</span></div>`).join('');
  const lineEl = n => $(`#code .cl[data-l="${n}"]`);
  const scroller = $('#codeScroll');
  const scrollToLine = n => {
    const el = lineEl(n); if (!el) return;
    scroller.scrollTo({ top: el.offsetTop - scroller.clientHeight / 3, behavior: 'smooth' });
    if (matchMedia('(max-width: 980px)').matches) $('.code-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const clearMarks = () => document.querySelectorAll('#code .cl.hl, #code .cl.inrange').forEach(e => e.classList.remove('hl', 'inrange'));
  const setRange = (a, b, title) => {
    clearMarks();
    for (let i = a; i <= b; i++) lineEl(i)?.classList.add('inrange');
    $('#sel').textContent = title || '';
  };
  const flash = n => { const el = lineEl(n); if (!el) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); };

  app.querySelectorAll('.tech-item').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') === 'true';
    app.querySelectorAll('.tech-item').forEach(x => x.setAttribute('aria-pressed', 'false'));
    clearMarks(); $('#sel').textContent = '';
    if (on) return;
    b.setAttribute('aria-pressed', 'true');
    const ev = p.evidence[b.dataset.t] || [];
    if (!ev.length) { $('#sel').textContent = '파일명·커밋 태그로만 표시됨'; return; }
    ev.forEach(l => lineEl(l)?.classList.add('hl'));
    $('#sel').textContent = `${tname(b.dataset.t)} · 근거 ${ev.length}줄`;
    scrollToLine(ev[0]);
  }));
  app.querySelectorAll('.graph-svg .node').forEach(g => {
    const go = () => {
      const name = g.dataset.m;
      const ms = p.methods.filter(m => m.name === name && m.owner === p.mainClass && !m.ctor);
      app.querySelectorAll('.tech-item').forEach(x => x.setAttribute('aria-pressed', 'false'));
      clearMarks();
      ms.forEach(m => { for (let i = m.line; i <= m.endLine; i++) lineEl(i)?.classList.add('inrange'); });
      $('#sel').textContent = `${name}() · L${ms[0].line}–${ms[0].endLine}`;
      scrollToLine(ms[0].line); flash(ms[0].line);
    };
    g.addEventListener('click', go);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    g.addEventListener('mouseenter', ev => {
      app.querySelectorAll('.graph-svg .edge').forEach(e => e.classList.toggle('hl', e.dataset.f === g.dataset.m || e.dataset.t === g.dataset.m));
      const name = g.dataset.m;
      const callers = [...new Set(p.calls.filter(e => e.to === name && e.from !== name).map(e => e.from))];
      const callees = [...new Set(p.calls.filter(e => e.from === name && e.to !== name).map(e => e.to))];
      const m = p.methods.find(x => x.name === name && x.owner === p.mainClass);
      showTip(`<b>${esc(m.ret)} ${esc(name)}(${esc(m.params)})</b>${callers.length ? '<br>호출하는 곳: ' + esc(callers.join(', ')) : ''}${callees.length ? '<br>부르는 메서드: ' + esc(callees.join(', ')) : ''}`, ev);
    });
    g.addEventListener('mousemove', ev => showTip(tip.innerHTML, ev));
    g.addEventListener('mouseleave', () => { hideTip(); app.querySelectorAll('.graph-svg .edge.hl').forEach(e => e.classList.remove('hl')); });
  });
  app.querySelectorAll('.kv button').forEach(b => b.addEventListener('click', () => {
    const a = Number(b.dataset.line), e = Number(b.dataset.end || a);
    app.querySelectorAll('.tech-item').forEach(x => x.setAttribute('aria-pressed', 'false'));
    setRange(a, e, b.textContent.replace(/\s+/g, ' ').trim());
    scrollToLine(a); flash(a);
  }));

  if (sim) mountPlayer(sim, p.id);

  // 대표 풀이에서 넘어온 경우 해당 기법의 근거 줄을 바로 표시
  if (preTech) {
    const b = app.querySelector(`.tech-item[data-t="${CSS.escape(preTech)}"]`);
    if (b) requestAnimationFrame(() => b.click());
  }
}

route();
