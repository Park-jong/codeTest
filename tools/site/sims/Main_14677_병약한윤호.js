// ───────── 14677 병약한 윤호 ─────────
{
  const STR = 'BLDDLB', N = STR.length / 3, ORDER = 'BLD', NAME = { B: '아침', L: '점심', D: '저녁' };

  SIMS['Main_14677_병약한윤호'] = {
    summary: `약 3N개가 한 줄로 놓여 있고, 아침(B)·점심(L)·저녁(D) 순서로 반복해 먹어야 합니다. 매번 줄의 맨 앞이나 맨 뒤에서만 꺼낼 수 있을 때 최대 몇 개를 먹을 수 있는지 구합니다.`,
    idea: `지금 남은 약 줄(문자열)이 상태입니다. 먹은 개수로 다음에 먹을 약 종류가 정해지므로, 맨 앞이나 맨 뒤가 그 종류이면 하나를 뗀 문자열을 큐에 넣는 BFS를 합니다. 같은 문자열은 한 번만 보고, 지금까지 가장 짧아진 줄로 먹은 개수의 최댓값을 구합니다.`,
    input: `${N}\n${STR}`,
    output: '6',
    inputNote: `"BLDDLB"는 처음 B가 앞뒤 양쪽에 있어서 첫 수부터 갈림길이 생깁니다. 한쪽 길이 막혀도 다른 길로 끝까지 먹을 수 있는지 BFS가 모두 살펴봅니다.`,
    ranges: [[20, 66]],
    legend: [['cur', '지금 꺼낸 상태'], ['fresh', '이번에 큐에 넣은 상태'], ['vis', '이미 본 상태']],
    gen() {
      const m = STR.length, q = [STR], seen = new Set([STR]), states = [{ s: STR, eaten: 0 }];
      const st = { states, cur: -1, fresh: [] };
      const rec = recorder();
      let result = 0;
      const vars = () => [['다음 약', st.cur >= 0 ? ORDER[(m - states[st.cur].s.length) % 3] : 'B'], ['result', result]];
      rec.push(23, `처음 줄 "${STR}"를 큐에 넣습니다. 첫 약은 아침(B)입니다.`, st, vars());
      while (q.length) {
        const c = q.shift(); result = Math.max(result, m - c.length);
        const t = ORDER[(m - c.length) % 3], fresh = [];
        st.cur = states.findIndex(x => x.s === c);
        if (c.length) for (const [nx, side] of [[c[0] === t ? c.slice(1) : null, '앞'], [c.at(-1) === t ? c.slice(0, -1) : null, '뒤']]) {
          if (nx == null || seen.has(nx)) continue;
          seen.add(nx); q.push(nx); states.push({ s: nx, eaten: m - nx.length }); fresh.push(`${side}에서 ${t} → "${nx || '(빈 줄)'}"`);
        }
        st.fresh = states.slice(states.length - fresh.length).map(x => x.s);
        rec.push(c.length ? 31 : 28, `"${c || '(빈 줄)'}"(먹은 약 ${m - c.length}개): ${!c.length ? '모두 먹었습니다.' : fresh.length ? `다음 ${NAME[t]} 약(${t})을 ${fresh.join(', ')}.` : `양 끝 어디에도 ${NAME[t]} 약(${t})이 없어 더 먹을 수 없습니다.`}`, st, vars());
      }
      st.cur = -1; st.fresh = [];
      rec.push(38, `최대 ${result}개를 먹을 수 있고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, CW = 108, RH = 34, X0 = 6, m = STR.length;
      let o = '';
      for (let e = 0; e <= m; e++) o += `<text class="cn" x="${X0 + e * CW + CW / 2}" y="16" text-anchor="middle">${e}개 먹음</text>`;
      const rows = {};
      s.states.forEach((x, k) => {
        const r = rows[x.eaten] = (rows[x.eaten] || 0) + 1, y = 22 + (r - 1) * (RH + 6);
        const cls = k === s.cur ? 'cur' : s.fresh.includes(x.s) ? 'fresh' : 'vis';
        o += `<g class="ac ${cls}"><rect x="${X0 + x.eaten * CW + 4}" y="${y}" width="${CW - 8}" height="${RH}" rx="6"/><text x="${X0 + x.eaten * CW + CW / 2}" y="${y + 22}" text-anchor="middle" style="font-size:14px">${x.s || '∅'}</text></g>`;
      });
      const maxR = Math.max(1, ...Object.values(rows));
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + (m + 1) * CW} ${26 + maxR * (RH + 6)}" role="img" aria-label="남은 약 줄 상태">${o}</svg>`;
    },
  };
}
