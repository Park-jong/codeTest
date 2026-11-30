// ───────── 14943 벼룩 시장 ─────────
{
  const L0 = [3, -2, -4, 5, -1, -1];

  SIMS['Main_14943_벼룩시장'] = {
    summary: `일렬로 선 가게마다 벼룩을 팔려는 수(양수) 또는 사려는 수(음수)가 있고, 파는 총량과 사는 총량이 같습니다. 벼룩 한 마리를 거리 d만큼 옮기는 데 비용 d가 들 때, 모든 거래를 마치는 최소 배달 비용을 구합니다.`,
    idea: `왼쪽부터 보면서 "아직 다 못 판 첫 판매자"와 "아직 다 못 산 첫 구매자"를 짝지어 가능한 만큼 거래시키면 됩니다. 배달 경로가 서로 엇갈리지 않으므로 이렇게 순서대로 맞추는 것이 최소입니다. 판매자 포인터(plus)와 구매자 포인터(minus) 두 개가 각각 앞으로만 움직이는 투 포인터입니다.`,
    input: `${L0.length}\n${L0.join(' ')}`,
    output: '10',
    inputNote: `가게 6곳. 양수는 팔 벼룩 수, 음수는 살 벼룩 수입니다.`,
    ranges: [[22, 36]],
    legend: [['cur', 'plus (지금 판매자)'], ['dep', 'minus (지금 구매자)'], ['path', '이번 배달'], ['gone', '거래를 마친 가게']],
    gen() {
      const st = { cnt: [...L0], plus: 0, minus: 0, deliver: null, result: 0, log: [] };
      const rec = recorder(), n = L0.length;
      const vars = () => [['남은 거래', st.cnt.join(' ')], ['배달 기록', st.log.join(' + ') || '-'], ['result', st.result]];
      while (st.plus < n && st.cnt[st.plus] <= 0) st.plus++;
      while (st.minus < n && st.cnt[st.minus] >= 0) st.minus++;
      rec.push(26, `왼쪽부터 첫 판매자는 ${st.plus + 1}번 가게, 첫 구매자는 ${st.minus + 1}번 가게입니다.`, st, vars());
      while (st.plus < n && st.minus < n) {
        const d = Math.abs(st.plus - st.minus), buy = Math.min(st.cnt[st.plus], -st.cnt[st.minus]);
        st.result += d * buy; st.cnt[st.plus] -= buy; st.cnt[st.minus] += buy;
        st.deliver = { from: st.plus, to: st.minus, buy }; st.log.push(`${d}×${buy}`);
        rec.push(30, `${st.plus + 1}번 → ${st.minus + 1}번으로 ${buy}마리 배달: 거리 ${d} × ${buy} = ${d * buy}. 누적 비용 ${st.result}.`, st, vars());
        const op = st.plus, om = st.minus;
        while (st.plus < n && st.cnt[st.plus] <= 0) st.plus++;
        while (st.minus < n && st.cnt[st.minus] >= 0) st.minus++;
        st.deliver = null;
        if (st.plus < n && st.minus < n && (op !== st.plus || om !== st.minus))
          rec.push(34, `${op !== st.plus ? `${op + 1}번은 다 팔았으니 다음 판매자 ${st.plus + 1}번으로` : ''}${op !== st.plus && om !== st.minus ? ', ' : ''}${om !== st.minus ? `${om + 1}번은 다 샀으니 다음 구매자 ${st.minus + 1}번으로` : ''} 포인터를 옮깁니다.`, st, vars());
      }
      rec.push(36, `모든 거래가 끝났습니다. 최소 배달 비용은 ${st.result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, n = L0.length, S = 70, X0 = 40, Y = 100;
      let o = '';
      for (let i = 0; i < n; i++) {
        const v = s.cnt[i], x = X0 + i * S;
        const cls = s.deliver && (i === s.deliver.from || i === s.deliver.to) ? 'path' : i === s.plus ? 'cur' : i === s.minus ? 'dep' : v === 0 ? 'gone' : '';
        o += `<g class="ac ${cls}"><rect x="${x + 4}" y="${Y}" width="${S - 8}" height="48" rx="8"/><text x="${x + S / 2}" y="${Y + 30}" text-anchor="middle">${v > 0 ? '+' + v : v}</text></g>`;
        o += `<text class="cn" x="${x + S / 2}" y="${Y + 64}" text-anchor="middle">${i + 1}번 · ${L0[i] > 0 ? '판매' : '구매'} ${Math.abs(L0[i])}</text>`;
        const mk = [i === s.plus ? 'plus' : '', i === s.minus ? 'minus' : ''].filter(Boolean);
        if (mk.length) o += `<text class="mk strong" x="${x + S / 2}" y="${Y + 84}" text-anchor="middle">▲ ${mk.join('·')}</text>`;
      }
      if (s.deliver) {
        const x1 = X0 + s.deliver.from * S + S / 2, x2 = X0 + s.deliver.to * S + S / 2, top = Y - 20 - Math.abs(x2 - x1) * 0.18;
        o += `<path class="flowl" d="M${x1},${Y - 4} C${x1},${top} ${x2},${top} ${x2},${Y - 6}" marker-end="url(#farr)"/><text class="mk strong" x="${(x1 + x2) / 2}" y="${top + 8}" text-anchor="middle">${s.deliver.buy}마리</text>`;
      }
      const defs = `<defs><marker id="farr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead hi"/></marker></defs>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + n * S} ${Y + 96}" role="img" aria-label="가게와 배달">${defs}${o}</svg>`;
    },
  };
}
