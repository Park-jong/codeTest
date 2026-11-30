// ───────── 1578 세계 정복 ─────────
{
  const K = 3, RAW = [2, 6, 1, 4, 3];
  const NAMES = ['가', '나', '다', '라', '마'];

  SIMS['Main_1578_세계정복'] = {
    summary: `N개 나라에 사는 사람 수가 주어집니다. 사람들을 정확히 K명씩, 한 그룹 안에서는 모두 다른 나라 사람이 되도록 묶을 때 만들 수 있는 그룹의 최대 개수를 구합니다(남는 사람은 무시).`,
    idea: `그룹을 g개 만들려면 한 나라에서는 많아야 g명만 쓸 수 있으므로, Σ min(사람 수, g) ≥ g × K이면 가능합니다. g가 커질수록 어려워지므로 g를 이분 탐색합니다. 사람 수를 내림차순으로 정렬해 두면, K번째 이후 나라는 이미 g 이하일 때만 판정이 갈리므로 앞 K개에만 min을 적용해도 같은 결과가 나옵니다.`,
    input: `${RAW.length} ${K}\n${RAW.join(' ')}`,
    output: '5',
    inputNote: `나라 5개, 그룹 크기 3. 사람 수는 2, 6, 1, 4, 3명 (총 16명).`,
    ranges: [[26, 50]],
    legend: [['vis', '그룹에 쓸 수 있는 사람 (mid 이하)'], ['gone', 'mid를 넘어 못 쓰는 사람'], ['path', '가능한 mid'], ['dead', '불가능한 mid']],
    gen() {
      const order = RAW.map((p, i) => [p, NAMES[i]]);
      const st = { people: order.map(x => x[0]), names: order.map(x => x[1]), sorted: false, lo: 0, hi: 0, mid: null, sum: null, ok: null, result: null, tried: [] };
      const rec = recorder();
      const vars = () => [['left / right', `${st.lo} / ${st.hi}`], ['mid', st.mid ?? '-'], ['result', st.result ?? '-'], ['확인한 mid', st.tried.map(([m, ok]) => `${m}${ok ? '○' : '✕'}`).join(' ') || '-']];
      const sortedPairs = [...order].sort((a, b) => b[0] - a[0]);
      st.people = sortedPairs.map(x => x[0]); st.names = sortedPairs.map(x => x[1]); st.sorted = true;
      st.hi = st.people.reduce((a, b) => a + b, 0); st.result = st.hi;
      rec.push(26, `사람 수를 큰 순서로 정렬합니다(${st.people.join(', ')}). 그룹 수는 0부터 전체 인원 ${st.hi} 사이에 있으니 그 범위를 이분 탐색합니다.`, st, vars());
      while (st.lo <= st.hi) {
        const mid = Math.floor((st.lo + st.hi) / 2);
        let sum = 0; for (let i = 0; i < K; i++) sum += Math.min(st.people[i], mid);
        let remain = 0; for (let i = K; st.people[i] != null; i++) remain += st.people[i];
        st.mid = mid; st.sum = sum + remain; st.ok = sum + remain >= mid * K; st.tried.push([mid, st.ok]);
        if (st.ok) {
          st.result = mid;
          rec.push(44, `mid = ${mid}그룹: 나라마다 최대 ${mid}명씩 쓰면 ${st.sum}명 ≥ 필요한 ${mid} × ${K} = ${mid * K}명. 만들 수 있으니 더 많이 노려 left = ${mid + 1}.`, st, vars());
          st.lo = mid + 1;
        } else {
          rec.push(47, `mid = ${mid}그룹: 나라마다 최대 ${mid}명씩 쓰면 ${st.sum}명 < 필요한 ${mid} × ${K} = ${mid * K}명. 부족하니 right = ${mid - 1}.`, st, vars());
          st.hi = mid - 1;
        }
      }
      st.mid = st.result; st.ok = true;
      let s = 0; for (const p of st.people) s += Math.min(p, st.result); st.sum = s;
      rec.push(50, `left > right가 되어 끝났습니다. 가능했던 가장 큰 값 ${st.result}그룹이 답이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, n = s.people.length, U = 26, BASE = 270, BW = 62, X0 = 70;
      let o = '';
      for (let v = 0; v <= 9; v += 3) o += `<line class="gridl" x1="${X0 - 10}" y1="${BASE - v * U}" x2="${X0 + n * (BW + 14)}" y2="${BASE - v * U}"/><text class="cn" x="${X0 - 16}" y="${BASE - v * U + 4}" text-anchor="end">${v}</text>`;
      s.people.forEach((p, i) => {
        const x = X0 + i * (BW + 14), m = s.mid ?? Infinity, use = Math.min(p, m), cut = p - use;
        o += `<g class="ac vis"><rect x="${x}" y="${BASE - use * U}" width="${BW}" height="${use * U}" rx="4"/></g>`;
        if (cut > 0) o += `<g class="ac gone"><rect x="${x}" y="${BASE - p * U}" width="${BW}" height="${cut * U}" rx="4"/></g><text class="cn" x="${x + BW / 2}" y="${BASE - p * U - 6}" text-anchor="middle">${p}명</text>`;
        else o += `<text class="cn" x="${x + BW / 2}" y="${BASE - p * U - 6}" text-anchor="middle">${p}명</text>`;
        o += `<text class="cap" x="${x + BW / 2}" y="${BASE + 20}" text-anchor="middle">나라 ${s.names[i]}</text>`;
        if (s.mid != null) o += `<text class="cn" x="${x + BW / 2}" y="${BASE + 36}" text-anchor="middle">${use}명 사용</text>`;
      });
      if (s.mid != null && s.mid <= 9) {
        const y = BASE - s.mid * U;
        o += `<line class="midl${s.ok ? ' ok' : ' no'}" x1="${X0 - 10}" y1="${y}" x2="${X0 + n * (BW + 14)}" y2="${y}"/><text class="mk strong" x="${X0 + n * (BW + 14) + 4}" y="${y + 4}">mid ${s.mid}</text>`;
      } else if (s.mid != null) o += `<text class="mk strong" x="${X0 + n * (BW + 14) + 4}" y="${BASE - 9 * U}">mid ${s.mid} ↑</text>`;
      if (s.mid != null) {
        const need = s.mid * K;
        o += `<g class="ac ${s.ok ? 'path' : 'dead'}"><rect x="${X0}" y="${BASE + 50}" width="${n * (BW + 14) - 14}" height="32" rx="8"/><text x="${X0 + (n * (BW + 14) - 14) / 2}" y="${BASE + 71}" text-anchor="middle" style="font-size:14px">쓸 수 있는 ${s.sum}명 ${s.ok ? '≥' : '<'} 필요한 ${s.mid} × ${K} = ${need}명</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 500 ${BASE + 92}" role="img" aria-label="나라별 인원 막대">${o}</svg>`;
    },
  };
}
