// ───────── 24041 성싶당 밀키트 ─────────
{
  const G = 40, K = 1, ING = [[2, 14, 1], [3, 8, 1], [5, 12, 1], [7, 10, 0]], N = ING.length;

  SIMS['Main_24041_성싶당밀키트'] = {
    summary: `밀키트 재료 N개마다 부패 속도 S와 유통기한 L이 있어, 구매 후 x일에 세균 수는 S × max(1, x - L)입니다. 중요하지 않은 재료(O = 1)는 최대 K개까지 뺄 수 있을 때, 세균 수 합이 G 이하인 마지막 날을 구합니다.`,
    idea: `날이 지날수록 세균 수는 줄지 않으므로 "x일에 먹을 수 있는가"는 어느 날까지 참이다가 거짓이 됩니다. 그래서 x를 이분 탐색합니다. 판정할 때 중요한 재료는 모두 더하고, 뺄 수 있는 재료는 세균 수가 큰 K개를 빼는 것이 최선이므로 작은 것부터(최소 힙) 필요한 개수만 더합니다. 합이 G를 넘는 순간 바로 멈춰 오버플로를 막습니다.`,
    input: `${N} ${G} ${K}\n${ING.map(i => i.join(' ')).join('\n')}`,
    output: '14',
    inputNote: `재료 4개, G = 40, 뺄 수 있는 개수 K = 1입니다. 마지막 재료만 꼭 넣어야 하고, 나머지 셋 중 세균이 가장 많은 하나를 뺄 수 있습니다.`,
    ranges: [[38, 82]],
    legend: [['path', '세균 수에 더한 재료'], ['dead', '빼 버린 재료 (세균이 많은 순)'], ['cur', '반드시 넣는 재료']],
    gen() {
      const rec = recorder();
      let left = 0, right = 2147483647, result = 0;
      const st = {};
      const vars = () => [['left', st.l], ['right', st.r], ['result', result]];
      const evalDay = d => {
        const bac = ING.map(([s, l]) => s * Math.max(1, d - l));
        const must = ING.map((x, i) => x[2] === 0 ? i : -1).filter(i => i >= 0);
        const opt = ING.map((x, i) => x[2] === 1 ? i : -1).filter(i => i >= 0).sort((a, b) => bac[a] - bac[b]);
        const keep = opt.length <= K ? [] : opt.slice(0, opt.length - K), drop = opt.filter(i => !keep.includes(i));
        let sum = 0; for (const i of [...must, ...keep]) sum += bac[i];
        return { bac, must, keep, drop, sum };
      };
      Object.assign(st, { l: left, r: right, mid: null, ev: null });
      rec.push(41, `먹을 수 있는 마지막 날을 0 ~ 2,147,483,647에서 이분 탐색합니다.`, st, vars());
      let skip = 0;
      while (left <= right) {
        const prevR = right, mid = Math.floor((left + right) / 2);
        const ev = evalDay(mid);
        const ok = ev.sum <= G;
        const msg = `${mid.toLocaleString()}일째: 세균 수 ${ev.must.map(i => ev.bac[i]).join(' + ')}${ev.keep.length ? ' + ' + ev.keep.map(i => ev.bac[i]).join(' + ') : ''} = ${ev.sum > 1e6 ? '매우 큼' : ev.sum}${ev.drop.length ? `(가장 많은 ${ev.drop.map(i => `${i + 1}번`).join(', ')} 재료는 뺌)` : ''}. ${ok ? `G = ${G} 이하라 먹을 수 있으니 더 뒤를 봅니다.` : `G = ${J(G, '을/를')} 넘어 못 먹으니 더 앞을 봅니다.`}`;
        if (ok) { result = mid; left = mid + 1; } else right = mid - 1;
        if (!ok && ev.sum > 1000) { skip++; continue; }
        if (skip) { Object.assign(st, { l: 0, r: prevR, mid: null, ev: null }); rec.push(47, `처음 ${skip}번은 mid가 너무 커서(1,000일이 넘는 날) 세균 수가 G를 크게 넘습니다. 그때마다 right를 mid - 1로 줄여 범위를 절반씩 좁힙니다.`, st, vars()); skip = 0; }
        Object.assign(st, { l: left, r: right, mid, ev, ok });
        rec.push(ok ? 49 : 47, msg, st, vars());
      }
      Object.assign(st, { mid: null });
      rec.push(54, `left > right가 되어 탐색을 마칩니다. 먹을 수 있는 마지막 날은 ${result}일째이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X0 = 8, CW = 92, RH = 36, Y0 = 52;
      let o = `<text class="cap" x="${X0}" y="20" style="font-size:13px">${s.mid == null ? '' : `${s.mid.toLocaleString()}일째 세균 수 (G = ${G})`}</text>`;
      ['재료', '속도 S', '유통기한 L', '뺄 수 있음', '세균 수'].forEach((h, c) => { o += `<text class="cap" x="${X0 + c * (CW + 4) + CW / 2}" y="${Y0 - 8}" text-anchor="middle" style="font-size:12px">${h}</text>`; });
      ING.forEach(([sp, l, opt], i) => {
        const y = Y0 + i * RH;
        const cls = !s.ev ? '' : s.ev.drop.includes(i) ? 'dead' : s.ev.must.includes(i) ? 'cur' : 'path';
        const bac = s.ev ? (s.ev.bac[i] > 1e6 ? '매우 큼' : s.ev.bac[i]) : '';
        [`${i + 1}번`, sp, l, opt ? 'O' : 'X', bac].forEach((t, c) => {
          o += `<g class="ac ${c === 0 || c === 4 ? cls : ''}"><rect x="${X0 + c * (CW + 4)}" y="${y}" width="${CW}" height="${RH - 6}" rx="6"/><text x="${X0 + c * (CW + 4) + CW / 2}" y="${y + RH / 2 + 1}" text-anchor="middle" style="font-size:14px">${t}</text></g>`;
        });
      });
      if (s.ev) o += `<text x="${X0 + 4 * (CW + 4) + CW / 2}" y="${Y0 + N * RH + 18}" text-anchor="middle" style="font-weight:700;font-size:14px">합 ${s.ev.sum > 1e6 ? '매우 큼' : s.ev.sum} ${s.ok ? '≤' : '>'} ${G}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + 5 * (CW + 4)} ${Y0 + N * RH + 28}" role="img" aria-label="재료별 세균 수">${o}</svg>`;
    },
  };
}
