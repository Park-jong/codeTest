// ───────── 7569 토마토 ─────────
{
  const BOX = [[[1, 0, 0], [0, -1, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, -1], [0, 0, 0]]]; // [층][행][열]
  const H = BOX.length, N = BOX[0].length, M = BOX[0][0].length;

  SIMS['Main_7569_토마토'] = {
    summary: `상자를 H층 쌓은 창고에 익은 토마토(1), 안 익은 토마토(0), 빈칸(-1)이 있습니다. 익은 토마토는 하루마다 위·아래·앞·뒤·왼쪽·오른쪽 여섯 방향의 토마토를 익힐 때, 모두 익는 최소 일수를 구합니다(다 익을 수 없으면 -1).`,
    idea: `처음부터 익어 있는 토마토를 모두 큐에 넣고 동시에 퍼뜨리는 다중 시작점 BFS입니다. 큐에 날짜를 함께 넣어 마지막으로 꺼낸 날짜가 답이 되고, 새로 익힌 개수가 처음 안 익은 개수와 다르면 끝까지 못 익은 토마토가 있는 것입니다.`,
    input: `${M} ${N} ${H}\n${BOX.map(l => l.map(r => r.join(' ')).join('\n')).join('\n')}`,
    output: '5',
    inputNote: `3×3 상자 2층. 아래층 왼쪽 위에만 익은 토마토가 있고, 빈칸(-1) 두 곳을 돌아 위층까지 퍼집니다.`,
    ranges: [[39, 66]],
    legend: [['cur', '오늘 익은 토마토'], ['path', '이미 익은 토마토 (숫자 = 익은 날)'], ['wall', '빈칸']],
    gen() {
      const t = BOX.map(l => l.map(r => r.slice())), dayOf = BOX.map(l => l.map(r => r.map(v => v === 1 ? 0 : null)));
      const q = []; let count = 0;
      BOX.forEach((l, i) => l.forEach((r, j) => r.forEach((v, k) => { if (v === 1) q.push([i, j, k, 0]); else if (v === 0) count++; })));
      const st = { dayOf: dayOf.map(l => l.map(r => r.slice())), today: 0 };
      const rec = recorder();
      let done = 0, day = 0;
      const vars = () => [['날', st.today], ['익힌 개수', `${done} / ${count}`]];
      rec.push(39, `처음 익은 토마토 ${q.length}개를 큐에 넣습니다. 안 익은 토마토는 ${count}개입니다.`, st, vars());
      const dh = [0, 0, 0, 0, 1, -1], dx = [1, -1, 0, 0, 0, 0], dy = [0, 0, 1, -1, 0, 0];
      while (q.length) {
        const [a, b, c, d] = q.shift(); day = d;
        for (let i = 0; i < 6; i++) {
          const nh = a + dh[i], nx = b + dx[i], ny = c + dy[i];
          if (nh < 0 || nx < 0 || ny < 0 || nh >= H || nx >= N || ny >= M || t[nh][nx][ny] !== 0) continue;
          q.push([nh, nx, ny, d + 1]); t[nh][nx][ny] = 1; dayOf[nh][nx][ny] = d + 1; done++;
        }
        if (!q.length || q[0][3] > d) {
          const fresh = dayOf.flatMap((l, i) => l.flatMap((r, j) => r.map((v, k) => v === d + 1 ? `${i + 1}층(${j},${k})` : null))).filter(Boolean);
          if (fresh.length) { st.dayOf = dayOf.map(l => l.map(r => r.slice())); st.today = d + 1; rec.push(59, `${d + 1}일째: ${fresh.join(', ')}의 토마토가 익습니다.`, st, vars()); }
        }
      }
      rec.push(66, done === count ? `모두 익는 데 ${day}일이 걸리고, 실제 실행 결과와 같습니다.` : `안 익는 토마토가 있어 -1입니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52, GAP = 40, O = 8;
      let o = '';
      for (let i = 0; i < H; i++) {
        const X0 = O + i * (M * S + GAP);
        o += `<text class="cap" x="${X0}" y="16" style="font-size:13px">${i + 1}층</text>`;
        for (let j = 0; j < N; j++) for (let k = 0; k < M; k++) {
          const v = BOX[i][j][k], d = s.dayOf[i][j][k];
          const cls = v === -1 ? 'wall' : d == null ? '' : d === s.today && s.today > 0 ? 'cur' : 'path';
          o += `<g class="ac ${cls}"><rect x="${X0 + k * S + 2}" y="${24 + j * S + 2}" width="${S - 4}" height="${S - 4}" rx="7"/><text x="${X0 + k * S + S / 2}" y="${24 + j * S + S / 2 + 5}" text-anchor="middle">${d == null ? '' : d}</text></g>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + H * (M * S) + (H - 1) * GAP} ${30 + N * S}" role="img" aria-label="층별 토마토 상자">${o}</svg>`;
    },
  };
}
