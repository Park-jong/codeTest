// ───────── 2879 코딩은 예쁘게 ─────────
{
  const ORI = [3, 4, 2, 4, 2, 3, 4, 1], FIX = [1, 1, 1, 1, 4, 4, 4, 4], N = ORI.length;

  SIMS['Main_2879_코딩은예쁘게'] = {
    summary: `코드 N줄마다 지금 탭 개수와 올바른 탭 개수가 있습니다. 한 번 편집할 때 연속된 줄을 골라 모두 탭을 하나씩 더하거나 빼며(탭이 없는 줄이 있으면 뺄 수 없음), 모든 줄을 올바르게 만드는 최소 편집 횟수를 구합니다.`,
    idea: `줄마다 차이(지금 - 올바름)를 구하면, 부호가 같은 연속 구간끼리만 함께 고칠 수 있습니다. 그런 구간마다 "남은 차이가 0이 아닌 칸 중 최솟값"만큼 한꺼번에 줄이고, 그때 0이 아닌 칸들이 몇 덩어리로 끊겨 있는지만큼 편집 횟수가 듭니다(덩어리마다 따로 선택해야 하므로). 모든 칸이 0이 될 때까지 반복해 더합니다.`,
    input: `${N}\n${ORI.join(' ')}\n${FIX.join(' ')}`,
    output: '10',
    inputNote: `앞의 네 줄은 탭이 많고(빼야 함) 뒤의 네 줄은 대부분 적습니다(더해야 함). 7번째 줄은 이미 맞아서 구간을 끊습니다.`,
    ranges: [[26, 87]],
    legend: [['cur', '이번에 한꺼번에 줄인 몫'], ['vis', '남은 차이 (탭 빼기)'], ['fresh', '남은 차이 (탭 더하기)'], ['dead', '이미 고친 몫']],
    gen() {
      const sub = ORI.map((o, i) => o - FIX[i]), abs = sub.map(Math.abs);
      const rec = recorder();
      let result = 0;
      const st = { abs: abs.slice(), cut: Array(N).fill(0), grp: null };
      const vars = () => [['편집 횟수', result]];
      rec.push(30, `줄마다 차이(지금 - 올바름)를 구했습니다: ${sub.join(', ')}. 위로 쌓인 칸은 탭을 빼야 하는 양, 아래로 쌓인 칸은 더해야 하는 양입니다.`, st, vars());
      const sign = v => v > 0 ? 1 : v < 0 ? -1 : 0;
      const groups = [];
      let s = 0;
      for (let i = 1; i <= N; i++) { const same = i < N && sign(sub[i]) !== 0 && sign(sub[i]) === sign(sub[i - 1]); if (!same) { groups.push([s, i - 1]); s = i; } }
      for (const [a, b] of groups) {
        if (a === b) {
          result += abs[a];
          const cut = Array(N).fill(0); cut[a] = abs[a]; abs[a] = 0;
          Object.assign(st, { abs: abs.slice(), cut, grp: [a, b] });
          rec.push(57, `${a + 1}번째 줄만 따로 있는 구간입니다. ${cut[a] ? `차이 ${cut[a]}만큼 ${cut[a]}번 편집합니다.` : '이미 올발라서 편집할 것이 없습니다.'}`, st, vars());
          continue;
        }
        while (true) {
          let min = Infinity, segs = 0, on = false;
          for (let i = a; i <= b; i++) if (abs[i]) min = Math.min(min, abs[i]);
          if (min === Infinity) break;
          const cut = Array(N).fill(0);
          for (let i = a; i <= b; i++) { if (!abs[i]) { on = false; continue; } if (!on) { on = true; segs++; } abs[i] -= min; cut[i] = min; }
          result += min * segs;
          Object.assign(st, { abs: abs.slice(), cut, grp: [a, b] });
          rec.push(81, `${a + 1}~${b + 1}번째 줄(같은 부호): 남은 차이 중 최솟값 ${min}만큼 줄입니다. 0이 아닌 칸이 ${segs}덩어리라 ${min} × ${segs} = ${min * segs}번 편집합니다.`, st, vars());
        }
      }
      Object.assign(st, { cut: Array(N).fill(0), grp: null });
      rec.push(48, `모든 줄을 고쳤습니다. 최소 편집 횟수는 ${result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, CW = 54, U = 20, X0 = 10, mid = 10 + 4 * U;
      const sub = ORI.map((o, i) => o - FIX[i]);
      let o = `<line x1="${X0}" y1="${mid}" x2="${X0 + N * CW}" y2="${mid}" style="stroke:var(--ink);stroke-width:1.5"/>`;
      for (let i = 0; i < N; i++) {
        const tot = Math.abs(sub[i]), dir = sub[i] > 0 ? -1 : 1, x = X0 + i * CW;
        for (let u = 0; u < tot; u++) {
          const rem = s.abs[i], cut = s.cut[i];
          const cls = u < rem ? (sub[i] > 0 ? 'vis' : 'fresh') : u < rem + cut ? 'cur' : 'dead';
          const y = dir < 0 ? mid - (u + 1) * U : mid + u * U;
          o += `<g class="ac ${cls}"><rect x="${x + 8}" y="${y + 1}" width="${CW - 16}" height="${U - 2}" rx="3"/></g>`;
        }
        o += `<text class="cn" x="${x + CW / 2}" y="${mid + 4 * U + 16}" text-anchor="middle">${i + 1}줄 (${sub[i] > 0 ? '+' : ''}${sub[i]})</text>`;
      }
      if (s.grp) o += `<rect x="${X0 + s.grp[0] * CW + 2}" y="6" width="${(s.grp[1] - s.grp[0] + 1) * CW - 4}" height="${8 * U + 8}" rx="8" style="fill:none;stroke:var(--accent);stroke-width:2;stroke-dasharray:5 4"/>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * CW} ${mid + 4 * U + 24}" role="img" aria-label="줄별 탭 차이">${o}</svg>`;
    },
  };
}
