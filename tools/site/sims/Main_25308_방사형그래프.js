// ───────── 25308 방사형 그래프 ─────────
{
  const ARR = [6, 4, 6, 5, 6, 6, 6, 6], SHOW = 14;
  // 풀이의 isPossible: 가운데 꼭짓점 b가 양옆 a, c를 이은 선분보다 바깥에 있는지 (넓이 비교)
  const ok = (a, b, c) => a * c < a * b * Math.SQRT2 / 2 + b * c * Math.SQRT2 / 2;

  SIMS['Main_25308_방사형그래프'] = {
    summary: `능력치 8개를 45°씩 돌아가며 원점에서 그 길이만큼 떨어진 점으로 찍어 팔각형을 그립니다. 능력치를 나열하는 순서를 바꿔서 팔각형이 볼록 다각형이 되는 경우의 수를 구합니다.`,
    idea: `8! = 40320가지 순서를 백트래킹으로 만들면서, 이어지는 세 꼭짓점 a, b, c마다 가운데 b가 a와 c를 잇는 선보다 바깥에 있는지 확인합니다. 원점과 a, c가 이루는 삼각형 넓이(∝ a·c)가 두 작은 삼각형 넓이의 합(∝ (a·b + b·c)·sin45°)보다 작으면 볼록입니다. 오목해지는 순간 그 가지는 더 만들지 않습니다.`,
    input: ARR.join(' '),
    output: '11520',
    inputNote: `4가 6 두 개 사이에 끼면 안으로 꺾여 오목해지지만, 한쪽이 5면 볼록이 됩니다. 처음 14번의 검사만 그림으로 보여 주고 나머지는 개수만 셉니다.`,
    ranges: [[18, 50]],
    legend: [['path', '볼록한 꼭짓점'], ['curn', '오목해지는 꼭짓점'], ['cur', '지금까지 놓은 능력치']],
    gen() {
      const used = Array(8).fill(null), vis = Array(8).fill(false);
      const st = { used: used.slice(), at: -1, good: null, count: 0 };
      const rec = recorder();
      let count = 0, shown = 0;
      const vars = () => [['순서', used.filter(v => v != null).join(' ') || '-'], ['count', count]];
      const show = (line, at, good, msg) => { if (shown >= SHOW) return; shown++; Object.assign(st, { used: used.slice(), at, good, count }); rec.push(line, msg, st, vars()); };
      const go = depth => {
        if (depth === 8) {
          const g1 = ok(used[6], used[7], used[0]), g2 = ok(used[7], used[0], used[1]);
          if (g1 && g2) count++;
          show(26, g1 ? 0 : 7, g1 && g2, `8개를 다 놓았습니다. 마지막으로 이어지는 (${used[6]}, ${used[7]}, ${used[0]})와 (${used[7]}, ${used[0]}, ${used[1]})도 ${g1 && g2 ? `볼록이라 count = ${count}` : '확인하면 오목이라 세지 않습니다'}.`);
          return;
        }
        for (let i = 0; i < 8; i++) {
          if (vis[i]) continue;
          used[depth] = ARR[i]; vis[i] = true;
          if (depth < 2) go(depth + 1);
          else {
            const g = ok(used[depth - 2], used[depth - 1], used[depth]);
            show(38, depth - 1, g, `(${used[depth - 2]}, ${used[depth - 1]}, ${used[depth]}): 가운데 ${J(used[depth - 1], '이/가')} ${g ? '바깥에 있어 볼록이라 계속 놓습니다' : '안으로 들어가 오목이라 이 가지는 그만둡니다'}.`);
            if (g) go(depth + 1);
          }
          vis[i] = false; used[depth] = null;
        }
      };
      go(0);
      Object.assign(st, { used: Array(8).fill(null), at: -1, good: null, count });
      rec.push(19, `처음 ${SHOW}번의 검사만 보여 드렸고, 끝까지 돌리면 볼록이 되는 순서는 ${count}가지입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 150, K = 18;
      const pt = (k, v) => { const a = -Math.PI / 2 + k * Math.PI / 4; return [C + Math.cos(a) * v * K, C + Math.sin(a) * v * K]; };
      let o = '';
      for (let k = 0; k < 8; k++) { const [x, y] = pt(k, 7); o += `<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" style="stroke:var(--line)"/>`; }
      const pts = s.used.map((v, k) => v == null ? null : pt(k, v));
      for (let k = 0; k < 8; k++) { const a = pts[k], b = pts[(k + 1) % 8]; if (a && b) o += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:var(--accent);stroke-width:3"/>`; }
      pts.forEach((p, k) => {
        if (!p) return;
        const cls = k === s.at ? (s.good ? 'goal' : 'cmp') : 'done';
        o += `<g class="an ${cls}"><circle cx="${p[0]}" cy="${p[1]}" r="13"/><text x="${p[0]}" y="${p[1] + 5}" text-anchor="middle" style="font-size:12px">${s.used[k]}</text></g>`;
      });
      o += `<text class="cn" x="${2 * C + 20}" y="40">count = ${s.count}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${2 * C + 130} ${2 * C}" role="img" aria-label="방사형 그래프">${o}</svg>`;
    },
  };
}
