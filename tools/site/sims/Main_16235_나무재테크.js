// ───────── 16235 나무 재테크 ─────────
{
  const N = 3, K = 3, A = [[2, 1, 2], [3, 2, 1], [1, 2, 3]], TREES = [[2, 2, 4], [1, 1, 3], [1, 1, 3], [3, 3, 2]];
  const dx = [-1, -1, -1, 0, 0, 1, 1, 1], dy = [-1, 0, 1, -1, 1, -1, 0, 1];

  SIMS['Main_16235_나무재테크'] = {
    summary: `N×N 땅의 칸마다 양분이 처음 5씩 있고 나무 M그루가 심겨 있습니다. 봄에는 어린 나무부터 나이만큼 양분을 먹고 한 살 먹으며(못 먹으면 죽음), 여름에는 죽은 나무가 나이/2만큼 양분이 되고, 가을에는 나이가 5의 배수인 나무가 주변 8칸에 1살 나무를 퍼뜨리고, 겨울에는 칸마다 A만큼 양분이 더해집니다. K년 뒤 살아 있는 나무 수를 구합니다.`,
    idea: `한 칸에 같은 나이의 나무가 많으므로 (나이, 그루 수) 묶음을 어린 순 연결 리스트로 관리합니다. 봄에 묶음 전체가 먹을 양분이 모자라면 먹을 수 있는 만큼만 살리고 나머지는 죽은 나무 양분으로 모아 둡니다(그 뒤 더 늙은 묶음은 모두 죽음). 가을 번식은 묶음의 그루 수만큼 한 번에 더하고, 새 1살 묶음은 리스트 맨 앞에 붙여 어린 순서를 유지합니다.`,
    input: `${N} ${TREES.length} ${K}\n${A.map(r => r.join(' ')).join('\n')}\n${TREES.map(t => t.join(' ')).join('\n')}`,
    output: '11',
    inputNote: `3×3 땅에 나무 4그루를 심고 3년을 보냅니다. (2, 2)의 4살 나무는 첫해에 5살이 되어 주변 8칸에 번식하고, (1, 1)의 3살 나무 두 그루는 양분이 모자라 한 그루만 살아남습니다.`,
    ranges: [[49, 135]],
    legend: [['cur', '이번 해에 번식이 일어난 칸'], ['dead', '이번 해에 나무가 죽은 칸'], ['vis', '나무가 있는 칸']],
    gen() {
      const cell = Array.from({ length: N + 1 }, () => Array.from({ length: N + 1 }, () => []));
      const ground = Array.from({ length: N + 1 }, () => Array(N + 1).fill(5));
      const death = Array.from({ length: N + 1 }, () => Array(N + 1).fill(0));
      const sorted = TREES.slice().sort((a, b) => b[2] - a[2]);
      for (const [x, y, z] of sorted) { const l = cell[x][y]; if (!l.length || l[0].age !== z) l.unshift({ age: z, count: 1 }); else l[0].count++; }
      const rec = recorder();
      const st = {};
      const total = () => { let t = 0; for (let i = 1; i <= N; i++) for (let j = 1; j <= N; j++) t += cell[i][j].reduce((s, g) => s + g.count, 0); return t; };
      const snap = (o) => Object.assign(st, { cell: cell.map(r => r.map(l => l.filter(g => g.count > 0).map(g => [g.age, g.count]))), ground: ground.map(r => r.slice()), born: [], died: [] }, o);
      const vars = () => [['해', st.year], ['살아 있는 나무', total()]];
      snap({ year: 0 });
      rec.push(56, `나무를 칸별로 (나이 × 그루 수) 묶음으로 정리했습니다. 칸 오른쪽 아래 숫자는 남은 양분입니다.`, st, vars());
      for (let y = 1; y <= K; y++) {
        const young = Array.from({ length: N + 1 }, () => Array(N + 1).fill(0));
        const died = [], born = [];
        let deadCnt = 0, bornCnt = 0;
        for (let i = 1; i <= N; i++) for (let j = 1; j <= N; j++) {
          const l = cell[i][j];
          for (let k = 0; k < l.length; k++) {
            const g = l[k];
            let mul = g.age * g.count;
            if (mul > ground[i][j]) { const c = g.count; g.count = Math.floor(ground[i][j] / g.age); mul = g.age * g.count; death[i][j] += (c - g.count) * (g.age >> 1); deadCnt += c - g.count; if (!died.some(([a, b]) => a === i && b === j)) died.push([i, j]); }
            ground[i][j] -= mul; g.age++;
            if (g.count > 0 && g.age % 5 === 0) { for (let d = 0; d < 8; d++) { const nx = i + dx[d], ny = j + dy[d]; if (nx > 0 && ny > 0 && nx <= N && ny <= N) { young[nx][ny] += g.count; bornCnt += g.count; } } born.push([i, j]); }
          }
          cell[i][j] = l.filter(g => g.count > 0);
        }
        snap({ year: y, died, born });
        rec.push(82, `${y}년째 봄·여름·가을: 어린 나무부터 양분을 먹고 한 살씩 먹습니다. ${deadCnt ? `양분이 모자라 ${deadCnt}그루가 죽어 양분이 됩니다.` : '죽은 나무는 없습니다.'} ${bornCnt ? `나이가 5의 배수가 된 나무가 주변에 1살 나무 ${bornCnt}그루를 퍼뜨립니다.` : '번식하는 나무는 없습니다.'}`, st, vars());
        for (let i = 1; i <= N; i++) for (let j = 1; j <= N; j++) {
          if (young[i][j] > 0) cell[i][j].unshift({ age: 1, count: young[i][j] });
          ground[i][j] += death[i][j] + A[i - 1][j - 1]; death[i][j] = 0;
        }
        snap({ year: y });
        rec.push(131, `${y}년째 겨울: 새로 생긴 1살 나무를 묶음 맨 앞에 붙이고, 죽은 나무 양분과 A만큼 양분을 더합니다. 살아 있는 나무는 ${total()}그루입니다.`, st, vars());
      }
      rec.push(62, `${K}년 뒤 살아 있는 나무는 ${total()}그루이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 120, X0 = 8, Y0 = 8;
      let o = '';
      for (let i = 1; i <= N; i++) for (let j = 1; j <= N; j++) {
        const x = X0 + (j - 1) * C, y = Y0 + (i - 1) * C, l = s.cell[i][j];
        const on = a => a.some(([p, q]) => p === i && q === j);
        const cls = on(s.born) ? 'cur' : on(s.died) ? 'dead' : l.length ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${x + 3}" y="${y + 3}" width="${C - 6}" height="${C - 6}" rx="8"/></g>`;
        o += `<text class="cn" x="${x + 10}" y="${y + 20}">(${i}, ${j})</text>`;
        l.slice(0, 3).forEach(([age, cnt], k) => { o += `<text x="${x + C / 2}" y="${y + 44 + k * 20}" text-anchor="middle" style="font-size:14px;font-weight:700">${age}살 × ${cnt}</text>`; });
        if (l.length > 3) o += `<text class="cn" x="${x + C / 2}" y="${y + 100}" text-anchor="middle">외 ${l.length - 3}묶음</text>`;
        o += `<text class="cn" x="${x + C - 10}" y="${y + C - 10}" text-anchor="end">양분 ${s.ground[i][j]}</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * C} ${Y0 * 2 + N * C}" role="img" aria-label="땅과 나무">${o}</svg>`;
    },
  };
}
