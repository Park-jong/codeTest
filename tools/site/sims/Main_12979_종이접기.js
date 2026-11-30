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
