// 그리기 도구와 공통 함수. tools/site/bundle.mjs가 anim/helpers.js → techniques.js → player.js 순서로 이어 붙여 페이지에 넣는다.
// 각 애니메이션은 ① 무작위 입력을 만들고 ② 알고리즘을 실제로 돌리며 단계마다 상태 스냅숏(frame)을 쌓고
// ③ 프레임 하나를 SVG로 그린다. 프레임을 미리 다 만들어 두므로 앞뒤로 자유롭게 넘길 수 있다.
// (esc, app, $, techCount, repCandidates, href, platName 등은 app.js에 있고, 호출 시점에만 쓴다)

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const rint = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
function shuffle(rng, arr) {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}
// 숫자·글자 뒤에 붙는 조사를 받침에 맞게 고른다. J(5, '을/를') → "5를", J(3, '으로/로') → "3으로"
function J(w, pair) {
  const [a, b] = pair.split('/'), str = String(w), ch = str.replace(/[\)\]]+$/, '').slice(-1);
  let batchim = false, rieul = false;
  if (/[0-9]/.test(ch)) { batchim = '01366780'.includes(ch) && ch !== '2'; rieul = '178'.includes(ch); }
  else if (/[가-힣]/.test(ch)) { const k = (ch.charCodeAt(0) - 0xAC00) % 28; batchim = k > 0; rieul = k === 8; }
  if (a === '으로') return str + (batchim && !rieul ? '으로' : '로');
  return str + (batchim ? a : b);
}
function recorder() {
  const frames = [];
  return { frames, push(line, msg, st, vars) { frames.push({ line, msg, vars: vars || [], s: structuredClone(st) }); } };
}
// 목록을 짧게: 앞에서 max개 (fromEnd면 뒤에서 max개)
function listText(arr, max = 8, fromEnd = false) {
  if (!arr.length) return '비어 있음';
  if (arr.length <= max) return arr.join(' ');
  return fromEnd ? '… ' + arr.slice(-max).join(' ') : arr.slice(0, max).join(' ') + ` … 외 ${arr.length - max}개`;
}

// ───────── 격자 ─────────
const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
function nbrs(u, R, C) {
  const r = Math.floor(u / C), c = u % C, out = [];
  for (const [dr, dc] of DIRS) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nr < R && nc >= 0 && nc < C) out.push(nr * C + nc); }
  return out;
}
function bfsDist(wall, R, C, s) {
  const d = Array(R * C).fill(-1); d[s] = 0; const q = [s];
  while (q.length) { const u = q.shift(); for (const v of nbrs(u, R, C)) if (!wall[v] && d[v] < 0) { d[v] = d[u] + 1; q.push(v); } }
  return d;
}
// 시작(왼쪽 열)에서 목표(오른쪽 열)까지 길이 있는 미로
function makeMaze(rng, R, C, p) {
  for (let t = 0; t < 300; t++) {
    const wall = Array.from({ length: R * C }, () => rng() < p);
    const s = rint(rng, 0, R - 1) * C, g = rint(rng, 0, R - 1) * C + C - 1;
    wall[s] = wall[g] = false;
    if (bfsDist(wall, R, C, s)[g] >= C) return { wall, s, g };
  }
  return { wall: Array(R * C).fill(false), s: 0, g: R * C - 1 };
}
const rc = (u, C) => `(${Math.floor(u / C)},${u % C})`;

function gridSvg(R, C, cell) {
  const S = Math.min(52, Math.floor(472 / C)), W = C * S + 8, H = R * S + 8;
  let s = '';
  for (let i = 0; i < R * C; i++) {
    const x = 4 + (i % C) * S, y = 4 + Math.floor(i / C) * S, o = cell(i);
    s += `<g class="ac ${o.cls || ''}"><rect x="${x + 1.5}" y="${y + 1.5}" width="${S - 3}" height="${S - 3}" rx="6"/>`;
    if (o.t != null && o.t !== '') s += `<text x="${x + S / 2}" y="${y + S / 2 + 5}" text-anchor="middle">${o.t}</text>`;
    if (o.corner != null) s += `<text class="cn" x="${x + 6}" y="${y + 14}">${o.corner}</text>`;
    if (o.sub != null) s += `<text class="cn" x="${x + S - 6}" y="${y + S - 6}" text-anchor="end">${o.sub}</text>`;
    s += '</g>';
  }
  return `<svg class="anim-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="격자">${s}</svg>`;
}

