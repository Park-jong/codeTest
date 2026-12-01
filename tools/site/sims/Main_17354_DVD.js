// ───────── 17354 DVD ─────────
{
  const w = 2, h = 1, TW = 9, TH = 6, X = 3, Y = 2, VX = 1, VY = 1;

  SIMS['Main_17354_DVD'] = {
    summary: `TV 화면 안에서 직사각형 DVD 로고가 가로·세로 속도 ±1로 움직이다가, 벽에 닿으면 그 방향 속도가 반대로 바뀝니다. 로고가 화면의 꼭짓점에 처음 닿을 때까지 걸리는 시간을 구하고, 영원히 닿지 않으면 -1입니다.`,
    idea: `로고의 왼쪽 위 꼭짓점만 보면, 0 ≤ x ≤ W - w, 0 ≤ y ≤ H - h 범위 안에서 대각선으로 튕기는 점입니다. 1초씩 움직이지 않고 "다음 벽에 닿을 때까지"를 한 번에 이동합니다(가로 벽까지 거리와 세로 벽까지 거리 중 작은 값). 두 거리가 같으면 꼭짓점이라 멈춥니다. 같은 벽 위치로 돌아오면 같은 궤도를 반복하므로 -1입니다.`,
    input: `${w} ${h} ${TW} ${TH}\n${X} ${Y}\n${VX} ${VY}`,
    output: '18',
    inputNote: `로고 2×1, 화면 9×6이라 왼쪽 위 점은 가로 0~7, 세로 0~5에서 움직입니다. 벽에 다섯 번 튕긴 뒤 여섯 번째 이동에서 꼭짓점에 닿습니다.`,
    ranges: [[32, 59]],
    legend: [['cur', '로고의 현재 위치'], ['path', '지나온 궤적 (왼쪽 위 꼭짓점)']],
    gen() {
      const W = TW - w, H = TH - h;
      const p = { x: X, y: Y, vx: VX, vy: VY };
      const rec = recorder();
      const trail = [[X, Y]];
      let time = 0;
      const st = { x: X, y: Y, trail: trail.slice(), corner: false };
      const vars = () => [['위치', `(${st.x}, ${st.y})`], ['속도', `(${p.vx > 0 ? '+' : '-'}1, ${p.vy > 0 ? '+' : '-'}1)`], ['time', time]];
      rec.push(33, `로고 왼쪽 위 꼭짓점이 (${X}, ${Y})에서 속도 (${VX > 0 ? '+' : '-'}1, ${VY > 0 ? '+' : '-'}1)로 출발합니다. 이 점은 가로 0~${W}, 세로 0~${H} 안에서 움직입니다.`, st, vars());
      const move = () => {
        const dx = p.vx > 0 ? W - p.x : p.x, dy = p.vy > 0 ? H - p.y : p.y, m = Math.min(dx, dy);
        p.x += p.vx * m; p.y += p.vy * m;
        const hitX = m === dx, hitY = m === dy;
        if (hitX) p.vx = -p.vx;
        if (hitY) p.vy = -p.vy;
        return { m, hitX, hitY, dx, dy };
      };
      let r = move(); time += r.m; trail.push([p.x, p.y]);
      const sx = p.x, sy = p.y;
      const say = (r, line) => {
        Object.assign(st, { x: p.x, y: p.y, trail: trail.slice(), corner: r.hitX && r.hitY });
        const wall = r.hitX && r.hitY ? '꼭짓점' : r.hitX ? `${p.x === 0 ? '왼쪽' : '오른쪽'} 벽` : `${p.y === 0 ? '위쪽' : '아래쪽'} 벽`;
        rec.push(line, `가로로 벽까지 ${r.dx}, 세로로 벽까지 ${J(r.dy, '이라/라')} ${r.m}초 움직여 (${p.x}, ${p.y})의 ${wall}에 닿습니다.${r.hitX && r.hitY ? '' : ` ${r.hitX ? '가로' : '세로'} 속도를 뒤집습니다.`} 지금까지 ${time}초.`, st, vars());
      };
      say(r, 33);
      let ans = time;
      while ((p.x !== W && p.x !== 0) || (p.y !== 0 && p.y !== H)) {
        r = move(); time += r.m; trail.push([p.x, p.y]); ans = time;
        say(r, 37);
        if (p.x === sx && p.y === sy) { ans = -1; break; }
      }
      Object.assign(st, { corner: ans >= 0 });
      rec.push(43, ans >= 0 ? `꼭짓점 (${p.x}, ${p.y})에 닿았습니다. 기다려야 하는 시간은 ${ans}초이고, 실제 실행 결과와 같습니다.` : `처음 닿았던 벽 위치로 돌아와 같은 궤도를 반복하므로 꼭짓점에 닿지 않습니다. -1을 출력합니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 46, X0 = 20, Y0 = 20;
      let o = `<rect x="${X0}" y="${Y0}" width="${TW * U}" height="${TH * U}" rx="6" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
      const W = TW - w, H = TH - h;
      o += `<rect x="${X0}" y="${Y0}" width="${W * U}" height="${H * U}" style="fill:none;stroke:var(--line);stroke-dasharray:4 4"/>`;
      for (let gx = 0; gx <= W; gx++) o += `<text class="cn" x="${X0 + gx * U}" y="${Y0 - 6}" text-anchor="middle">${gx}</text>`;
      for (let gy = 0; gy <= H; gy++) o += `<text class="cn" x="${X0 - 6}" y="${Y0 + gy * U + 4}" text-anchor="end">${gy}</text>`;
      const pts = s.trail.map(([x, y]) => `${X0 + x * U},${Y0 + y * U}`).join(' ');
      o += `<polyline points="${pts}" style="fill:none;stroke:var(--hi);stroke-width:3"/>`;
      s.trail.forEach(([x, y]) => { o += `<circle cx="${X0 + x * U}" cy="${Y0 + y * U}" r="4" style="fill:var(--hi)"/>`; });
      o += `<g class="ac cur"><rect x="${X0 + s.x * U}" y="${Y0 + s.y * U}" width="${w * U}" height="${h * U}" rx="6" style="opacity:.85"/><text x="${X0 + (s.x + w / 2) * U}" y="${Y0 + (s.y + h / 2) * U + 5}" text-anchor="middle">DVD</text></g>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + TW * U} ${Y0 * 2 + TH * U}" role="img" aria-label="TV 화면과 로고 궤적">${o}</svg>`;
    },
  };
}
