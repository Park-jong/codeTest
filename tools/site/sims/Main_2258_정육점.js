// ───────── 2258 정육점 ─────────
{
  const M = 10, MEATS = [[4, 5], [3, 2], [6, 9], [1, 5], [2, 2], [5, 7]], N = MEATS.length;

  SIMS['Main_2258_정육점'] = {
    summary: `고기 덩어리 N개마다 무게와 가격이 있습니다. 한 덩어리를 사면 그보다 싼 덩어리는 모두 덤으로 받습니다(같은 가격은 덤이 아님). 무게 M 이상을 얻는 최소 비용을 구합니다. 불가능하면 -1입니다.`,
    idea: `가격 오름차순(같으면 무게 내림차순)으로 정렬하고 차례로 "이 덩어리를 산다"고 해 봅니다. 그러면 앞의 더 싼 덩어리들은 모두 덤이고, 같은 가격의 앞 덩어리들은 같이 사야 하므로 비용이 더해집니다. 얻는 무게 = (더 싼 덩어리 무게 합) + (같은 가격 덩어리 무게 합)이 M 이상이면 비용 = 같은 가격 덩어리 가격 합으로 답을 갱신합니다.`,
    input: `${N} ${M}\n${MEATS.map(m => m.join(' ')).join('\n')}`,
    output: '7',
    inputNote: `무게 10이 필요합니다. 가격 5짜리 둘을 함께 사면 10을 내지만, 가격 7짜리 하나를 사면 더 싼 덩어리가 모두 덤이라 7로 충분합니다.`,
    ranges: [[29, 61]],
    legend: [['cur', '지금 산다고 해 보는 덩어리'], ['fresh', '같은 가격이라 함께 사야 하는 덩어리'], ['vis', '더 싸서 덤으로 받는 덩어리'], ['path', '무게가 충분한 경우']],
    gen() {
      const meats = MEATS.map(([w, p], i) => ({ w, p, i })).sort((a, b) => a.p === b.p ? b.w - a.w : a.p - b.p);
      const rec = recorder();
      let ws = 0, result = -1, prev = -1, sw = 0, sp = 0;
      const st = { order: meats.map(m => m.i), k: -1, sameFrom: -1, ok: false };
      const vars = () => [['result', result]];
      rec.push(57, `덩어리를 가격 오름차순(같으면 무게 큰 순)으로 정렬했습니다.`, st, vars());
      let sameFrom = 0;
      meats.forEach((m, k) => {
        if (m.p === prev) { sp += m.p; sw += m.w; }
        else { ws += sw; sp = m.p; sw = m.w; sameFrom = k; }
        const got = ws + sw, ok = got >= M;
        let note = '';
        if (ok) { const before = result; result = result === -1 ? sp : Math.min(result, sp); note = result !== before ? ` 무게가 충분하니 비용 ${J(sp, '으로/로')} 답을 갱신합니다.` : ` 무게는 충분하지만 비용 ${sp}가 지금 답 ${result}보다 크거나 같습니다.`; }
        Object.assign(st, { k, sameFrom, ok });
        prev = m.p;
        rec.push(ok ? 46 : 44, `${m.i + 1}번 덩어리(무게 ${m.w}, 가격 ${m.p})를 산다고 하면: 더 싼 덩어리 무게 ${ws}${k > sameFrom ? ` + 같은 가격 ${k - sameFrom + 1}개 무게 ${sw}` : ` + 자기 무게 ${sw}`} = ${got}${ok ? ` ≥ ${M}` : ` < ${M}`}, 비용 ${sp}.${note || ' 무게가 모자랍니다.'}`.replace(`비용 ${sp}가`, `비용 ${J(sp, '이/가')}`), st, vars());
      });
      Object.assign(st, { k: -1 });
      rec.push(53, `최소 비용은 ${result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X0 = 8, CW = 96, RH = 36, Y0 = 28;
      let o = '';
      ['덩어리', '무게', '가격'].forEach((h, c) => { o += `<text class="cap" x="${X0 + c * (CW + 6) + CW / 2}" y="18" text-anchor="middle" style="font-size:12px">${h}</text>`; });
      s.order.forEach((idx, r) => {
        const [w, p] = MEATS[idx], y = Y0 + r * RH;
        let cls = '';
        if (s.k >= 0) cls = r === s.k ? (s.ok ? 'path' : 'cur') : r < s.k ? (r >= s.sameFrom ? 'fresh' : 'vis') : '';
        [`${idx + 1}번`, w, p].forEach((t, c) => { o += `<g class="ac ${cls}"><rect x="${X0 + c * (CW + 6)}" y="${y}" width="${CW}" height="${RH - 6}" rx="6"/><text x="${X0 + c * (CW + 6) + CW / 2}" y="${y + RH / 2 + 1}" text-anchor="middle" style="font-size:14px">${t}</text></g>`; });
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + 3 * (CW + 6)} ${Y0 + N * RH + 4}" role="img" aria-label="정렬된 덩어리">${o}</svg>`;
    },
  };
}