// ───────── 배열 ─────────
// opt: cls(i), marks {i: ['lo', ...]}, range [a, b, label], caption, base(첫 인덱스 번호)
function arraySvg(vals, opt = {}) {
  const n = vals.length, S = Math.min(46, Math.floor(472 / n)), W = n * S + 8;
  const top = opt.range || opt.caption ? 34 : 8, H = top + S + 52;
  let s = '';
  if (opt.caption) s += `<text class="cap" x="4" y="16">${opt.caption}</text>`;
  if (opt.range) {
    const [a, b, label] = opt.range, x1 = 4 + a * S + 3, x2 = 4 + (b + 1) * S - 3, y = top - 8;
    s += `<g class="rng"><path d="M${x1},${y + 5} V${y} H${x2} V${y + 5}"/><text x="${(x1 + x2) / 2}" y="${y - 5}" text-anchor="middle">${label}</text></g>`;
  }
  for (let i = 0; i < n; i++) {
    const x = 4 + i * S, cls = opt.cls ? opt.cls(i) : '';
    s += `<g class="ac ${cls}"><rect x="${x + 1.5}" y="${top}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${x + S / 2}" y="${top + S / 2 + 4}" text-anchor="middle">${vals[i] ?? ''}</text></g>`;
    s += `<text class="cn" x="${x + S / 2}" y="${top + S + 12}" text-anchor="middle">${i + (opt.base || 0)}</text>`;
    const mk = opt.marks?.[i];
    if (mk?.length) s += `<text class="mk${mk.includes('mid') || mk.includes('r') ? ' strong' : ''}" x="${x + S / 2}" y="${top + S + 34}" text-anchor="middle">▲ ${mk.join('·')}</text>`;
  }
  return `<svg class="anim-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="배열">${s}</svg>`;
}

// ───────── 그래프 ─────────
const GPOS = [[50, 150], [150, 58], [150, 242], [255, 150], [360, 58], [360, 242], [450, 150]];
const GCAND = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 5], [2, 5], [4, 5], [4, 6], [5, 6]];
const GL = i => 'ABCDEFG'[i];
// 연결된 무방향 그래프 (서로 다른 가중치)
function makeGraph(rng) {
  const cand = shuffle(rng, GCAND.map(e => [...e])), par = [0, 1, 2, 3, 4, 5, 6];
  const find = x => par[x] === x ? x : (par[x] = find(par[x]));
  const pick = [];
  for (const [u, v] of cand) { if (find(u) !== find(v)) { par[find(u)] = find(v); pick.push([u, v]); } else if (rng() < 0.55) pick.push([u, v]); }
  const ws = shuffle(rng, Array.from({ length: 14 }, (_, i) => i + 1));
  return pick.map(([u, v], i) => ({ u: Math.min(u, v), v: Math.max(u, v), w: ws[i] })).sort((a, b) => a.u - b.u || a.v - b.v);
}
function graphSvg(pos, edges, node, H = 300) {
  let s = `<defs><marker id="aarr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead"/></marker></defs>`;
  for (const e of edges) {
    const [x1, y1] = pos[e.u], [x2, y2] = pos[e.v];
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), r = 21, r2 = e.dir ? 25 : 21;
    s += `<g class="ae ${e.cls || ''}"><line x1="${x1 + dx / L * r}" y1="${y1 + dy / L * r}" x2="${x2 - dx / L * r2}" y2="${y2 - dy / L * r2}"${e.dir ? ' marker-end="url(#aarr)"' : ''}/>`;
    if (e.w != null) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      s += `<rect class="wbg" x="${mx - 11}" y="${my - 10}" width="22" height="20" rx="6"/><text class="w" x="${mx}" y="${my + 4.5}" text-anchor="middle">${e.w}</text>`;
    }
    s += '</g>';
  }
  pos.forEach(([x, y], i) => {
    const o = node(i);
    s += `<g class="an ${o.cls || ''}"><circle cx="${x}" cy="${y}" r="20"/><text x="${x}" y="${y + 5}" text-anchor="middle">${o.label}</text>`;
    if (o.badge != null) {
      const by = y > H - 90 ? y + 36 : y - 30;
      s += `<g class="badge ${o.badgeCls || ''}"><rect x="${x - 19}" y="${by - 12}" width="38" height="19" rx="9.5"/><text x="${x}" y="${by + 2}" text-anchor="middle">${o.badge}</text></g>`;
    }
    s += '</g>';
  });
  return `<svg class="anim-svg" viewBox="0 0 500 ${H}" role="img" aria-label="그래프">${s}</svg>`;
}
