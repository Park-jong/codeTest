// ───────── 1756 피자 굽기 ─────────
{
  const OVEN = [5, 6, 4, 3, 6, 2, 3], PIZZA = [3, 2, 2, 4], D = OVEN.length, N = PIZZA.length;

  SIMS['Main_1756_피자굽기'] = {
    summary: `깊은 관 모양 오븐의 깊이별 지름이 위에서부터 주어집니다. 피자 반죽을 순서대로 넣으면 각 반죽은 지름이 더 좁은 곳에 걸리거나 먼저 들어간 반죽 위에 멈출 때까지 내려갑니다. 마지막 반죽이 멈춘 깊이를 구하고, 다 들어가지 않으면 0입니다.`,
    idea: `어떤 깊이까지 내려가려면 그 위의 모든 깊이를 통과해야 하므로, 깊이 i의 실제 통로 폭은 위에서부터의 최솟값입니다. 이렇게 바꾸면 폭이 아래로 갈수록 줄어드는 모양이 되어, 반죽은 "자기가 들어갈 수 있는 가장 깊은 곳"에 놓입니다. 그래서 바닥부터 위로 올라오는 포인터 하나로, 반죽마다 들어갈 수 있는 첫 깊이를 찾고 그 위에서 다음 반죽을 찾으면 됩니다.`,
    input: `${D} ${N}\n${OVEN.join(' ')}\n${PIZZA.join(' ')}`,
    output: '2',
    inputNote: `깊이 7인 오븐에 반죽 4개를 넣습니다. 5번째 깊이는 지름이 6이지만 위의 4번째 깊이가 3이라 실제로는 3까지만 통과할 수 있습니다.`,
    ranges: [[23, 43]],
    legend: [['dead', '위가 좁아 쓸 수 없는 폭'], ['path', '반죽이 놓인 깊이 (반죽 번호·지름)'], ['cur', '지금 확인하는 깊이']],
    gen() {
      const ov = OVEN.slice();
      const rec = recorder();
      const st = { ov: OVEN.slice(), placed: Array(D).fill(null), cur: -1, adj: false };
      const vars = () => [['index', st.idx ?? D - 1]];
      rec.push(23, `오븐의 깊이별 지름입니다. 먼저 위에서부터의 최솟값으로 바꿔 실제로 통과할 수 있는 폭을 구합니다.`, st, vars());
      for (let i = 1; i < D; i++) if (ov[i - 1] < ov[i]) ov[i] = ov[i - 1];
      Object.assign(st, { ov: ov.slice(), adj: true });
      rec.push(26, `통과할 수 있는 폭: ${ov.join(', ')}. 이제 아래로 갈수록 폭이 줄어들기만 합니다.`, st, vars());
      let index = D - 1, last = -1;
      const placed = Array(D).fill(null);
      for (let i = 0; i < N; i++) {
        const skipped = [];
        let put = -1;
        while (index >= 0) {
          if (ov[index] >= PIZZA[i]) { put = index; if (i === N - 1) last = index; else index--; break; }
          skipped.push(index + 1); index--;
        }
        if (put >= 0) placed[put] = i + 1;
        Object.assign(st, { placed: placed.slice(), cur: put, idx: index });
        rec.push(put < 0 ? 40 : 32, put < 0 ? `${i + 1}번째 반죽(지름 ${PIZZA[i]})이 들어갈 자리가 없습니다.` : `${i + 1}번째 반죽(지름 ${PIZZA[i]}): ${skipped.length ? `${skipped.join(', ')}번째 깊이는 폭이 좁아 지나치지 못하고, ` : ''}${put + 1}번째 깊이(폭 ${ov[put]})에 놓입니다.${i < N - 1 ? ' 다음 반죽은 그 바로 위부터 찾습니다.' : ''}`, st, vars());
      }
      Object.assign(st, { cur: -1 });
      rec.push(43, last < 0 ? `반죽이 다 들어가지 못해 0입니다.` : `마지막 반죽은 ${last + 1}번째 깊이에 있고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, U = 30, RH = 34, X0 = 70, CX = X0 + 3.5 * U, Y0 = 10;
      let o = '';
      OVEN.forEach((w, i) => {
        const y = Y0 + i * RH, eff = s.ov[i];
        o += `<text class="cn" x="6" y="${y + RH / 2 + 4}">${i + 1}번째</text>`;
        if (s.adj && eff < w) o += `<g class="ac dead"><rect x="${CX - w * U / 2}" y="${y + 2}" width="${w * U}" height="${RH - 4}" rx="4"/></g>`;
        const cls = i === s.cur ? (s.placed[i] ? 'path' : 'cur') : s.placed[i] ? 'path' : '';
        o += `<g class="ac ${cls}"><rect x="${CX - eff * U / 2}" y="${y + 2}" width="${eff * U}" height="${RH - 4}" rx="4"/><text x="${CX}" y="${y + RH / 2 + 5}" text-anchor="middle" style="font-size:13px">${s.placed[i] ? `반죽${s.placed[i]}·${PIZZA[s.placed[i] - 1]}` : `폭 ${eff}`}</text></g>`;
      });
      o += `<text class="cn" x="${CX + 4 * U}" y="${Y0 + 14}">넣는 순서: ${PIZZA.join(', ')}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${CX + 7.5 * U} ${Y0 * 2 + D * RH}" role="img" aria-label="오븐 단면">${o}</svg>`;
    },
  };
}
