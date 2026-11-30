// ───────── 3779 주기 ─────────
{
  const S = 'aabaabaa', N = S.length;

  SIMS['Main_3779_KMP_주기'] = {
    summary: `문자열 S의 길이 2 이상인 모든 접두사에 대해, 그 접두사가 어떤 문자열 A를 K번(K > 1) 이어 붙인 모양이면 접두사 길이와 가장 큰 K를 출력합니다.`,
    idea: `KMP의 실패 함수 fail[i] = S[0..i]에서 "접두사이면서 접미사인 가장 긴 부분"의 길이를 구합니다. 길이 L인 접두사에서 b = L − fail[L−1]이 가장 짧은 반복 단위 후보이고, L이 b로 나누어떨어지면서 b < L이면 그 접두사는 길이 b인 문자열을 L / b번 반복한 것입니다.`,
    input: `${N}\n${S}\n0`,
    output: 'Test case #1\n2 2\n6 2',
    inputNote: `문자열 "aabaabaa" 하나(마지막 0은 입력 끝).`,
    ranges: [[20, 46]],
    legend: [['cur', '지금 보는 글자 i'], ['dep', '맞춰 보는 위치 j'], ['path', '반복 단위 A'], ['vis', '구한 fail 값']],
    gen() {
      const fail = Array(N).fill(null); fail[0] = 0;
      const st = { fail, i: -1, j: -1, phase: 'fail', L: 0, b: 0, ok: false, out: [] };
      const rec = recorder();
      const vars = calc => [['fail', fail.map(v => v ?? '·').join(' ')], ['출력', st.out.join(' / ') || '-'], ['계산', calc || '-']];
      rec.push(35, `fail[0] = 0에서 시작해 실패 함수를 채웁니다.`, st, vars());
      let j = 0;
      for (let i = 1; i < N; i++) {
        const fallback = [];
        while (j > 0 && S[i] !== S[j]) { fallback.push(j); j = fail[j - 1]; }
        if (S[i] === S[j]) fail[i] = ++j; else fail[i] = 0;
        st.i = i; st.j = j;
        rec.push(fallback.length ? 39 : 42, `i = ${i} ('${S[i]}'): ${fallback.length ? `${J(`S[${fallback[0]}]`, '과/와')} 달라서 j를 fail로 되돌려 ${fallback.map(x => x).join(' → ')} → ${j}까지 물러난 뒤 ` : ''}${fail[i] ? `앞에서 ${fail[i]}글자가 맞으므로 fail[${i}] = ${fail[i]}` : `맞는 접두사가 없어 fail[${i}] = 0`}`, st, vars());
      }
      st.phase = 'check'; st.i = st.j = -1;
      for (let i = 1; i < N; i++) {
        const a = fail[i], b = i + 1 - a, L = i + 1; st.L = L; st.b = b; st.ok = !(a < b || a % b !== 0);
        if (st.ok) st.out.push(`${L} ${L / b}`);
        rec.push(st.ok ? 28 : 27, `길이 ${L}인 접두사: fail = ${a}, 반복 단위 후보 b = ${L} − ${a} = ${b}. ${st.ok ? `${J(L, '이/가')} ${J(b, '으로/로')} 나누어떨어져 "${S.slice(0, b)}"를 ${L / b}번 반복한 모양입니다 → "${L} ${L / b}" 출력` : `${a < b ? '겹치는 부분이 단위보다 짧아' : `${J(L, '이/가')} ${J(b, '으로/로')} 나누어떨어지지 않아`} 주기 문자열이 아닙니다.`}`, st, vars(`b = ${b}`));
      }
      st.L = 0;
      rec.push(30, `출력은 ${st.out.join(', ')}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 54, X0 = 70;
      let o = `<text class="cap" x="6" y="44">S</text><text class="cap" x="6" y="120">fail</text>`;
      for (let k = 0; k < N; k++) {
        const x = X0 + k * C;
        let cls = '';
        if (s.phase === 'fail') cls = k === s.i ? 'cur' : (s.j > 0 && k === s.j - 1) ? 'dep' : '';
        else if (s.L) cls = k < s.L ? (s.ok && k < s.b ? 'path' : s.ok ? 'vis' : 'win') : 'gone';
        o += `<g class="ac ${cls}"><rect x="${x + 3}" y="20" width="${C - 6}" height="40" rx="7"/><text x="${x + C / 2}" y="46" text-anchor="middle">${S[k]}</text></g><text class="cn" x="${x + C / 2}" y="74" text-anchor="middle">${k}</text>`;
        o += `<g class="ac ${s.fail[k] != null ? (s.phase === 'fail' && k === s.i ? 'cur' : 'vis') : 'blank'}"><rect x="${x + 3}" y="96" width="${C - 6}" height="38" rx="7"/><text x="${x + C / 2}" y="121" text-anchor="middle">${s.fail[k] ?? ''}</text></g>`;
      }
      if (s.phase === 'check' && s.ok && s.L) for (let r = 0; r < s.L / s.b; r++) o += `<path class="rngp" d="M${X0 + r * s.b * C + 6},14 H${X0 + (r + 1) * s.b * C - 6}"/>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * C + 6} 142" role="img" aria-label="문자열과 실패 함수">${o}</svg>`;
    },
  };
}
