// ───────── 1305 광고 ─────────
{
  const STR = 'abaababa', L = STR.length;

  SIMS['Main_1305_KMP_광고'] = {
    summary: `광고판에는 너비 L만큼만 보이고, 광고 문구는 끝없이 반복되며 왼쪽으로 흘러갑니다. 지금 보이는 L글자가 주어질 때, 가능한 광고 문구의 최소 길이를 구합니다.`,
    idea: `보이는 문자열이 길이 k 문구의 반복이라면 앞 L-k글자와 뒤 L-k글자가 같습니다. 그러니 k를 가장 작게 하려면 앞뒤가 같은 부분(접두사 = 접미사)이 가장 길어야 하고, 그 길이는 KMP 실패 함수의 마지막 값 arr[L-1]입니다. 답은 L - arr[L-1]입니다.`,
    input: `${L}\n${STR}`,
    output: '5',
    inputNote: `abaab가 반복되는 광고(abaab abaab…)의 일부입니다. 실패 함수를 만들 때 짧은 길이로 되돌아가는 경우가 두 번 나옵니다.`,
    ranges: [[16, 28]],
    legend: [['fresh', 'str[i] (맞춰 볼 앞쪽 위치)'], ['cur', 'str[j]'], ['pathsoft', '이미 맞은 앞부분'], ['vis', '그와 같은 뒷부분'], ['path', '광고 문구 한 번']],
    gen() {
      const arr = Array(L).fill(null); arr[0] = 0;
      const st = { arr: arr.slice(), hl: null, ad: 0 };
      const rec = recorder();
      let i = 0;
      const vars = () => [['i', i], ['j', st.j ?? '-']];
      rec.push(18, `실패 함수 arr[j] = str[0..j]에서 앞뒤가 같은 가장 긴 길이를 구합니다. arr[0] = 0입니다.`, st, vars());
      for (let j = 1; j < L; j++) {
        st.j = j;
        while (i !== 0 && STR[i] !== STR[j]) {
          const ni = arr[i - 1];
          st.hl = { pre: i, suf: [j - i, j], ci: i, cj: j };
          rec.push(21, `str[${i}] = '${STR[i]}', str[${j}] = '${STR[j]}'로 다릅니다. 맞은 길이 ${i}의 앞뒤 길이 arr[${i - 1}] = ${J(ni, '으로/로')} 줄입니다.`, st, vars());
          i = ni;
        }
        if (STR[i] === STR[j]) {
          arr[j] = ++i; st.arr = arr.slice(); st.hl = { pre: i, suf: [j - i + 1, j + 1], ci: -1, cj: j };
          rec.push(24, `str[${i - 1}] = str[${j}] = '${STR[j]}'로 같아 arr[${j}] = ${i}입니다.`, st, vars());
        } else {
          arr[j] = 0; st.arr = arr.slice(); st.hl = { pre: 0, suf: [0, 0], ci: 0, cj: j };
          rec.push(23, `처음부터 맞춰 봐도 str[0] = '${STR[0]}', str[${j}] = '${STR[j]}'로 달라 arr[${j}] = 0입니다.`, st, vars());
        }
      }
      st.j = null; st.hl = null; st.ad = L - arr[L - 1];
      rec.push(27, `앞뒤가 같은 가장 긴 길이가 arr[${L - 1}] = ${arr[L - 1]}이니, 광고 문구의 최소 길이는 ${L} - ${arr[L - 1]} = ${st.ad}(${STR.slice(0, st.ad)})입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52, X0 = 70, h = s.hl;
      let o = `<text class="cap" x="4" y="50" style="font-size:13px">str</text><text class="cap" x="4" y="104" style="font-size:13px">arr</text>`;
      [...STR].forEach((v, idx) => {
        const cls = s.ad ? (idx < s.ad ? 'path' : 'pathsoft') : !h ? '' : idx === h.ci ? 'fresh' : idx === h.cj ? 'cur' : idx < h.pre ? 'pathsoft' : idx >= h.suf[0] && idx < h.suf[1] ? 'vis' : '';
        o += `<text class="cn" x="${X0 + idx * S + S / 2}" y="16" text-anchor="middle">${idx}</text>`;
        o += `<g class="ac ${cls}"><rect x="${X0 + idx * S + 3}" y="26" width="${S - 6}" height="${S - 8}" rx="6"/><text x="${X0 + idx * S + S / 2}" y="54" text-anchor="middle">${v}</text></g>`;
        const lv = s.arr[idx];
        o += `<g class="ac ${lv == null ? 'blank' : ''}"><rect x="${X0 + idx * S + 3}" y="82" width="${S - 6}" height="${S - 14}" rx="6"/><text x="${X0 + idx * S + S / 2}" y="106" text-anchor="middle" style="font-size:14px">${lv ?? ''}</text></g>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + L * S + 8} 128" role="img" aria-label="광고판 문자열과 실패 함수">${o}</svg>`;
    },
  };
}
