// ───────── 23349 졸업 사진 ─────────
{
  const SUB = [['amy', 'park', 2, 6], ['bob', 'gate', 1, 4], ['amy', 'gate', 3, 8], ['cat', 'park', 4, 7], ['dan', 'gate', 2, 5]];
  const TMAX = 8, PLACES = ['gate', 'park'];

  SIMS['Main_23349_졸업사진'] = {
    summary: `학생들이 (이름, 장소, 시작 시각, 끝 시각)을 제출합니다(같은 학생은 첫 제출만 인정). 가장 많은 사람이 몰리는 (장소, 시간대)를 고르되, 같으면 장소 이름이 사전 순으로 앞선 곳, 그다음 가장 이른 시간대를 고르고, 그 혼잡이 이어지는 가장 긴 시간대를 출력합니다.`,
    idea: `이미 낸 학생은 HashSet으로 걸러 냅니다. 장소마다 시각별 인원 배열을 두고 [시작, 끝) 구간에 1씩 더합니다. 장소를 TreeMap으로 사전 순으로 돌면서 인원이 지금까지의 최댓값보다 "클 때만" 갱신하므로, 같은 인원이면 앞선 장소·이른 시각이 자연스럽게 남습니다. 최댓값이 이어지다 끊기는 시각이 끝 시각입니다.`,
    input: `${SUB.length}\n${SUB.map(s => s.join(' ')).join('\n')}`,
    output: 'gate 2 4',
    inputNote: `제출 5개. amy는 두 번 냈으므로 두 번째(gate 3 8)는 무시됩니다.`,
    ranges: [[21, 57]],
    legend: [['dep', '지금 반영하는 제출'], ['vis', '시각별 인원'], ['path', '가장 혼잡한 시간대'], ['gone', '무시된 제출']],
    gen() {
      const cnt = Object.fromEntries(PLACES.map(p => [p, Array(TMAX + 1).fill(0)]));
      const st = { cnt, sub: -1, ignored: [], best: null, place: null };
      const rec = recorder();
      const vars = () => [['결과', st.best ? `${st.best.place} ${st.best.s} ${st.best.e}` : '-']];
      const seen = new Set();
      SUB.forEach(([name, place, s, e], k) => {
        st.sub = k;
        if (seen.has(name)) { st.ignored.push(k); rec.push(25, `${name}는 이미 제출했으므로 이 제출(${place} ${s}~${e})은 무시합니다.`, st, vars()); return; }
        seen.add(name); for (let t = s; t < e; t++) cnt[place][t]++;
        rec.push(32, `${name}: ${place}의 ${s}~${e} 시각 구간 [${s}, ${e})에 1씩 더합니다.`, st, vars());
      });
      st.sub = -1;
      let count = 0, start = 0, end = 0, result = null, check = false;
      for (const p of PLACES) {
        st.place = p; const before = result;
        for (let t = 1; t <= TMAX; t++) {
          if (cnt[p][t] > count) { check = true; start = t; count = cnt[p][t]; result = p; }
          if (check && cnt[p][t] !== count) { end = t; check = false; }
        }
        st.best = result ? { place: result, s: start, e: end, c: count } : null;
        rec.push(43, result !== before || !before ? `${p}: 인원이 최대 ${count}명이 되는 첫 시각 ${start}부터 ${end} 전까지가 가장 혼잡합니다.` : `${p}: 최대 인원이 ${count}명을 넘지 않아 사전 순으로 앞선 ${result}가 그대로 남습니다.`, st, vars());
      }
      st.place = null;
      rec.push(56, `"${result} ${start} ${end}"를 출력합니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 46, LX = 70, Y0 = 150;
      let o = '';
      SUB.forEach(([name, place, a, b], k) => {
        const y = 8 + k * 26, ign = s.ignored.includes(k);
        o += `<text class="${ign ? 'cn faded' : 'cn'}" x="6" y="${y + 14}" style="${k === s.sub ? 'font-weight:700;fill:var(--accent-ink)' : ''}${ign ? ';text-decoration:line-through' : ''}">${name} · ${place} ${a}~${b}</text>`;
      });
      for (let t = 1; t <= TMAX; t++) o += `<text class="cap" x="${LX + (t - 1) * C + C / 2}" y="${Y0 - 8}" text-anchor="middle">${t}</text>`;
      PLACES.forEach((p, k) => {
        const y = Y0 + k * 52;
        o += `<text class="cap" x="6" y="${y + 26}">${p}</text>`;
        for (let t = 1; t <= TMAX; t++) {
          const v = s.cnt[p][t], inBest = s.best && s.best.place === p && t >= s.best.s && t < s.best.e;
          const cur = s.sub >= 0 && !s.ignored.includes(s.sub) && SUB[s.sub][1] === p && t >= SUB[s.sub][2] && t < SUB[s.sub][3];
          o += `<g class="ac ${inBest ? 'path' : cur ? 'dep' : v ? 'vis' : 'blank'}${s.place === p ? '' : ''}"><rect x="${LX + (t - 1) * C + 2}" y="${y}" width="${C - 4}" height="42" rx="7"/><text x="${LX + (t - 1) * C + C / 2}" y="${y + 27}" text-anchor="middle">${v || ''}</text></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${LX + TMAX * C + 6} ${Y0 + PLACES.length * 52 + 4}" role="img" aria-label="장소별 시각 인원">${o}</svg>`;
    },
  };
}
