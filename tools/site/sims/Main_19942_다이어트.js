// ───────── 19942 다이어트 ─────────
{
  const MIN = [50, 30, 40, 10], ING = [[20, 10, 15, 5, 30], [30, 20, 10, 0, 40], [10, 15, 25, 5, 25], [25, 5, 20, 8, 35]], N = ING.length;
  const NAMES = ['단백질', '지방', '탄수화물', '비타민'];

  SIMS['Main_19942_다이어트'] = {
    summary: `식재료마다 단백질·지방·탄수화물·비타민 양과 가격이 있습니다. 네 영양소의 합이 각각 최소 기준 이상이 되도록 고를 때 가장 싼 비용과 그 재료 번호를 구합니다(비용이 같으면 번호 목록이 사전순으로 빠른 것).`,
    idea: `N이 15 이하라서 모든 부분집합(2^N - 1개)을 비트마스크로 만들어 영양소 합과 가격을 구해 봅니다. 기준을 넘는 집합 중 가격이 더 싸면 답을 바꾸고, 같으면 번호를 이어 붙인 문자열을 비교해 사전순으로 빠른 쪽을 남깁니다.`,
    input: `${N}\n${MIN.join(' ')}\n${ING.map(r => r.join(' ')).join('\n')}`,
    output: '90\n1 3 4',
    inputNote: `재료 4개라 부분집합은 15개입니다. 기준은 단백질 50, 지방 30, 탄수화물 40, 비타민 10입니다.`,
    ranges: [[30, 63]],
    legend: [['cur', '이번 집합에 넣은 재료'], ['path', '기준을 넘은 영양소'], ['trybad2', '모자란 영양소']],
    gen() {
      const st = { mask: 0, sum: [0, 0, 0, 0, 0], ok: false, best: null, bestCost: null };
      const rec = recorder();
      let minCost = Infinity, comb = '';
      const vars = () => [['minCost', minCost === Infinity ? '∞' : minCost], ['comb', comb.trim() || '-']];
      for (let i = 1; i < 1 << N; i++) {
        const sum = [0, 0, 0, 0, 0], ids = [];
        for (let k = 0; k < N; k++) if (i >> k & 1) { ING[k].forEach((v, t) => { sum[t] += v; }); ids.push(k + 1); }
        const ok = MIN.every((m, t) => sum[t] >= m), short = MIN.map((m, t) => sum[t] < m ? NAMES[t] : null).filter(Boolean);
        Object.assign(st, { mask: i, sum, ok });
        let line = 37, msg;
        if (!ok) msg = `{${ids.join(', ')}}: ${short.join(', ')}이 모자랍니다.`;
        else if (sum[4] < minCost) { minCost = sum[4]; comb = ids.join(' ') + ' '; st.best = i; line = 43; msg = `{${ids.join(', ')}}: 기준을 넘고 가격 ${J(sum[4], '이/가')} 지금까지 가장 쌉니다.`; }
        else if (sum[4] === minCost) { const c = ids.join(' ') + ' '; line = 53; if (c < comb) { comb = c; st.best = i; } msg = `{${ids.join(', ')}}: 가격 ${J(sum[4], '으로/로')} 같아서 번호 목록 "${c.trim()}"과 "${comb.trim()}" 중 사전순으로 빠른 쪽을 남깁니다.`; }
        else msg = `{${ids.join(', ')}}: 기준은 넘지만 가격 ${J(sum[4], '이/가')} ${minCost}보다 비쌉니다.`;
        rec.push(line, msg, st, vars());
      }
      st.mask = st.best; st.sum = [0, 0, 0, 0, 0]; for (let k = 0; k < N; k++) if (st.best >> k & 1) ING[k].forEach((v, t) => { st.sum[t] += v; }); st.ok = true;
      rec.push(59, `가장 싼 비용은 ${minCost}, 재료는 ${comb.trim()}이고 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, CW = 80, X0 = 70, RH = 34;
      const head = [...NAMES, '가격'];
      let o = head.map((h, t) => `<text class="cn" x="${X0 + t * CW + CW / 2}" y="18" text-anchor="middle">${h}</text>`).join('');
      ING.forEach((r, k) => {
        const y = 26 + k * RH, on = s.mask >> k & 1;
        o += `<text class="cap" x="4" y="${y + 21}" style="font-size:13px">재료 ${k + 1}</text>`;
        r.forEach((v, t) => { o += `<g class="ac ${on ? 'cur' : ''}"><rect x="${X0 + t * CW + 3}" y="${y + 2}" width="${CW - 6}" height="${RH - 6}" rx="6"/><text x="${X0 + t * CW + CW / 2}" y="${y + 21}" text-anchor="middle" style="font-size:13px">${v}</text></g>`; });
      });
      const y1 = 30 + N * RH, y2 = y1 + RH;
      o += `<text class="cap" x="4" y="${y1 + 21}" style="font-size:13px">합</text><text class="cap" x="4" y="${y2 + 21}" style="font-size:13px">기준</text>`;
      s.sum.forEach((v, t) => {
        const cls = t === 4 ? '' : v >= MIN[t] ? 'path' : 'trybad2';
        o += `<g class="ac ${cls}"><rect x="${X0 + t * CW + 3}" y="${y1 + 2}" width="${CW - 6}" height="${RH - 6}" rx="6"/><text x="${X0 + t * CW + CW / 2}" y="${y1 + 21}" text-anchor="middle" style="font-size:13px">${v}</text></g>`;
        if (t < 4) o += `<text class="cn" x="${X0 + t * CW + CW / 2}" y="${y2 + 21}" text-anchor="middle">${MIN[t]} 이상</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + 5 * CW + 6} ${y2 + RH}" role="img" aria-label="재료 표와 영양소 합">${o}</svg>`;
    },
  };
}
