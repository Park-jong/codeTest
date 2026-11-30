// ───────── 1079 마피아 ─────────
{
  const P0 = [500, 505, 498, 502, 499, 501], ME = 2, N = P0.length;
  const RR = [[1, 2, -3, 4, 1, 2], [-2, 1, 3, -6, 2, 1], [3, 2, 1, -4, 5, -1], [1, -6, 2, 2, -3, 4], [2, 3, -1, 1, 1, -5], [-4, 2, 6, -2, 3, 1]];

  SIMS['Main_1079_마피아'] = {
    summary: `N명이 마피아 게임을 합니다. 남은 사람이 짝수면 밤이라 마피아(은진)가 한 명을 죽이고, 이때 다른 사람들의 유죄 지수가 R[죽은 사람][j]만큼 바뀝니다. 홀수면 낮이라 유죄 지수가 가장 높은 사람(같으면 번호가 작은 사람)이 죽습니다. 마지막 마피아인 은진이 최선을 다할 때 밤이 최대 몇 번 지나는지 구합니다.`,
    idea: `N ≤ 16이라 밤마다 누구를 죽일지 모든 경우를 백트래킹으로 시도합니다. 밤에 i를 죽이면 유죄 지수에 R[i]를 더하고, 낮에 가장 유죄 지수가 높은 사람이 죽습니다. 그 사람이 은진이면 그 경로는 끝나고, 아니면 다음 밤으로 재귀합니다. 돌아올 때는 죽음 표시와 유죄 지수를 원래대로 되돌립니다. 두 명만 남으면 은진의 승리라 더 볼 필요가 없습니다.`,
    input: `${N}\n${P0.join(' ')}\n${RR.map(r => r.join(' ')).join('\n')}\n${ME}`,
    output: '3',
    inputNote: `6명, 은진은 2번 참가자. 짝수 명이라 밤부터 시작합니다.`,
    ranges: [[29, 85]],
    legend: [['cur', '은진 (마피아)'], ['dep', '밤에 마피아가 죽인 사람'], ['trybad2', '낮 투표로 죽은 사람'], ['gone', '이미 죽은 사람']],
    gen() {
      const point = [...P0], died = Array(N).fill(false);
      const st = { point, died, nightKill: -1, dayKill: -1, path: [], max: 0, end: '' };
      const rec = recorder();
      const vars = () => [['지금 경로', st.path.join(' → ') || '-'], ['최대 밤 수', st.max]];
      const day = () => { let mx = -Infinity, idx = -1; for (let i = 0; i < N; i++) { if (died[i]) continue; if (mx < point[i]) { mx = point[i]; idx = i; } } return idx; };
      rec.push(37, `참가자 ${N}명(짝수)이라 밤부터 시작합니다. 은진은 ${ME}번입니다.`, st, vars());
      const night = (remain, count) => {
        if (remain === 2) {
          st.max = count; st.end = 'win';
          rec.push(49, `두 명만 남았습니다. 다시 밤이 되면 은진이 마지막 시민을 죽이고 이기므로 밤은 모두 ${count}번입니다. 이보다 오래 갈 수는 없습니다.`, st, vars());
          return;
        }
        for (let i = 0; i < N; i++) {
          if (died[i] || i === ME) continue;
          died[i] = true; for (let j = 0; j < N; j++) point[j] += RR[i][j];
          st.nightKill = i; st.dayKill = -1; st.path.push(`밤${count}:${i}번`);
          rec.push(56, `${count}번째 밤: ${i}번을 죽입니다. 남은 사람들의 유죄 지수에 R의 ${i}번 줄 값을 더합니다.`, st, vars());
          const d = day(); st.dayKill = d;
          if (d === ME) {
            st.path.push(`낮:${d}번(은진)`); const before = st.max; st.max = Math.max(st.max, count);
            rec.push(60, `낮 투표에서 유죄 지수가 가장 높은 은진(${point[d]})이 죽습니다. 이 경로는 밤 ${count}번에서 끝납니다.${st.max > before ? ' 최대 기록 갱신.' : ''}`, st, vars());
            st.path.pop();
          } else {
            died[d] = true; st.path.push(`낮:${d}번`);
            rec.push(62, `낮 투표에서 유죄 지수가 가장 높은 ${d}번(${point[d]})이 죽습니다. 다음 밤으로 넘어갑니다.`, st, vars());
            night(remain - 2, count + 1);
            died[d] = false; st.path.pop();
          }
          died[i] = false; for (let j = 0; j < N; j++) point[j] -= RR[i][j];
          st.path.pop(); st.nightKill = -1; st.dayKill = -1;
        }
      };
      night(N, 1);
      st.path = [];
      rec.push(29, `모든 경우를 시도했습니다. 은진이 최선을 다하면 밤이 ${st.max}번 지납니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 74;
      let o = '';
      for (let i = 0; i < N; i++) {
        const x = 6 + i * (W + 8), y = 20;
        const cls = i === ME ? (s.dayKill === ME ? 'trybad2' : 'cur') : i === s.nightKill ? 'dep' : i === s.dayKill ? 'trybad2' : s.died[i] ? 'gone' : '';
        o += `<g class="ac ${cls}"><rect x="${x}" y="${y}" width="${W}" height="78" rx="10"/><text x="${x + W / 2}" y="${y + 30}" text-anchor="middle">${i}번</text><text x="${x + W / 2}" y="${y + 56}" text-anchor="middle" style="font-size:14px">${s.point[i]}</text></g>`;
        o += `<text class="cn" x="${x + W / 2}" y="${y + 96}" text-anchor="middle">${i === ME ? '은진(마피아)' : i === s.nightKill ? '밤에 죽음' : i === s.dayKill ? '투표로 죽음' : s.died[i] ? '사망' : '시민'}</text>`;
      }
      o += `<text class="cn" x="6" y="12">유죄 지수</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${6 + N * (W + 8)} 124" role="img" aria-label="참가자와 유죄 지수">${o}</svg>`;
    },
  };
}
