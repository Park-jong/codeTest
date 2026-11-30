// ───────── 1062 가르침 ─────────
{
  const K = 6, WORDS = ['antarctica', 'antartica', 'antabtica', 'antaretica'], AB = 'abcdefghijklmnopqrstuvwxyz';
  const mask = w => [...w].reduce((m, ch) => m | (1 << (ch.charCodeAt(0) - 97)), 0);

  SIMS['Main_1062_가르침'] = {
    summary: `남극 언어의 단어는 모두 "anta"로 시작해 "tica"로 끝납니다. 글자 K개만 가르칠 수 있을 때, 가르친 글자로만 이루어진 단어를 최대 몇 개 읽을 수 있는지 구합니다.`,
    idea: `a, n, t, i, c 다섯 글자는 모든 단어에 있으니 반드시 가르쳐야 합니다(K < 5면 0). 남은 K − 5개를 나머지 21글자 중에서 고르는 모든 조합을 DFS로 시도합니다. 글자 집합과 단어를 26비트 비트마스크로 바꿔 두면 "단어의 글자가 모두 가르친 글자인가"를 (가르친 | 단어) == 가르친 한 번으로 확인할 수 있습니다.`,
    input: `${WORDS.length} ${K}\n${WORDS.join('\n')}`,
    output: '2',
    inputNote: `단어 4개, K = 6. 기본 다섯 글자 외에 한 글자만 더 가르칠 수 있습니다.`,
    ranges: [[25, 47]],
    legend: [['dep', '기본 다섯 글자 (a·c·i·n·t)'], ['cur', '이번에 고른 글자'], ['path', '읽을 수 있는 단어'], ['gone', '못 읽는 단어']],
    gen() {
      const base = mask('acint'), wm = WORDS.map(mask);
      const st = { bit: base, pick: -1, readable: [], max: 0, bestPick: -1 };
      const rec = recorder();
      const vars = () => [['가르친 글자', [...AB].filter((_, k) => st.bit >> k & 1).join('')], ['읽는 단어 수', st.readable.length], ['max', st.max]];
      rec.push(25, `a, c, i, n, t 다섯 글자를 먼저 가르칩니다(비트 ${base.toString(2).padStart(26, '0').replace(/^0+/, '')}). 남은 ${K - 5}글자를 고릅니다.`, st, vars());
      for (let i = 0; i < 26; i++) {
        const nb = base | (1 << i);
        if (nb === base) continue;
        st.bit = nb; st.pick = i;
        st.readable = wm.map((m, w) => ((nb | m) === nb ? w : -1)).filter(w => w >= 0);
        const better = st.readable.length > st.max; if (better) { st.max = st.readable.length; st.bestPick = i; }
        rec.push(39, `'${AB[i]}'${'lmnr'.includes(AB[i]) ? '을' : '를'} 더 가르치면 읽을 수 있는 단어는 ${st.readable.length ? st.readable.map(w => WORDS[w]).join(', ') : '없음'} (${st.readable.length}개).${better ? ' 지금까지 최대.' : ''}`, st, vars());
      }
      st.bit = base | (1 << st.bestPick); st.pick = st.bestPick;
      st.readable = wm.map((m, w) => ((st.bit | m) === st.bit ? w : -1)).filter(w => w >= 0);
      rec.push(27, `'${AB[st.bestPick]}'${'lmnr'.includes(AB[st.bestPick]) ? '을' : '를'} 가르칠 때 ${st.max}개로 가장 많이 읽습니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 34, base = mask('acint');
      let o = '';
      for (let k = 0; k < 26; k++) {
        const x = 6 + (k % 13) * (W + 4), y = 8 + Math.floor(k / 13) * (W + 6);
        const cls = base >> k & 1 ? 'dep' : k === s.pick ? 'cur' : '';
        o += `<g class="ac ${cls}"><rect x="${x}" y="${y}" width="${W}" height="${W}" rx="7"/><text x="${x + W / 2}" y="${y + W / 2 + 5}" text-anchor="middle" style="font-size:14px">${AB[k]}</text></g>`;
      }
      WORDS.forEach((w, k) => {
        const y = 100 + k * 40, ok = s.readable.includes(k);
        o += `<g class="ac ${s.pick < 0 ? '' : ok ? 'path' : 'gone'}"><rect x="6" y="${y}" width="230" height="32" rx="8"/></g>`;
        [...w].forEach((ch, j) => {
          const known = s.bit >> (ch.charCodeAt(0) - 97) & 1;
          o += `<text x="${20 + j * 16}" y="${y + 22}" class="${known ? '' : 'missing'}" style="font-size:14px">${ch}</text>`;
        });
      });
      return `<svg class="anim-svg" viewBox="0 0 ${6 + 13 * (W + 4)} 262" role="img" aria-label="알파벳과 단어">${o}</svg>`;
    },
  };
}
