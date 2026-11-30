// ───────── 32689 트랙 정리하기 ─────────
{
  const A0 = [0, 2, 1, 0, 0, 3], N = A0.length;

  SIMS['Main_32689_트랙정리하기'] = {
    summary: `원형 트랙에 1~N번 구역이 있고 구역마다 쓰레기가 쌓여 있습니다. 1번 구역에서 시계 방향으로 출발해, 쓰레기가 있는 구역에 닿으면 하나를 치우고 방향을 반대로 바꿉니다. 모두 치울 때까지 움직인 거리를 구합니다.`,
    idea: `달구는 결국 "시계 방향으로 가장 가까운 쓰레기 구역(left)"과 "반시계 방향으로 가장 가까운 쓰레기 구역(right)" 사이를 1번 구역을 지나며 왕복합니다. 한 번에 하나씩 시뮬레이션하면 너무 느리므로, 두 구역 중 쓰레기가 적은 쪽이 바닥날 때까지(min번)의 왕복 거리를 식 하나로 한꺼번에 더하고, 바닥난 쪽 포인터를 다음 쓰레기 구역으로 옮깁니다.`,
    input: `${N}\n${A0.join(' ')}`,
    output: '13',
    inputNote: `구역 6개, 쓰레기는 2번 구역에 2개, 3번에 1개, 6번에 3개.`,
    ranges: [[21, 51]],
    legend: [['cur', '달구 위치'], ['dep', 'left · right 구역'], ['path', '방금 쓰레기를 치운 구역'], ['vis', '남은 쓰레기']],
    gen() {
      const st = { trash: [...A0], pos: 0, walked: 0, dist: 0, left: -1, right: -1, picked: -1, chunk: 0 };
      const rec = recorder();
      const vars = calc => [['실제로 걸은 거리', st.walked], ['풀이의 distance', st.dist], ['계산', calc || '-']];
      rec.push(29, '달구가 1번 구역에서 시계 방향으로 출발합니다.', st, vars());
      // 실제 움직임(한 칸씩)을 미리 계산해 두고, 풀이의 한 묶음(min번 왕복)마다 나눠 보여 준다
      const t = [...A0]; let pos = 0, dir = 1, walked = 0; const picks = [];
      let rest = t.reduce((a, b) => a + b, 0);
      while (rest) { pos = (pos + dir + N) % N; walked++; if (t[pos]) { t[pos]--; rest--; picks.push([pos, walked]); dir = -dir; } }
      let left = 0, right = N - 1, sum = A0.reduce((a, b) => a + b, 0), pi = 0;
      const tr = st.trash;
      for (;;) {
        while (left < N && tr[left] === 0) left++;
        while (right > 0 && tr[right] === 0) right--;
        if (left > right) break;
        st.left = left; st.right = right; st.picked = -1; st.chunk++;
        if (left === right) {
          const add = N * (tr[left] - 1) + left; st.dist += add;
          rec.push(39, `쓰레기가 ${left + 1}번 구역에만 남았습니다. 남은 ${tr[left]}개는 트랙을 한 바퀴씩 돌며 치우므로 ${N} × (${tr[left]} − 1) + ${left} = ${add}를 더합니다.`, st, vars(`+${add}`));
          break;
        }
        const min = Math.min(tr[left], tr[right]);
        rec.push(42, `left = ${left + 1}번 구역(${tr[left]}개), right = ${right + 1}번 구역(${tr[right]}개). 둘 중 적은 ${min}개가 바닥날 때까지 두 구역 사이를 1번 구역을 지나 왕복합니다.`, st, vars(`min = ${min}`));
        for (let k = 0; k < min * 2 && pi < picks.length; k++, pi++) {
          const [p, w] = picks[pi]; st.trash[p]--; st.pos = p; st.walked = w; st.picked = p;
          rec.push(43, `${p + 1}번 구역의 쓰레기를 하나 치우고 방향을 바꿉니다. 지금까지 실제로 ${w}만큼 걸었습니다.`, st, vars());
        }
        // 풀이 식으로 한꺼번에 더한 값 (tr는 위에서 이미 줄어든 상태)
        const add = min * (left + N - right) * 2 - N + right; st.dist += add; sum -= min * 2;
        let extra = 0; if (sum > 0) { extra = N - right; st.dist += extra; }
        st.picked = -1;
        rec.push(48, `풀이는 이 ${min * 2}번의 왕복을 식 하나로 더합니다: ${min} × (${left} + ${N} − ${right}) × 2 − ${N} + ${right} = ${add}${extra ? `, 아직 쓰레기가 남아 다음 목표 쪽으로 가는 ${extra}도 미리 더해 distance = ${st.dist}` : ''}.`, st, vars(`+${add}${extra ? ` +${extra}` : ''}`));
      }
      st.left = st.right = -1; st.picked = -1;
      rec.push(51, `쓰레기를 모두 치웠습니다. 총 이동 거리는 ${st.dist}이고, 한 칸씩 걸어 본 거리 ${J(st.walked, '과/와')} 같습니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, cx = 250, cy = 165, Rr = 120;
      let o = `<circle class="trackc" cx="${cx}" cy="${cy}" r="${Rr}"/>`;
      for (let i = 0; i < N; i++) {
        const a = -Math.PI / 2 + i * 2 * Math.PI / N, x = cx + Rr * Math.cos(a), y = cy + Rr * Math.sin(a);
        const cls = i === s.picked ? 'path' : i === s.left || i === s.right ? 'dep' : s.trash[i] ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${x - 26}" y="${y - 22}" width="52" height="44" rx="10"/><text x="${x}" y="${y + 6}" text-anchor="middle">${s.trash[i]}</text></g>`;
        const lx = cx + (Rr + 42) * Math.cos(a), ly = cy + (Rr + 42) * Math.sin(a);
        o += `<text class="cn" x="${lx}" y="${ly + 4}" text-anchor="middle">${i + 1}번</text>`;
        if (i === s.pos) o += `<circle class="walker" cx="${cx + (Rr - 44) * Math.cos(a)}" cy="${cy + (Rr - 44) * Math.sin(a)}" r="10"/>`;
      }
      o += `<text class="cn" x="${cx}" y="${cy - 4}" text-anchor="middle">시계 방향 →</text><text class="cap" x="${cx}" y="${cy + 18}" text-anchor="middle">${s.walked}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 500 330" style="max-width:520px" role="img" aria-label="원형 트랙">${o}</svg>`;
    },
  };
}
