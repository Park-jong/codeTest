// ───────── 32406 의좋은 형제 ─────────
{
  const AA = [3, 1, 5, 2, 4], BB = [2, 4, 1, 6, 3], N = AA.length;

  SIMS['Main_32406_greedy_의좋은형제'] = {
    summary: `형과 아우가 논을 N개씩 가지고 볏단이 쌓여 있습니다. 매일 밤 둘이 같은 i < j를 골라 자기 i번째 논의 볏단을 상대의 j번째 논으로 옮기며, 모든 볏단이 N번째 논에 모일 때까지 반복합니다. 마지막에 두 사람의 N번째 논 볏단 수의 차이로 가능한 최댓값을 구합니다.`,
    idea: `1 ~ N-2번째 논의 볏단은 옮기는 횟수를 조절해(한 번 또는 두 번 옮기기) 형과 아우 중 원하는 쪽에 보낼 수 있습니다. 그래서 그 논들은 두 볏단 중 큰 쪽을 한 사람에게, 작은 쪽을 다른 사람에게 몰면 차이가 가장 커집니다. N-1번째 논은 N번째 논으로 한 번만 옮겨야 해서 반드시 상대 쪽으로 가므로, (형 N-1 + 아우 N)과 (아우 N-1 + 형 N) 두 묶음만 비교합니다.`,
    input: `${N}\n${AA.join(' ')}\n${BB.join(' ')}`,
    output: '13',
    inputNote: `논이 5개입니다. 앞의 세 논은 큰 볏단을 한쪽으로 몰고, 마지막 두 논은 엇갈린 두 묶음 중 큰 쪽을 고릅니다.`,
    ranges: [[18, 28]],
    legend: [['path', '많은 쪽으로 모으는 볏단'], ['vis', '적은 쪽으로 가는 볏단'], ['cur', '지금 보는 논']],
    gen() {
      const rec = recorder();
      let big = 0, small = 0;
      const side = [Array(N).fill(''), Array(N).fill('')];
      const st = { side: side.map(r => r.slice()), cur: [] };
      const vars = () => [['많은 쪽 합', big], ['적은 쪽 합', small]];
      rec.push(20, `형(위)과 아우(아래)의 논별 볏단입니다. 앞의 ${N - 2}개 논부터 봅니다.`, st, vars());
      for (let i = 0; i < N - 2; i++) {
        const hi = AA[i] >= BB[i] ? 0 : 1;
        big += Math.max(AA[i], BB[i]); small += Math.min(AA[i], BB[i]);
        side[hi][i] = 'path'; side[1 - hi][i] = 'vis';
        Object.assign(st, { side: side.map(r => r.slice()), cur: [i] });
        rec.push(22, `${i + 1}번째 논: 형 ${AA[i]}, 아우 ${BB[i]} 중 큰 ${Math.max(AA[i], BB[i])}은 많은 쪽으로, 작은 ${Math.min(AA[i], BB[i])}은 적은 쪽으로 보냅니다.`.replace(/(큰|작은) (\d+)은/g, (m, w, d) => `${w} ${J(d, '은/는')}`), st, vars());
      }
      const l1 = AA[N - 2] + BB[N - 1], l2 = BB[N - 2] + AA[N - 1];
      const pick1 = l1 >= l2;
      big += Math.max(l1, l2); small += Math.min(l1, l2);
      side[0][N - 2] = pick1 ? 'path' : 'vis'; side[1][N - 1] = pick1 ? 'path' : 'vis';
      side[1][N - 2] = pick1 ? 'vis' : 'path'; side[0][N - 1] = pick1 ? 'vis' : 'path';
      Object.assign(st, { side: side.map(r => r.slice()), cur: [N - 2, N - 1] });
      rec.push(26, `마지막 두 논은 엇갈려 묶입니다: 형 ${N - 1}번째 + 아우 ${N}번째 = ${l1}, 아우 ${N - 1}번째 + 형 ${N}번째 = ${l2}. 큰 ${J(Math.max(l1, l2), '을/를')} 많은 쪽에 더합니다.`, st, vars());
      Object.assign(st, { cur: [] });
      rec.push(28, `두 사람의 볏단 차이는 최대 ${big} - ${small} = ${big - small}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 56, X0 = 60;
      let o = '';
      [['형', AA], ['아우', BB]].forEach(([nm, arr], r) => {
        const y = 24 + r * (S + 16);
        o += `<text class="cap" x="6" y="${y + S / 2 + 3}" style="font-size:14px">${nm}</text>`;
        arr.forEach((v, i) => {
          const cls = s.cur.includes(i) && !s.side[r][i] ? 'cur' : s.side[r][i];
          o += `<g class="ac ${cls}"><rect x="${X0 + i * S + 3}" y="${y}" width="${S - 6}" height="${S - 6}" rx="8"/><text x="${X0 + i * S + S / 2}" y="${y + S / 2 + 2}" text-anchor="middle">${v}</text></g>`;
          if (r === 0) o += `<text class="cn" x="${X0 + i * S + S / 2}" y="16" text-anchor="middle">${i + 1}번째</text>`;
        });
      });
      if (s.cur.length === 2) { const x1 = X0 + (N - 2) * S + S / 2, x2 = X0 + (N - 1) * S + S / 2, y1 = 24 + S - 6, y2 = 24 + S + 16; o += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--hi);stroke-width:2;stroke-dasharray:4 3"/><line x1="${x1}" y1="${y2}" x2="${x2}" y2="${y1}" style="stroke:var(--accent);stroke-width:2;stroke-dasharray:4 3"/>`; }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * S + 10} ${24 + 2 * (S + 16)}" role="img" aria-label="형과 아우의 볏단">${o}</svg>`;
    },
  };
}
