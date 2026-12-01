// ───────── 30686 과제 제출하기 ─────────
{
  const N = 3, M = 3, D = [2, 1, 3], PROB = [[1, 2], [1, 3], [2]];

  SIMS['Main_30686_과제제출하기'] = {
    summary: `문제 M개를 하루에 하나씩 원하는 순서로 풉니다. 문제마다 필요한 지식이 있고, n번 지식은 공부한 날부터 d[n]일 동안만 기억합니다(하루에 여러 지식을 공부할 수 있음). 모든 문제를 푸는 데 필요한 공부 횟수의 최솟값을 구합니다.`,
    idea: `문제를 푸는 순서를 백트래킹으로 모두 정해 봅니다. depth일째에 고른 문제의 지식 중 이미 잊었거나 처음인 것만 공부하고(기억 끝나는 날 = depth + d) 횟수를 더한 뒤 다음 날로 넘어갑니다. 돌아올 때 바꾼 값을 되돌리고, 지금까지 횟수가 이미 찾은 최솟값 이상이면 더 보지 않습니다.`,
    input: `${N} ${M}\n${D.join(' ')}\n${PROB.map(p => `${p.length} ${p.join(' ')}`).join('\n')}`,
    output: '4',
    inputNote: `지식 3개(기억 기간 2, 1, 3일), 문제 3개입니다. 1번 지식이 필요한 문제 둘을 이틀 안에 붙여 풀면 다시 공부하지 않아도 됩니다.`,
    ranges: [[35, 36], [41, 69]],
    legend: [['path', '그날 공부한 지식'], ['pathsoft', '기억하고 있는 날'], ['cur', '그날 푼 문제']],
    gen() {
      const day = Array(N).fill(0), solved = Array(M).fill(false), order = [], studies = [];
      let min = Infinity;
      const st = { order: [], studies: [], min: null };
      const rec = recorder();
      const vars = () => [['순서', st.order.map(i => i + 1).join(' → ') || '-'], ['공부 횟수', st.count ?? 0], ['min', st.min ?? '∞']];
      const snap = (count) => { st.order = order.slice(); st.studies = studies.map(x => x.slice()); st.count = count; st.min = min === Infinity ? null : min; };
      snap(0);
      rec.push(35, `1일째부터 풀 문제를 하나씩 골라 봅니다.`, st, vars());
      const go = (depth, count) => {
        if (count >= min) { snap(count); rec.push(42, `지금까지 공부 ${count}번이 이미 찾은 최솟값 ${min} 이상이라 더 보지 않습니다.`, st, vars()); return; }
        if (depth === M) { min = count; snap(count); rec.push(44, `${M}문제를 모두 풀었습니다. 공부 ${count}번으로 최솟값을 ${min}(으)로 바꿉니다.`.replace(`${min}(으)로`, J(min, '으로/로')), st, vars()); return; }
        for (let i = 0; i < M; i++) {
          if (solved[i]) continue;
          const before = [];
          for (const r0 of PROB[i]) { const r = r0 - 1; if (day[r] <= depth) { before.push([r, day[r]]); day[r] = depth + D[r]; studies.push([depth, r]); } }
          solved[i] = true; order.push(i);
          snap(count + before.length);
          const need = PROB[i].map(r => `${r}번`).join(', '), learn = before.map(([r]) => `${r + 1}번`);
          rec.push(59, `${depth + 1}일째에 ${i + 1}번 문제(지식 ${need}): ${learn.length ? `${learn.join(', ')} 지식을 공부합니다(+${learn.length}).` : '필요한 지식을 모두 기억하고 있어 공부할 것이 없습니다.'}`, st, vars());
          go(depth + 1, count + before.length);
          solved[i] = false; order.pop();
          before.forEach(([r, b]) => { day[r] = b; studies.pop(); });
        }
      };
      go(0, 0);
      snap(0); st.order = []; st.studies = [];
      rec.push(36, `모든 순서를 확인했습니다. 최소 공부 횟수는 ${min}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 64, X0 = 116, Y0 = 30, RH = 40;
      let o = `<text class="cap" x="4" y="${Y0 + 26}" style="font-size:13px">푼 문제</text>`;
      for (let t = 0; t < M; t++) {
        o += `<text class="cn" x="${X0 + t * S + S / 2}" y="${Y0 - 8}" text-anchor="middle">${t + 1}일</text>`;
        const p = s.order[t];
        o += `<g class="ac ${p != null ? 'cur' : ''}"><rect x="${X0 + t * S + 3}" y="${Y0}" width="${S - 6}" height="${RH - 6}" rx="6"/><text x="${X0 + t * S + S / 2}" y="${Y0 + 23}" text-anchor="middle" style="font-size:13px">${p != null ? `${p + 1}번` : ''}</text></g>`;
      }
      for (let k = 0; k < N; k++) {
        const y = Y0 + (k + 1) * RH + 10;
        o += `<text class="cap" x="4" y="${y + 23}" style="font-size:13px">지식 ${k + 1} (${D[k]}일)</text>`;
        for (let t = 0; t < M; t++) {
          const studied = s.studies.some(([d, r]) => d === t && r === k), keep = s.studies.some(([d, r]) => r === k && t >= d && t < d + D[k]) && t < s.order.length;
          o += `<g class="ac ${studied ? 'path' : keep ? 'pathsoft' : ''}"><rect x="${X0 + t * S + 3}" y="${y}" width="${S - 6}" height="${RH - 6}" rx="6"/><text x="${X0 + t * S + S / 2}" y="${y + 23}" text-anchor="middle" style="font-size:13px">${studied ? '공부' : ''}</text></g>`;
        }
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + M * S + 8} ${Y0 + (N + 1) * RH + 16}" role="img" aria-label="날짜별 문제와 지식">${o}</svg>`;
    },
  };
}
