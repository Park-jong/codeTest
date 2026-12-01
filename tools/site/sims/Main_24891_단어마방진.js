// ───────── 24891 단어 마방진 ─────────
{
  const L = 3, WORDS = ['TEA', 'ART', 'BAT', 'ABE', 'ARE'];

  SIMS['Main_24891_단어마방진'] = {
    summary: `길이 L인 단어 N개 중 L개를 골라, 가로로 읽은 단어들과 세로로 읽은 단어들이 같은 순서로 같은 L×L 단어 마방진을 만듭니다. 여러 개면 사전순으로 가장 빠른 것을, 없으면 NONE을 출력합니다.`,
    idea: `단어를 사전순으로 정렬한 뒤 한 줄씩 백트래킹으로 채웁니다. depth번째 줄에 놓을 단어의 앞 depth글자는 이미 놓은 줄들의 depth번째 글자(= depth번째 열)와 같아야 하므로, 맞지 않으면 바로 다음 단어로 넘어갑니다. 정렬된 순서로 처음 완성되는 마방진이 사전순으로 가장 빠릅니다.`,
    input: `${L} ${WORDS.length}\n${WORDS.join('\n')}`,
    output: 'BAT\nABE\nTEA',
    inputNote: `정렬하면 ABE, ARE, ART, BAT, TEA입니다. ABE로 시작하면 막히고, BAT로 시작해 둘째 줄에 ARE보다 앞선 ABE를 놓으면 완성됩니다.`,
    ranges: [[29, 70]],
    legend: [['cur', '이번에 놓아 본 줄'], ['trybad2', '열과 맞지 않는 글자'], ['vis', '이미 놓은 줄'], ['path', '완성']],
    gen() {
      const words = [...WORDS].sort(), used = Array(words.length).fill(false), sq = Array.from({ length: L }, () => Array(L).fill(''));
      const st = { sq: sq.map(r => r.slice()), depth: -1, bad: null, done: false, rows: [] };
      const rec = recorder();
      const vars = () => [['놓은 줄', st.rows.join(', ') || '없음']];
      rec.push(33, `단어를 사전순으로 정렬하면 ${words.join(', ')}입니다. 첫 줄부터 차례로 채웁니다.`, st, vars());
      const snap = (depth, bad) => { st.sq = sq.map(r => r.slice()); st.depth = depth; st.bad = bad; };
      const go = depth => {
        if (depth === L) return true;
        for (let i = 0; i < words.length; i++) {
          if (used[i]) continue;
          const w = words[i];
          let bad = -1;
          for (let j = 0; j < depth; j++) if (sq[j][depth] !== w[j]) { bad = j; break; }
          if (bad >= 0) {
            const keep = sq[depth].slice(); for (let j = 0; j < L; j++) sq[depth][j] = w[j];
            snap(depth, bad); rec.push(56, `${depth + 1}번째 줄에 ${w}: ${bad + 1}번째 글자 '${w[bad]}'가 ${bad + 1}번째 줄의 ${depth + 1}번째 글자 '${sq[bad][depth]}'와 달라서 안 됩니다.`, st, vars());
            sq[depth] = keep; continue;
          }
          for (let j = 0; j < L; j++) sq[depth][j] = w[j];
          used[i] = true; st.rows.push(w);
          snap(depth, null); rec.push(63, `${depth + 1}번째 줄에 ${w}를 놓습니다.${depth ? ` 앞 ${depth}글자가 위에서 정해진 열과 맞습니다.` : ''}`, st, vars());
          if (go(depth + 1)) return true;
          used[i] = false; st.rows.pop(); for (let j = 0; j < L; j++) sq[depth][j] = '';
          snap(depth, null); rec.push(67, `${w} 다음 줄을 채울 단어가 없어 ${w}를 빼고 다음 단어를 봅니다.`, st, vars());
        }
        return false;
      };
      go(0);
      snap(-1, null); st.done = true;
      rec.push(37, `${st.rows.join(' / ')}로 완성했습니다. 가로와 세로가 같고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 64, O = 8;
      let o = '';
      for (let r = 0; r < L; r++) for (let c = 0; c < L; c++) {
        const ch = s.sq[r][c], cls = s.done ? 'path' : r === s.depth ? (s.bad != null && c === s.bad ? 'trybad2' : 'cur') : (s.bad != null && r === s.bad && c === s.depth) ? 'trybad2' : ch ? 'vis' : 'blank';
        o += `<g class="ac ${cls}"><rect x="${O + c * S + 2}" y="${O + r * S + 2}" width="${S - 4}" height="${S - 4}" rx="8"/><text x="${O + c * S + S / 2}" y="${O + r * S + S / 2 + 6}" text-anchor="middle" style="font-size:22px">${ch}</text></g>`;
      }
      o += `<text class="cn" x="${O + L * S + 16}" y="${O + 20}">가로 = 세로</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + L * S + 110} ${O * 2 + L * S}" role="img" aria-label="단어 마방진">${o}</svg>`;
    },
  };
}
