// ───────── 28284 스터디 카페 ─────────
{
  const SEAT = [3, 1, 5], USERS = [[2, 5], [1, 3], [4, 4]], N = SEAT.length, DMAX = 6;

  SIMS['Main_28284_스터디카페'] = {
    summary: `좌석마다 하루 요금이 다르고, 이용자마다 이용한 기간(S일~E일)이 있습니다. 이용자는 매일 지정받은 좌석 하나의 요금을 낼 때, 카페가 얻을 수 있었던 최소 수익과 최대 수익을 구합니다.`,
    idea: `어떤 날 k명이 있었다면 최소 수익은 가장 싼 좌석 k개, 최대 수익은 가장 비싼 좌석 k개의 합입니다. 좌석을 정렬해 누적합을 만들어 두고, 이용 기록을 시작일 순으로 훑으면서 우선순위 큐로 종료일을 관리해 "인원수가 같은 구간"마다 (일수 × 합)을 더합니다.`,
    input: `${N} ${USERS.length}\n${SEAT.join(' ')}\n${USERS.map(u => u.join(' ')).join('\n')}`,
    output: '14 34',
    inputNote: `좌석 요금 3, 1, 5와 이용자 세 명. 2~3일에는 두 명, 4일에는 두 명(2~5일 손님과 4일 손님)이 있습니다.`,
    ranges: [[28, 29], [34, 69]],
    legend: [['path', '이번에 계산한 구간'], ['vis', '계산한 구간'], ['cur', '손님의 이용 기간']],
    gen() {
      const seat = [...SEAT].sort((a, b) => a - b), sum = [0]; seat.forEach(v => sum.push(sum[sum.length - 1] + v));
      const users = [...USERS].sort((a, b) => a[0] - b[0]);
      const pq = [], segs = [], st = { segs, last: -1, seat };
      const rec = recorder();
      let day = 0, min = 0, max = 0;
      const vars = () => [['min', min], ['max', max], ['큐(종료일)', [...pq].sort((a, b) => a - b).join(' ') || '비어 있음']];
      rec.push(40, `좌석을 정렬하면 ${seat.join(', ')}. 누적합 ${sum.join(', ')}로 싼 k개·비싼 k개의 합을 바로 구합니다.`, st, vars());
      const add = (from, to, line) => {
        const k = pq.length, days = to - from + 1;
        if (days <= 0 || k === 0) return;
        const lo = sum[k], hi = sum[N] - sum[N - k];
        min += days * lo; max += days * hi;
        segs.push({ from, to, k }); st.last = segs.length - 1;
        rec.push(line, `${from}~${to}일 (${days}일 동안 ${k}명): 최소 ${days} × ${lo}, 최대 ${J(`${days} × ${hi}`, '을/를')} 더합니다.`, st, vars());
      };
      for (const [s, e] of users) {
        while (pq.length && Math.min(...pq) < s) {
          const cur = Math.min(...pq);
          add(day, cur, 50); pq.splice(pq.indexOf(cur), 1); day = cur + 1;
        }
        add(day, s - 1, 57);
        pq.push(e); day = s;
      }
      while (pq.length) { const cur = Math.min(...pq); add(day, cur, 67); pq.splice(pq.indexOf(cur), 1); day = cur + 1; }
      st.last = -1;
      rec.push(29, `출력 "${min} ${max}"이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52, X0 = 80;
      let o = '';
      for (let d = 1; d <= DMAX; d++) o += `<text class="cn" x="${X0 + (d - 1) * S + S / 2}" y="18" text-anchor="middle">${d}일</text>`;
      USERS.forEach(([a, b], k) => {
        const y = 28 + k * 34;
        o += `<text class="cap" x="4" y="${y + 20}" style="font-size:13px">손님 ${k + 1}</text><g class="ac cur"><rect x="${X0 + (a - 1) * S + 3}" y="${y + 3}" width="${(b - a + 1) * S - 6}" height="24" rx="6"/></g>`;
      });
      const y2 = 28 + USERS.length * 34 + 14;
      o += `<text class="cap" x="4" y="${y2 + 24}" style="font-size:13px">구간</text>`;
      s.segs.forEach((g, q) => {
        if (g.to < 1) return;
        const from = Math.max(1, g.from);
        o += `<g class="ac ${q === s.last ? 'path' : 'vis'}"><rect x="${X0 + (from - 1) * S + 3}" y="${y2}" width="${(g.to - from + 1) * S - 6}" height="36" rx="6"/><text x="${X0 + (from - 1) * S + (g.to - from + 1) * S / 2}" y="${y2 + 23}" text-anchor="middle" style="font-size:13px">${g.k}명</text></g>`;
      });
      o += `<text class="cn" x="4" y="${y2 + 62}">정렬한 좌석 요금: ${s.seat.join(', ')}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + DMAX * S + 8} ${y2 + 70}" role="img" aria-label="이용 기간과 인원 구간">${o}</svg>`;
    },
  };
}
