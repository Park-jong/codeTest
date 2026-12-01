// ───────── 3020 개똥벌레 ─────────
{
  const H = 6, OBS = [1, 4, 3, 2, 5, 3, 2, 3], N = OBS.length;

  SIMS['Main_3020_개똥벌레'] = {
    summary: `길이 N, 높이 H인 동굴에 석순(바닥에서 솟음)과 종유석(천장에서 내려옴)이 번갈아 있습니다. 개똥벌레는 한 높이 구간을 정해 처음부터 끝까지 날아가며 그 높이에 걸리는 장애물을 모두 부숩니다. 부수는 장애물 수의 최솟값과, 그 최솟값이 되는 높이 구간의 개수를 구합니다.`,
    idea: `높이 i 구간으로 날 때 부서지는 석순은 길이가 i 이상인 것, 종유석은 길이가 H + 1 - i 이상인 것입니다. 석순과 종유석 길이를 따로 정렬해 두면, 이분 탐색으로 "i보다 짧은 개수"를 찾아 빼는 것만으로 각 높이의 개수를 O(log N)에 셀 수 있습니다. 높이 1~H를 모두 확인하며 최솟값과 그 개수를 갱신합니다.`,
    input: `${N} ${H}\n${OBS.join('\n')}`,
    output: '3 2',
    inputNote: `길이 8, 높이 6인 동굴입니다. 석순 길이는 1, 3, 5, 2이고 종유석 길이는 4, 2, 3, 3입니다. 높이 2와 3에서 똑같이 가장 적게 부숩니다.`,
    ranges: [[26, 30], [35, 64]],
    legend: [['pathsoft', '개똥벌레가 나는 높이'], ['trybad2', '부서지는 장애물'], ['vis', '남는 장애물']],
    gen() {
      const bottom = OBS.filter((_, i) => i % 2 === 0).sort((a, b) => a - b), top = OBS.filter((_, i) => i % 2).sort((a, b) => a - b);
      const cnt = (arr, h) => { let l = 0, r = arr.length - 1, nd = 0; while (l <= r) { const m = (l + r) >> 1; if (arr[m] >= h) r = m - 1; else { nd = m + 1; l = m + 1; } } return arr.length - nd; };
      const rec = recorder();
      let min = Infinity, count = 0;
      const st = { h: 0 };
      const vars = () => [['높이', st.h || '-'], ['최소', min === Infinity ? '-' : min], ['개수', count]];
      rec.push(27, `석순 길이를 정렬하면 ${bottom.join(', ')}, 종유석 길이를 정렬하면 ${top.join(', ')}입니다. 높이 1부터 ${H}까지 날아 봅니다.`, st, vars());
      for (let i = 1; i <= H; i++) {
        const b = cnt(bottom, i), t = cnt(top, H + 1 - i), tot = b + t;
        let note, line = 39;
        if (tot < min) { min = tot; count = 1; line = 41; note = `최솟값을 ${J(tot, '으로/로')} 바꾸고 개수를 1로 둡니다`; }
        else if (tot === min) { count++; line = 44; note = `최솟값과 같아 개수를 ${J(count, '으로/로')} 늘립니다`; }
        else note = `최솟값 ${min}보다 많습니다`;
        st.h = i;
        rec.push(line, `높이 ${i}: 길이 ${i} 이상인 석순 ${b}개 + 길이 ${H + 1 - i} 이상인 종유석 ${t}개 = ${tot}개. ${note}.`, st, vars());
      }
      st.h = 0;
      rec.push(29, `최소 ${min}개를 부수는 높이가 ${count}개이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(H, N, k => {
        const r = Math.floor(k / N), c = k % N, level = H - r; // 아래에서부터 1..H
        const len = OBS[c], isBottom = c % 2 === 0;
        const occ = isBottom ? level <= len : level > H - len;
        const hit = s.h && (isBottom ? len >= s.h : len >= H + 1 - s.h);
        if (occ) return { cls: hit ? 'trybad2' : 'vis', t: '' };
        return { cls: s.h === level ? 'pathsoft' : '', t: s.h === level && c === 0 ? '→' : '' };
      });
    },
  };
}
