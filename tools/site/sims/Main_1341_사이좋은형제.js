// ───────── 1341 사이좋은 형제 ─────────
{
  const A = 11, B = 15;

  SIMS['Main_1341_사이좋은형제'] = {
    summary: `영식이와 민식이가 케이크를 번갈아 남은 것의 절반씩 먹는데, 누가 먹을지를 정한 패턴(영식 *, 민식 -)을 끝없이 반복합니다. 영식이가 먹는 양이 a/b가 되는 가장 짧은 패턴을 구합니다(60 이하가 없으면 -1).`,
    idea: `길이 L인 패턴에서 영식이 차례를 1, 민식이 차례를 0으로 쓴 이진수를 e라 하면, 영식이는 e / (2^L - 1)만큼 먹습니다. 그래서 a/b를 이진 소수로 한 자리씩 펼치듯이, 지금까지 자리로 만든 e에 1을 붙일지 0을 붙일지를 a/b와 비교해 정하고, e / (2^L - 1) = a/b가 되는 순간 멈춥니다.`,
    input: `${A} ${B}`,
    output: '*-**',
    inputNote: `11/15 = 1011₂ / (2⁴ - 1)이라 영식, 민식, 영식, 영식 순서를 반복하면 됩니다.`,
    ranges: [[12, 53]],
    legend: [['path', '영식이 먹는 차례 (*)'], ['vis', '민식이 먹는 차례 (-)']],
    gen() {
      const st = { pat: '', e: 0, et: 0 };
      const rec = recorder();
      let total = 1, et = 0, e = 0;
      const vars = () => [['패턴', st.pat || '-'], ['e / (2^L - 1)', `${st.e} / ${st.et}`]];
      for (let i = 0; i < 60; i++) {
        total *= 2; et = et * 2 + 1; e *= 2;
        if (A * et === (e + 1) * B) { st.pat += '*'; Object.assign(st, { e: e + 1, et }); rec.push(31, `${i + 1}자리째: 끝에 *를 붙이면 ${e + 1}/${et} = ${J(`${A}/${B}`, "이라/라")} 패턴이 완성됩니다.`, st, vars()); break; }
        if (A * et === e * B) { st.pat += '-'; Object.assign(st, { e, et }); rec.push(34, `${i + 1}자리째: 끝에 -를 붙이면 ${e}/${et} = ${J(`${A}/${B}`, "이라/라")} 패턴이 완성됩니다.`, st, vars()); break; }
        if (A * total < (e + 1) * B) { st.pat += '-'; Object.assign(st, { e, et }); rec.push(38, `${i + 1}자리째: 여기서 영식이가 먹으면 ${e + 1}/${total} > ${A}/${B}로 너무 많아서 민식이(-) 차례로 둡니다.`, st, vars()); }
        else { st.pat += '*'; e++; Object.assign(st, { e, et }); rec.push(41, `${i + 1}자리째: 영식이가 먹어도 ${e}/${total} ≤ ${A}/${B}라서 영식이(*) 차례로 둡니다.`, st, vars()); }
      }
      rec.push(13, `패턴 "${st.pat}"이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 70, X0 = 10;
      let o = '';
      [...s.pat].forEach((c, k) => { o += `<g class="ac ${c === '*' ? 'path' : 'vis'}"><rect x="${X0 + k * S + 4}" y="20" width="${S - 8}" height="56" rx="8"/><text x="${X0 + k * S + S / 2}" y="54" text-anchor="middle" style="font-size:24px">${c}</text></g><text class="cn" x="${X0 + k * S + S / 2}" y="94" text-anchor="middle">${c === '*' ? '영식' : '민식'} 1/${2 ** (k + 1)}</text>`; });
      o += `<text class="cap" x="${X0}" y="128">영식이 먹는 양: ${s.e} / ${s.et || 1} (목표 ${A}/${B})</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(360, X0 * 2 + 5 * S)} 140" role="img" aria-label="먹는 패턴">${o}</svg>`;
    },
  };
}
