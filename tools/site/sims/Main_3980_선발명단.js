// ───────── 3980 선발 명단 ─────────
{
  // 선수마다 2~3개 포지션에만 능력치가 있는 11×11 표
  const S = Array.from({ length: 11 }, (_, i) => {
    const r = Array(11).fill(0);
    r[i] = 50 + ((i * 7) % 11);
    r[(i + 1) % 11] = 52 + ((i * 5) % 13);
    if (i % 3 === 0) r[(i + 5) % 11] = 60 + i;
    return r;
  });

  SIMS['Main_3980_선발명단'] = {
    summary: `축구팀 선수 11명이 포지션 11곳에서 낼 수 있는 능력치가 주어집니다(0이면 그 포지션에 설 수 없음). 모든 포지션에 한 명씩 배치할 때 능력치 합의 최댓값을 구합니다. 테스트 케이스가 여러 개 주어집니다.`,
    idea: `선수마다 설 수 있는 포지션이 최대 5곳이라, 0번 선수부터 차례로 "아직 비어 있고 능력치가 0이 아닌 포지션"을 골라 보는 백트래킹으로 충분합니다. 포지션 사용 여부를 표시했다가 돌아올 때 지우고, 11명을 모두 배치하면 합으로 최댓값을 갱신합니다.`,
    input: `1\n${S.map(r => r.join(' ')).join('\n')}`,
    output: '650',
    inputNote: `테스트 케이스 1개입니다. 선수마다 자기 번호 포지션과 다음 번호 포지션, 일부는 하나 더 설 수 있어서 서로 자리를 양보하는 배치를 비교합니다.`,
    ranges: [[24, 43]],
    legend: [['path', '이 배치에서 고른 칸'], ['vis', '설 수 있는 칸 (값 = 능력치)']],
    gen() {
      const vis = Array(11).fill(false), pick = Array(11).fill(-1);
      let max = 0, leaves = 0;
      const rec = recorder();
      const st = { pick: pick.slice() };
      const vars = () => [['max', max], ['완성한 배치 수', leaves]];
      rec.push(24, `0번 선수부터 비어 있는 포지션을 하나씩 골라 봅니다. 최댓값이 바뀌는 배치를 보여 줍니다.`, st, vars());
      const go = (d, sum) => {
        if (d === 11) {
          leaves++;
          if (sum > max) { max = sum; Object.assign(st, { pick: pick.slice() }); rec.push(34, `${leaves}번째로 완성한 배치의 합이 ${J(sum, '으로/로')} 지금까지 가장 큽니다. 최댓값을 바꿉니다.`, st, vars()); }
          return;
        }
        for (let i = 0; i < 11; i++) { if (!S[d][i] || vis[i]) continue; vis[i] = true; pick[d] = i; go(d + 1, sum + S[d][i]); vis[i] = false; pick[d] = -1; }
      };
      go(0, 0);
      rec.push(25, `가능한 배치 ${leaves}가지를 모두 확인했습니다. 최댓값은 ${max}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, OX = 40, OY = 26;
      const inner = gridSvg(11, 11, k => {
        const r = Math.floor(k / 11), c = k % 11, v = S[r][c];
        if (!v) return { cls: '', t: '' };
        return { cls: s.pick[r] === c ? 'path' : 'vis', t: v };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / 11));
      let lab = '';
      for (let c = 0; c < 11; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">P${c}</text>`;
      for (let r = 0; r < 11; r++) lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">선수${r}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX + 11 * cs + 16} ${OY + 11 * cs + 12}" role="img" aria-label="능력치 표">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
