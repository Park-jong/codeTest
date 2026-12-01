// ───────── 1027 고층 건물 ─────────
{
  const H = [3, 6, 2, 5, 4, 1, 7, 3], N = H.length;

  SIMS['Main_1027_브루트포스_고층건물'] = {
    summary: `일직선 위 i번 위치에 높이 H[i]인 건물(선분)이 N개 서 있습니다. 두 건물의 꼭대기를 이은 선분이 사이의 다른 건물에 닿지 않으면 서로 보인다고 할 때, 가장 많은 건물이 보이는 건물에서 보이는 건물 수를 구합니다.`,
    idea: `건물마다 오른쪽과 왼쪽을 따로 봅니다. 오른쪽으로 갈 때 꼭대기로 향하는 기울기가 지금까지의 최대 기울기보다 커야만 앞 건물에 가리지 않으므로, 기울기 최댓값을 갱신할 때마다 보이는 건물로 셉니다. 왼쪽도 같은 방법이고, 기울기는 나눗셈 대신 곱셈으로 비교해 오차를 없앱니다. N이 작아 모든 건물에 대해 O(N²)으로 충분합니다.`,
    input: `${N}\n${H.join(' ')}`,
    output: '5',
    inputNote: `건물 8개입니다. 높은 건물(2번, 7번)이 가운데 낮은 건물들의 시야를 가립니다.`,
    ranges: [[15, 55]],
    legend: [['cur', '지금 보는 건물'], ['path', '보이는 건물'], ['vis', '가려서 안 보이는 건물']],
    gen() {
      const cnt = Array(N).fill(0);
      let result = 0;
      const rec = recorder();
      const st = { i: -1, see: [], cnt: [] };
      const vars = () => [['result', result]];
      rec.push(15, `건물마다 보이는 건물 수를 셉니다. 꼭대기 사이의 선분이 다른 건물에 닿으면 안 보입니다.`, st, vars());
      for (let i = 0; i < N; i++) {
        const see = [];
        let gx = 0, gy = 0;
        for (let j = i + 1; j < N; j++) {
          const sx = j - i, sy = H[j] - H[i];
          if (j === i + 1 || sy * gx > sx * gy) { gx = sx; gy = sy; cnt[i]++; see.push(j); }
        }
        gx = 0; gy = 0;
        for (let j = i - 1; j >= 0; j--) {
          const sx = j - i, sy = H[j] - H[i];
          if (j === i - 1 || sy * gx < sx * gy) { gx = sx; gy = sy; cnt[i]++; see.push(j); }
        }
        result = Math.max(result, cnt[i]);
        Object.assign(st, { i, see, cnt: cnt.slice() });
        rec.push(52, `${i + 1}번 건물: 오른쪽·왼쪽으로 기울기 최댓값이 갱신될 때만 보이므로 ${see.sort((a, b) => a - b).map(x => x + 1).join(', ')}번, 모두 ${cnt[i]}개가 보입니다. 최댓값 ${result}.`, st, vars());
      }
      Object.assign(st, { i: -1, see: [] });
      rec.push(55, `가장 많이 보이는 건물은 ${cnt.indexOf(result) + 1}번으로 ${result}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 30, BW = 54, OX = 20, base = 250, maxH = Math.max(...H);
      const X = i => OX + i * BW + BW / 2, Y = h => base - h * U;
      let o = `<line x1="${OX}" y1="${base}" x2="${OX + N * BW}" y2="${base}" style="stroke:var(--axis);stroke-width:2"/>`;
      if (s.i >= 0) s.see.forEach(j => { o += `<line x1="${X(s.i)}" y1="${Y(H[s.i])}" x2="${X(j)}" y2="${Y(H[j])}" style="stroke:var(--hi);stroke-width:2.5;stroke-dasharray:6 4"/>`; });
      H.forEach((h, i) => {
        const cls = i === s.i ? 'cur' : s.i < 0 ? '' : s.see.includes(i) ? 'path' : 'vis';
        o += `<g class="ac ${cls}"><rect x="${X(i) - 14}" y="${Y(h)}" width="28" height="${h * U}" rx="4"/></g><text class="cn" x="${X(i)}" y="${base + 16}" text-anchor="middle">${i + 1}번</text>`;
        if (s.cnt.length) o += `<text class="cn" x="${X(i)}" y="${Y(h) - 6}" text-anchor="middle">${s.cnt[i] || ''}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${OX * 2 + N * BW} ${base + 24}" role="img" aria-label="건물과 시야">${o}</svg>`;
    },
  };
}
