// ───────── 16570 앞뒤가 맞는 수열 ─────────
{
  const A = [1, 2, 1, 2, 1, 1, 2, 1], N = A.length;

  SIMS['Main_16570_앞뒤가맞는수열'] = {
    summary: `수열의 앞 k개와 뒤 k개가 같을 때 가장 큰 k(1 ≤ k < 길이)를 앞뒤계수라고 합니다. 수열의 앞부분을 원하는 만큼 잘라 낼 수 있을 때(안 잘라도 됨), 만들 수 있는 앞뒤계수의 최댓값과 그렇게 자르는 방법의 수를 구합니다.`,
    idea: `앞을 자르면 끝은 그대로이니, 수열을 뒤집으면 "뒤집은 수열의 접두사들"을 보는 문제가 됩니다. 각 접두사의 앞뒤계수는 KMP 실패 함수 값 length[j]와 같습니다. 실패 함수를 한 번 만들면서 가장 큰 값과 그 값이 나온 횟수를 셉니다.`,
    input: `${N}\n${A.join(' ')}`,
    output: '3 2',
    inputNote: `뒤집으면 1 2 1 1 2 1 2 1입니다. 맞춰 보던 길이가 어긋나 더 짧은 길이로 되돌아가는 경우가 두 번 나오고, 길이 3이 두 번 나옵니다.`,
    ranges: [[22, 46]],
    legend: [['fresh', 'reverse[i] (맞춰 볼 앞쪽 위치)'], ['cur', 'reverse[j]'], ['pathsoft', '이미 맞은 앞부분'], ['vis', '그와 같은 뒷부분']],
    gen() {
      const r = A.slice().reverse(), len = Array(N).fill(null); len[0] = 0;
      const st = { len: len.slice(), i: -1, j: -1, max: 0, count: 0, hl: null };
      const rec = recorder();
      const vars = () => [['i', st.i < 0 ? '-' : st.i], ['j', st.j < 0 ? '-' : st.j], ['maxLength', st.max], ['count', st.count]];
      rec.push(25, `수열을 뒤집습니다: ${r.join(' ')}. 이제 뒤집은 수열의 접두사마다 앞뒤계수(실패 함수)를 구합니다.`, st, vars());
      let i = 0;
      for (let j = 1; j < N; j++) {
        st.j = j; st.i = i;
        while (r[i] !== r[j] && i > 0) {
          const ni = len[i - 1];
          st.hl = { pre: i, suf: [j - i, j], ci: i, cj: j };
          rec.push(33, `reverse[${i}] = ${J(r[i], '과/와')} reverse[${j}] = ${J(r[j], '이/가')} 다릅니다. 이미 맞은 길이 ${i}의 앞뒤계수 length[${i - 1}] = ${J(ni, "으로/로")} 줄여 다시 맞춰 봅니다.`, st, vars());
          i = ni; st.i = i;
        }
        if (r[i] === r[j]) {
          len[j] = ++i;
          let note;
          if (i === st.max) { st.count++; note = `최댓값과 같아 count = ${st.count}`; }
          else if (i > st.max) { st.max = i; st.count = 1; note = `새 최댓값이라 maxLength = ${i}, count = 1`; }
          else note = `최댓값 ${st.max}보다 작습니다`;
          st.len = len.slice(); st.i = i; st.hl = { pre: i, suf: [j - i + 1, j + 1], ci: -1, cj: j };
          rec.push(36, `reverse[${i - 1}] = reverse[${j}] = ${J(r[j], '으로/로')} 같아 length[${j}] = ${i}. 앞 ${j + 1}개 접두사의 앞뒤계수는 ${i}입니다(${note}).`, st, vars());
        } else {
          len[j] = 0; st.len = len.slice(); st.hl = { pre: 0, suf: [0, 0], ci: 0, cj: j };
          rec.push(35, `처음부터 맞춰 봐도 reverse[0] = ${J(r[0], '과/와')} reverse[${j}] = ${J(r[j], '이/가')} 달라 length[${j}] = 0입니다.`, st, vars());
        }
      }
      st.i = st.j = -1; st.hl = null;
      rec.push(45, `가장 큰 앞뒤계수는 ${st.max}이고 ${st.count}번 나왔으니 "${st.max} ${st.count}"를 출력합니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, r = A.slice().reverse(), S = 52, X0 = 90;
      const h = s.hl;
      let o = `<text class="cap" x="4" y="50" style="font-size:13px">reverse</text><text class="cap" x="4" y="104" style="font-size:13px">length</text>`;
      r.forEach((v, idx) => {
        const cls = !h ? '' : idx === h.ci ? 'fresh' : idx === h.cj ? 'cur' : idx < h.pre ? 'pathsoft' : idx >= h.suf[0] && idx < h.suf[1] ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${X0 + idx * S + 3}" y="26" width="${S - 6}" height="${S - 8}" rx="6"/><text x="${X0 + idx * S + S / 2}" y="54" text-anchor="middle">${v}</text></g>`;
        o += `<text class="cn" x="${X0 + idx * S + S / 2}" y="16" text-anchor="middle">${idx}</text>`;
        const lv = s.len[idx];
        o += `<g class="ac ${lv != null && lv === s.max && s.max > 0 && f.line === 45 ? 'path' : lv != null ? '' : 'blank'}"><rect x="${X0 + idx * S + 3}" y="82" width="${S - 6}" height="${S - 14}" rx="6"/><text x="${X0 + idx * S + S / 2}" y="106" text-anchor="middle" style="font-size:14px">${lv ?? ''}</text></g>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * S + 8} 128" role="img" aria-label="뒤집은 수열과 실패 함수">${o}</svg>`;
    },
  };
}
