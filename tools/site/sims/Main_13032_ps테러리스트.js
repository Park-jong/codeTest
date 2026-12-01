// ───────── 13032 PS 테러리스트 ─────────
{
  const BOMBS = [[1, 2], [3, 1], [5, 3], [6, 1], [8, 2], [10, 9]], N = BOMBS.length;

  SIMS['Main_13032_ps테러리스트'] = {
    summary: `일직선 위 폭탄 N개가 오른쪽 것부터 차례로 터집니다. i번 폭탄은 왼쪽으로 거리 pᵢ 이내의 모든 것을 부수고, 먼저 부서진 폭탄은 터지지 못하는 불발탄이 됩니다. 가장 오른쪽 폭탄보다 오른쪽에 원하는 위력의 즉석폭탄을 하나 먼저 터뜨릴 수 있을 때, 불발탄 개수의 최솟값을 구합니다.`,
    idea: `즉석폭탄은 오른쪽 몇 개를 부수는 역할이므로, "i번 폭탄부터 왼쪽만 남았을 때 터지는 폭탄 수" cnt[i]를 알면 답은 min(N - cnt[i])입니다. i번이 터지면 x - p보다 왼쪽에 있는 가장 오른쪽 폭탄 j가 다음으로 터지므로 cnt[i] = cnt[j] + 1이고, j는 정렬된 위치에서 이분 탐색으로 찾습니다. 마지막에 오른쪽부터 i를 줄여 가며 최솟값을 구하는데, 즉석폭탄이 부순 개수 N - i - 1이 이미 최솟값 이상이면 멈춥니다.`,
    input: `${N}\n${BOMBS.map(b => b.join(' ')).join('\n')}`,
    output: '3',
    inputNote: `폭탄 6개입니다. 가장 오른쪽 폭탄(위력 9)이 그대로 터지면 왼쪽 폭탄을 모두 부수므로, 즉석폭탄으로 그 폭탄을 먼저 없애는 편이 나은지 비교합니다.`,
    ranges: [[33, 79]],
    legend: [['cur', '지금 보는 폭탄'], ['trybad2', '이 폭탄이 부수는 범위'], ['path', '다음에 터지는 폭탄'], ['dead', '즉석폭탄이 부순 폭탄']],
    gen() {
      const b = BOMBS.map(([x, p]) => ({ x, p })).sort((a, c) => a.x - c.x);
      const cnt = Array(N).fill(null);
      const rec = recorder();
      const st = { cur: -1, range: null, next: -1, cnt: cnt.slice(), cut: -1 };
      const vars = () => [['min', st.min ?? '-']];
      rec.push(34, `폭탄을 위치 순으로 정렬했습니다. 먼저 폭탄마다 "그 폭탄부터 왼쪽만 남았을 때 터지는 개수" cnt를 왼쪽부터 구합니다.`, st, vars());
      for (let i = 0; i < N; i++) {
        const area = b[i].x - b[i].p;
        let next = -1;
        if (area > b[0].x) { let l = 0, r = i, res = 0; while (l <= r) { const m = (l + r) >> 1; if (b[m].x < area) { res = m; l = m + 1; } else r = m - 1; } next = res; }
        cnt[i] = next < 0 ? 1 : cnt[next] + 1;
        Object.assign(st, { cur: i, range: [area, b[i].x], next, cnt: cnt.slice() });
        rec.push(next < 0 ? 44 : 46, `${i + 1}번 폭탄(위치 ${b[i].x}, 위력 ${b[i].p})은 ${area}~${b[i].x} 범위를 부숩니다. ${next < 0 ? '그보다 왼쪽에 남는 폭탄이 없어 cnt = 1입니다.' : `그 왼쪽에서 가장 가까운 ${next + 1}번 폭탄이 다음에 터지므로 cnt = ${cnt[next]} + 1 = ${cnt[i]}입니다.`}`, st, vars());
      }
      let min = Infinity;
      for (let i = N - 1; i >= 0 && N - i - 1 < min; i--) {
        const v = N - cnt[i];
        const improved = v < min;
        min = Math.min(min, v);
        Object.assign(st, { cur: i, range: null, next: -1, cut: i, min });
        rec.push(76, `${i === N - 1 ? '즉석폭탄이 아무것도 부수지 않으면' : `즉석폭탄으로 ${i + 1}번보다 오른쪽 ${N - i - 1}개를 부수면`} ${i + 1}번부터 ${cnt[i]}개가 터져 불발탄은 ${N} - ${cnt[i]} = ${v}개입니다.${improved ? ' 최솟값을 바꿉니다.' : ''}`, st, vars());
      }
      const stopAt = (() => { for (let i = N - 1; i >= 0; i--) if (!(N - i - 1 < min)) return i; return -1; })();
      Object.assign(st, { cur: -1, cut: -1 });
      rec.push(78, `${stopAt >= 0 ? `더 왼쪽부터는 즉석폭탄이 부수는 것만으로 ${min}개 이상이라 멈춥니다. ` : ''}불발탄의 최솟값은 ${min}이고, 실제 실행 결과와 같습니다.`, st, vars());
      st.b = b;
      rec.frames.forEach(f => { f.s.b = b; });
      return rec.frames;
    },
    draw(f) {
      const s = f.s, b = s.b, X0 = 30, U = 40, Y = 90, R = 15;
      const maxX = Math.max(...b.map(v => v.x));
      let o = `<line x1="${X0 - 20}" y1="${Y}" x2="${X0 + (maxX + 1) * U}" y2="${Y}" style="stroke:var(--line);stroke-width:2"/>`;
      for (let x = 0; x <= maxX + 1; x++) o += `<text class="cn" x="${X0 + x * U}" y="${Y + 34}" text-anchor="middle">${x}</text>`;
      if (s.range) { const [a, c] = s.range; o += `<g class="ac trybad2"><rect x="${X0 + Math.max(a, -0.5) * U}" y="${Y - 26}" width="${(c - Math.max(a, -0.5)) * U}" height="52" rx="8" style="opacity:.6"/></g>`; }
      if (s.cut >= 0) o += `<g class="ac dead"><rect x="${X0 + (b[s.cut].x + 0.5) * U}" y="${Y - 26}" width="${(maxX - b[s.cut].x + 0.5) * U}" height="52" rx="8" style="opacity:.7"/></g>`;
      b.forEach((v, i) => {
        const cls = i === s.cur ? 'cur' : i === s.next ? 'path' : '';
        const x = X0 + v.x * U;
        o += `<g class="ac ${cls}"><rect x="${x - R}" y="${Y - R}" width="${2 * R}" height="${2 * R}" rx="${R}"/><text x="${x}" y="${Y + 5}" text-anchor="middle" style="font-size:13px">${i + 1}</text></g>`;
        o += `<text class="cn" x="${x}" y="${Y - 34}" text-anchor="middle">p${v.p}</text>`;
        if (s.cnt[i] != null) o += `<text x="${x}" y="${Y + 54}" text-anchor="middle" style="font-size:12px;font-weight:700">cnt ${s.cnt[i]}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + (maxX + 1.5) * U} ${Y + 64}" role="img" aria-label="폭탄 위치">${o}</svg>`;
    },
  };
}
