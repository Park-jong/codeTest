// ═══════════════ 플레이어 ═══════════════
// 동작 원리 탭(ANIM)과 문제 상세의 시뮬레이션(SIMS)이 같은 플레이어를 쓴다.
// def: { gen(rng) → frames, draw(frame) → svg, legend, code? }, 프레임의 line은 코드 패널의 data-l과 맞춘다.
const player = { def: null, key: null, frames: [], i: 0, timer: null, speed: 800, seed: {} };
try { player.speed = Number(localStorage.getItem('animSpeed')) || 800; } catch (e) {}

const ICON = {
  first: '<path d="M6 5v14M18 6l-8 6 8 6z"/>',
  prev: '<path d="M15 6l-6 6 6 6"/>',
  next: '<path d="M9 6l6 6-6 6"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/><circle cx="15" cy="9" r="1.3" fill="currentColor"/><circle cx="9" cy="15" r="1.3" fill="currentColor"/>',
};
const icon = k => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;

function stopAnim() { clearInterval(player.timer); player.timer = null; const b = document.getElementById('aplay'); if (b) b.innerHTML = icon('play') + '<span>재생</span>'; }
function animOrder() { return Object.keys(ANIM).sort((a, b) => (techCount[b] || 0) - (techCount[a] || 0)); }

// 의사 코드 패널 (동작 원리): 줄 번호 = 배열 인덱스
const pseudoCodeHtml = lines => lines.map((l, k) => `<div class="pl" data-l="${k}">${esc(l) || ' '}</div>`).join('');
// 실제 풀이 코드 패널 (시뮬레이션): 파일의 줄 번호를 그대로 쓰고, 범위 사이는 ⋯로 잇는다
function sourceCodeHtml(source, ranges) {
  const src = source.split('\n');
  const shown = ranges.flatMap(([a, b]) => src.slice(a - 1, b));
  const indent = Math.min(...shown.filter(s => s.trim()).map(s => s.match(/^\s*/)[0].replace(/\t/g, '    ').length));
  return ranges.map(([a, b]) => {
    let h = '';
    for (let n = a; n <= b; n++) h += `<div class="pl" data-l="${n}"><span class="ln">${n}</span>${esc((src[n - 1] || '').replace(/\t/g, '    ').slice(indent)) || ' '}</div>`;
    return h;
  }).join('<div class="pl gap"><span class="ln">⋯</span></div>');
}

function playerHtml(def, codeHtml, allowNew) {
  return `
    <div class="anim">
      <div class="anim-main">
        <div class="stage" id="stage"></div>
        <div class="alegend">${def.legend.map(([k, t]) => `<span><i class="sw" data-k="${k}"></i>${esc(t)}</span>`).join('')}</div>
        <div class="amsg" id="amsg" aria-live="polite"></div>
        <div class="player">
          <button class="btn ib" data-a="first" title="처음으로" aria-label="처음으로">${icon('first')}</button>
          <button class="btn ib" data-a="prev" title="이전 단계 (←)" aria-label="이전 단계">${icon('prev')}</button>
          <button class="btn primary" id="aplay" data-a="play" title="재생/멈춤 (Space)">${icon('play')}<span>재생</span></button>
          <button class="btn ib" data-a="next" title="다음 단계 (→)" aria-label="다음 단계">${icon('next')}</button>
          <input type="range" id="aseek" min="0" value="0" aria-label="단계 이동">
          <span class="pos" id="apos"></span>
          <select id="aspeed" aria-label="속도">
            <option value="1400">느리게</option><option value="800">보통</option><option value="350">빠르게</option><option value="120">아주 빠르게</option>
          </select>
          ${allowNew ? `<button class="btn" data-a="new" title="입력을 새로 만들기">${icon('dice')}<span>새 입력</span></button>` : ''}
        </div>
      </div>
      <div class="anim-side">
        <div class="pcode" id="pcode">${codeHtml}</div>
        <dl class="avars" id="avars"></dl>
      </div>
    </div>`;
}

// playerHtml로 그린 뒤 호출: 버튼을 연결하고 첫 프레임을 보여 준다
function mountPlayer(def, key) {
  stopAnim();
  player.def = def; player.key = key;
  $('#aspeed').value = String(player.speed);
  if (!$('#aspeed').value) $('#aspeed').value = '800';
  $('#aspeed').addEventListener('change', e => {
    player.speed = Number(e.target.value);
    try { localStorage.setItem('animSpeed', player.speed); } catch (err) {}
    if (player.timer) { stopAnim(); playAnim(); }
  });
  $('#aseek').addEventListener('input', e => { stopAnim(); showFrame(Number(e.target.value)); });
  app.querySelector('.player').addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'play') togglePlay();
    else if (a === 'first') { stopAnim(); showFrame(0); }
    else if (a === 'prev') stepAnim(-1);
    else if (a === 'next') stepAnim(1);
    else if (a === 'new') { stopAnim(); player.seed[key] = Math.floor(Math.random() * 1e9); buildFrames(); showFrame(0); }
  });
  buildFrames();
  showFrame(0);
}

