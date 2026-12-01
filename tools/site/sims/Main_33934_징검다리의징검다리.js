// ───────── 33934 징검다리의 징검다리 ─────────
{
  const A = [2, 3, 1, 4, 2, 3, 2, 5], N = A.length, S = 3, E = 6, K = 12;

  SIMS['Main_33934_징검다리의징검다리'] = {
    summary: `호수 N개가 일렬로 있고, i번 호수에는 돌 Aᵢ개가 원형으로 놓여 있습니다. 같은 호수에서는 옆 돌로, 호수 사이는 이웃 호수의 아무 돌로 옮겨 갈 수 있고, 한 번 밟은 돌은 다시 밟을 수 없습니다. S번 호수의 1번 돌에서 출발해 E번 호수에 도착할 때까지 정확히 K개의 돌을 밟을 수 있는지 판단합니다.`,
    idea: `가장 적게 밟는 방법은 호수마다 한 개씩, 즉 |S - E| + 1개입니다. 가장 많이 밟는 방법은 두 호수 사이의 돌을 모두 밟고, 바깥쪽으로 나갔다가 되돌아오며 더 밟는 것입니다. 바깥쪽 호수는 돌을 다 밟으며 더 나갈 수 있지만, 돌이 1개뿐인 호수에 닿으면 그 돌을 밟고 돌아서야 하므로 거기서 멈춥니다. 원형이라 그 사이 개수는 모두 만들 수 있어서, 최소 ≤ K ≤ 최대이면 가능합니다.`,
    input: `${N} ${S} ${E}\n${A.join(' ')}\n${K}`,
    output: '1',
    inputNote: `3번 호수에서 6번 호수로 갑니다. 왼쪽으로는 3번 호수 자체가 돌 1개라 바로 멈추고, 오른쪽으로는 7, 8번 호수까지 나갔다 올 수 있습니다.`,
    ranges: [[25, 45]],
    legend: [['path', '두 호수 사이 (모두 밟음)'], ['pathsoft', '바깥으로 나가 밟는 호수'], ['fresh', '돌이 1개라 돌아서는 호수'], ['cur', '방금 더한 호수']],
    gen() {
      const small = Math.min(S, E) - 1, big = Math.max(S, E) - 1;
      const rec = recorder();
      let count = 0;
      const st = { mid: [], out: [], stop: [], cur: -1 };
      const vars = () => [['count', count], ['최소', big - small + 1]];
      for (let i = small + 1; i < big; i++) count += A[i];
      Object.assign(st, { mid: Array.from({ length: big - small - 1 }, (_, k) => small + 1 + k) });
      rec.push(30, `${small + 1}번과 ${big + 1}번 호수 사이의 호수(${big - small - 1}개)는 돌을 모두 밟고 지나갈 수 있어 ${count}개를 더합니다.`, st, vars());
      const side = (from, step, line, name) => {
        for (let i = from; i >= 0 && i < N; i += step) {
          count += A[i];
          const one = A[i] === 1;
          st.cur = i;
          if (one) st.stop = [...st.stop, i]; else st.out = [...st.out, i];
          rec.push(line, `${name} ${i + 1}번 호수의 돌 ${A[i]}개를 더합니다(count = ${count}).${one ? ' 돌이 1개뿐이라 이 돌을 밟으면 더 나갈 수 없고 돌아서야 하므로 멈춥니다.' : ''}`, st, vars());
          if (one) return;
        }
        st.cur = -1;
        rec.push(line, `${name} 끝까지 왔습니다.`, st, vars());
      };
      side(small, -1, 33, '왼쪽:');
      side(big, 1, 39, '오른쪽:');
      const ok = count >= K && big - small + 1 <= K;
      st.cur = -1;
      rec.push(44, `밟을 수 있는 돌은 최소 ${big - small + 1}개, 최대 ${count}개입니다. K = ${K}${ok ? '는 그 사이에 있어 1' : '는 범위를 벗어나 0'}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, CW = 56, X0 = 8, base = 150;
      let o = '';
      A.forEach((a, i) => {
        const x = X0 + i * CW, cx = x + CW / 2;
        const cls = i === s.cur ? 'cur' : s.mid.includes(i) ? 'path' : s.stop.includes(i) ? 'fresh' : s.out.includes(i) ? 'pathsoft' : '';
        const r = 12 + a * 2.2;
        o += `<g class="ac ${cls}"><rect x="${cx - r}" y="${base - 60 - r}" width="${2 * r}" height="${2 * r}" rx="${r}"/></g>`;
        for (let k = 0; k < a; k++) { const ang = 2 * Math.PI * k / a - Math.PI / 2, rr = a === 1 ? 0 : r - 7; o += `<circle cx="${cx + rr * Math.cos(ang)}" cy="${base - 60 + rr * Math.sin(ang)}" r="4" style="fill:var(--ink)"/>`; }
        o += `<text x="${cx}" y="${base + 6}" text-anchor="middle" style="font-weight:700">${a}</text>`;
        o += `<text class="cn" x="${cx}" y="${base + 24}" text-anchor="middle">${i + 1}번${i === S - 1 ? ' S' : i === E - 1 ? ' E' : ''}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * CW} ${base + 32}" role="img" aria-label="호수와 돌">${o}</svg>`;
    },
  };
}
