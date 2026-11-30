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