function renderAlgo(id) {
  stopAnim();
  if (!ANIM[id]) id = ANIM[player.key] ? player.key : animOrder()[0];
  const def = ANIM[id];
  const mine = techCount[id] ? repCandidates(id) : [];
  app.innerHTML = `
    <div class="page-head"><div><h1>동작 원리</h1>
      <p class="sub">자주 쓴 기법이 어떻게 움직이는지 한 단계씩 보여 줍니다. 입력은 무작위로 만들고, 코드는 그 기법의 일반적인 형태입니다.</p></div></div>
    <div class="rep-pills" id="algoPills">${animOrder().map(a => `<a class="tf" href="#/algo/${a}" aria-pressed="${a === id}">${esc(ANIM[a].name)}${techCount[a] ? `<span class="n">${techCount[a]}</span>` : ''}</a>`).join('')}</div>
    <div class="card">
      <div class="card-h"><h2>${esc(def.name)} · ${esc(def.title)}</h2></div>
      <div class="card-b">
        <p class="anim-desc">${esc(def.desc)}</p>
        ${playerHtml(def, pseudoCodeHtml(def.code), true)}
      </div>
    </div>
    <div class="card" style="margin-top:16px">
      <div class="card-h"><h2>이 기법을 쓴 내 풀이</h2>${mine.length ? '<span class="hint">누르면 해당 기법 줄이 표시된 채로 열림</span>' : ''}</div>
      <div class="card-b">${mine.length ? `<div class="mine">${mine.slice(0, 8).map(p => `<a class="mine-item" href="${href(p)}?t=${id}"><span class="plat">${platName(p)}</span><span class="t">${esc(label(p))}</span><span class="m">${p.loc}줄</span></a>`).join('')}</div>
        ${mine.length > 8 ? `<button class="linkish" id="amineAll" style="margin-top:10px">문제 ${mine.length}개 모두 보기</button>` : ''}` : '<p class="muted" style="margin:0;font-size:14px">아직 이 기법으로 분류된 풀이가 없습니다.</p>'}</div>
    </div>`;
  $('#amineAll')?.addEventListener('click', () => { resetFilters(); state.techs.add(id); location.hash = '#/list'; });
  mountPlayer(def, id);
}

function buildFrames() {
  const key = player.key;
  if (player.seed[key] == null) player.seed[key] = 20251127;
  player.frames = player.def.gen(mulberry32(player.seed[key]));
  $('#aseek').max = player.frames.length - 1;
}

function showFrame(i) {
  const fr = player.frames;
  player.i = Math.max(0, Math.min(fr.length - 1, i));
  const f = fr[player.i];
  $('#stage').innerHTML = player.def.draw(f);
  document.querySelectorAll('#pcode .pl').forEach(el => el.classList.toggle('on', el.dataset.l === String(f.line)));
  // 코드 패널이 길어 스크롤되면, 지금 줄이 패널 안에 보이도록 옮긴다 (페이지는 움직이지 않음)
  const pc = $('#pcode'), on = pc.querySelector('.pl.on');
  if (on && pc.scrollHeight > pc.clientHeight) {
    const top = on.offsetTop, pad = 28;
    if (top < pc.scrollTop + pad || top + on.offsetHeight > pc.scrollTop + pc.clientHeight - pad) pc.scrollTop = top - pc.clientHeight / 3;
  }
  $('#amsg').textContent = f.msg;
  $('#avars').innerHTML = f.vars.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
  $('#aseek').value = player.i;
  $('#apos').textContent = `${player.i + 1} / ${fr.length}`;
}
function stepAnim(d) { stopAnim(); showFrame(player.i + d); }
function playAnim() {
  if (player.i >= player.frames.length - 1) showFrame(0);
  $('#aplay').innerHTML = icon('pause') + '<span>멈춤</span>';
  player.timer = setInterval(() => {
    if (!document.getElementById('stage')) return stopAnim();
    if (player.i >= player.frames.length - 1) return stopAnim();
    showFrame(player.i + 1);
  }, player.speed);
}
function togglePlay() { player.timer ? stopAnim() : playAnim(); }

addEventListener('keydown', e => {
  if (!document.getElementById('stage') || !player.def || e.target.closest?.('input, select, textarea, button, a') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === ' ') { e.preventDefault(); togglePlay(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); stepAnim(1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); stepAnim(-1); }
});
