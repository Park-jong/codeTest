// ───────── 28071 승형이의 사탕 사기 ─────────
{
  const M = 3, K = 4, CANDY = [2, 3, 7];

  SIMS['Main_28071_승형이의사탕사기'] = {
    summary: `사탕이 a_i개씩 든 상자가 N종류(각각 무한히) 있고, 상자를 최대 M개까지 살 수 있습니다. 사탕의 총 개수가 동생 수 K로 나누어떨어져야 할 때 가져갈 수 있는 최대 사탕 수를 구합니다.`,
    idea: `총합 자체가 아니라 "K로 나눈 나머지"만 상태로 두면 됩니다. count[r] = 지금까지 고른 상자들로 만든, 나머지가 r인 총합의 최댓값입니다. 상자를 하나 더 고를 때마다 모든 나머지 c에서 각 상자를 붙여 (c + 사탕) % K 칸을 갱신하고, 이를 M번 반복합니다. count는 지우지 않고 이어 쓰므로 "M개 이하"가 자연스럽게 반영되고, 답은 나머지 0 칸입니다.`,
    input: `${CANDY.length} ${M} ${K}\n${CANDY.join(' ')}`,
    output: '16',
    inputNote: `상자 3종류(사탕 2, 3, 7개), 최대 3상자, 동생 4명. 7 + 7 + 2 = 16이 4로 나누어떨어지는 최댓값입니다.`,
    ranges: [[26, 38]],
    legend: [['dep', '이어 붙일 prev[c]'], ['cur', '갱신해 보는 count[(c + 사탕) % K]'], ['path', '값이 커져 갱신됨'], ['blank', '아직 만들 수 없는 나머지']],
    gen() {
      const st = { rows: [Array(K).fill(0)], count: Array(K).fill(0), round: -1, c: -1, candy: -1, to: -1, upd: false, done: false };
      const rec = recorder();
      const fmt = a => a.map((v, r) => v === 0 && r !== 0 ? '−' : v).join(' ');
      const vars = calc => [['prev', fmt(st.rows.at(-1))], ['count', fmt(st.count)], ['계산', calc || '-']];
      rec.push(26, `상자를 고르기 전: 나머지 0에 사탕 0개만 가능합니다. 다른 나머지는 아직 만들 수 없음(−)입니다.`, st, vars());
      let prev = Array(K).fill(0);
      for (let i = 0; i < M; i++) {
        st.round = i;
        for (let c = 0; c < K; c++) {
          if (prev[c] === 0 && c !== 0) continue;
          for (let ci = 0; ci < CANDY.length; ci++) {
            const candy = CANDY[ci], to = (c + candy) % K, cand = prev[c] + candy, old = st.count[to];
            st.upd = cand > old; if (st.upd) st.count[to] = cand;
            Object.assign(st, { c, candy: ci, to });
            rec.push(33, `${i + 1}번째 상자: 나머지 ${c}(사탕 ${prev[c]}개)에 ${candy}개 상자를 더하면 ${cand}개, 나머지 ${to}. ${st.upd ? `count[${to}] ${old === 0 && to !== 0 ? '첫 값' : old + '보다 큼'} → ${cand}로 갱신.` : `기존 ${old}개가 더 많아 그대로.`}`, st, vars(`(${c} + ${candy}) % ${K} = ${to}`));
          }
        }
        prev = [...st.count]; st.rows.push([...st.count]); Object.assign(st, { c: -1, candy: -1, to: -1, upd: false });
        rec.push(36, `${i + 1}번째 상자까지 끝. count를 prev로 복사합니다. 이제 상자 ${i + 1}개 이하로 만들 수 있는 나머지별 최댓값입니다.`, st, vars());
      }
      st.done = true;
      rec.push(38, `나머지 0 칸의 값 ${st.count[0]}이 답입니다 (7 + 7 + 2). 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, LX = 120, CW = 80, RH = 40;
      let o = `<text class="cap" x="8" y="22">나머지 r</text>`;
      for (let r = 0; r < K; r++) o += `<text class="cap" x="${LX + r * CW + CW / 2}" y="22" text-anchor="middle">${r}</text>`;
      const rowCount = M + 1;
      for (let i = 0; i < rowCount; i++) {
        const y = 34 + i * (RH + 6), filling = s.round >= 0 && i === s.round + 1 && s.rows.length === i, data = s.rows[i] || (filling ? s.count : null);
        o += `<text class="cap${data ? '' : ' faded'}" x="8" y="${y + 18}">${i === 0 ? '시작' : `상자 ${i}개 이하`}</text><text class="cn${data ? '' : ' faded'}" x="8" y="${y + 33}">${i === 0 ? '' : filling ? 'count (채우는 중)' : data && i === s.rows.length - 1 && !s.done ? '= prev' : ''}</text>`;
        for (let r = 0; r < K; r++) {
          const v = data ? data[r] : null, x = LX + r * CW;
          const isPrev = i === s.rows.length - 1 && s.c === r && !filling, isTo = filling && s.to === r;
          const cls = !data ? 'blank' : isTo ? (s.upd ? 'path' : 'cur') : isPrev ? 'dep' : (s.done && i === rowCount - 1 && r === 0) ? 'path' : v === 0 && r !== 0 ? 'blank' : 'vis';
          o += `<g class="ac ${cls}"><rect x="${x + 3}" y="${y}" width="${CW - 6}" height="${RH}" rx="7"/><text x="${x + CW / 2}" y="${y + RH / 2 + 5}" text-anchor="middle">${v == null ? '' : v === 0 && r !== 0 ? '−' : v}</text></g>`;
        }
      }
      if (s.c >= 0) {
        const y1 = 34 + (s.rows.length - 1) * (RH + 6) + RH, y2 = 34 + s.rows.length * (RH + 6);
        o += `<path class="flowl" d="M${LX + s.c * CW + CW / 2},${y1} L${LX + s.to * CW + CW / 2},${y2}" marker-end="url(#carr)"/>`;
      }
      const YC = 34 + rowCount * (RH + 6) + 14;
      o += `<text class="cap" x="8" y="${YC + 18}">사탕 상자</text>`;
      CANDY.forEach((c, k) => { o += `<g class="ac ${k === s.candy ? 'cur' : ''}"><rect x="${LX + k * 70 + 3}" y="${YC}" width="62" height="28" rx="14"/><text x="${LX + k * 70 + 34}" y="${YC + 19}" text-anchor="middle" style="font-size:13px">${c}개</text></g>`; });
      const defs = `<defs><marker id="carr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead hi"/></marker></defs>`;
      return `<svg class="anim-svg" viewBox="0 0 ${LX + K * CW + 10} ${YC + 36}" role="img" aria-label="나머지별 최대 사탕 표">${defs}${o}</svg>`;
    },
  };
}
