// ───────── 34401 놀이기구 줄서기 ─────────
{
  const P = 4, K = 4, GROUPS = [[0, 3], [1, 2], [2, 1], [5, 3], [6, 3], [7, 1]]; // [도착 시각, 인원]

  SIMS['Main_34401_놀이기구줄서기'] = {
    summary: `놀이기구가 0초부터 P초마다 최대 K명을 태웁니다. 먼저 온 그룹부터 태우되, 앞 그룹이 남은 자리보다 많으면 자리에 맞는 뒤 그룹이 먼저 탈 수 있고, 그룹은 나눠 탈 수 없습니다. 모든 그룹의 (탑승 시각 - 도착 시각) 합을 구합니다.`,
    idea: `대기 중인 그룹을 인원수별 큐(1명~K명)에 나눠 넣습니다. 탑승할 때마다 남은 자리 이하인 인원수의 큐들 맨 앞 중 가장 먼저 온 그룹을 태우고, 태울 그룹이 없을 때까지 반복합니다. 큐가 K개뿐이라 한 번 고르는 데 O(K)면 됩니다.`,
    input: `${GROUPS.length} ${P} ${K}\n${GROUPS.map(g => g.join(' ')).join('\n')}`,
    output: '15',
    inputNote: `4초마다 4명씩 태웁니다. 8초에 4번 그룹이 타고 자리가 1개 남으면, 먼저 온 5번(3명) 대신 뒤에 온 6번(1명)이 타는 장면이 나옵니다.`,
    ranges: [[26, 72]],
    legend: [['path', '이번에 탄 그룹'], ['pathsoft', '이미 탄 그룹'], ['vis', '기다리는 그룹'], ['blank', '아직 안 온 그룹']],
    gen() {
      const gs = GROUPS.map(([t, a], k) => ({ t, a, k, ride: null }));
      const q = Array.from({ length: K + 1 }, () => []);
      const st = { gs, time: 0, rode: [], waiting: [] };
      const rec = recorder();
      let time = 0, result = 0, i = 0, size = 0;
      const vars = () => [['time', time], ['대기 시간 합', result]];
      const ride = () => {
        let remain = K; const rode = [];
        for (;;) {
          let pick = 0, min = Infinity;
          for (let s = 1; s <= remain; s++) if (q[s].length && q[s][0].t < min) { pick = s; min = q[s][0].t; }
          if (!pick) break;
          const g = q[pick].shift(); g.ride = time; remain -= pick; result += time - g.t; size--; rode.push(g);
        }
        st.time = time; st.rode = rode.map(g => g.k); st.waiting = q.flat().map(g => g.k);
        const skipped = q.slice(remain + 1).flat().filter(g => rode.length && g.t < Math.max(...rode.map(r => r.t)));
        rec.push(68, rode.length ? `${time}초 탑승: ${rode.map(g => `${g.k + 1}번(${g.a}명, 대기 ${time - g.t}초)`).join(', ')}이 탑니다.${skipped.length ? ` ${skipped.map(g => `${g.k + 1}번(${g.a}명)`).join(', ')}은 먼저 왔지만 남은 자리 ${remain + rode.filter(r => r.t > skipped[0].t).reduce((x, r) => x + r.a, 0)}개보다 많아서 기다립니다.` : ''} 빈 자리 ${remain}개로 출발합니다.` : `${time}초: 기다리는 그룹이 없어 빈 채로 출발합니다.`, st, vars());
      };
      while (i < gs.length) {
        if (gs[i].t <= time) { q[gs[i].a].push(gs[i]); size++; i++; }
        else { ride(); time += P; }
      }
      while (size > 0) { ride(); time += P; }
      st.rode = []; st.waiting = [];
      rec.push(48, `모든 그룹이 탔습니다. 대기 시간 합 ${result}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, RH = 40, X0 = 120, SC = 22, TMAX = 16;
      let o = '';
      for (let t = 0; t <= TMAX; t += P) o += `<line x1="${X0 + t * SC}" y1="24" x2="${X0 + t * SC}" y2="${30 + GROUPS.length * RH}" style="stroke:var(--line);stroke-dasharray:3 3"/><text class="cn" x="${X0 + t * SC}" y="18" text-anchor="middle">${t}초</text>`;
      o += `<line x1="${X0 + s.time * SC}" y1="24" x2="${X0 + s.time * SC}" y2="${30 + GROUPS.length * RH}" style="stroke:var(--accent);stroke-width:3"/>`;
      s.gs.forEach((g, k) => {
        const y = 30 + k * RH, done = g.ride != null && g.ride <= s.time, arrived = g.t <= s.time;
        const cls = s.rode.includes(k) ? 'path' : done ? 'pathsoft' : arrived ? 'vis' : 'blank';
        o += `<text class="cap" x="4" y="${y + 22}" style="font-size:13px">${k + 1}번 · ${g.a}명</text>`;
        const end = done ? g.ride : arrived ? s.time : g.t;
        o += `<g class="ac ${cls}"><rect x="${X0 + g.t * SC - 6}" y="${y + 6}" width="${Math.max(12, (end - g.t) * SC + 12)}" height="${RH - 14}" rx="7"/></g>`;
        if (done) o += `<text class="cn" x="${X0 + g.ride * SC + 12}" y="${y + 24}">탑승 (대기 ${g.ride - g.t})</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + TMAX * SC + 110} ${36 + GROUPS.length * RH}" role="img" aria-label="그룹별 대기 막대">${o}</svg>`;
    },
  };
}
