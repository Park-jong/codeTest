// ───────── 17205 진우의 비밀번호 ─────────
{
  const N = 3, PW = 'cab', AB = 'abcdefghijklmnopqrstuvwxyz';

  SIMS['Main_17205_진우의비밀번호'] = {
    summary: `소문자로만 된 길이 1~N의 모든 문자열을 사전 순으로 하나씩(1초에 하나) 시도할 때, 주어진 비밀번호를 맞히기까지 몇 초가 걸리는지 구합니다.`,
    idea: `직접 세면 너무 많으니 "건너뛰는 덩어리"의 크기를 셉니다. count[k] = 길이 1~k인 문자열 수입니다. 비밀번호의 i번째 글자가 c라면, 그 자리에 c보다 앞선 글자가 오는 문자열들은 모두 먼저 시도되는데, 앞선 글자 하나마다 그 글자로 끝나는 접두사 1개 + 뒤에 붙일 수 있는 count[N − i − 1]개가 한 덩어리입니다. 덩어리들을 더하고, 접두사 자체를 시도하는 1초를 더해 가면 답이 됩니다.`,
    input: `${N}\n${PW}`,
    output: '1410',
    inputNote: `최대 길이 3, 비밀번호 "cab". 사전 순으로 a, aa, aaa, aab, …를 거쳐 1410번째에 맞힙니다.`,
    ranges: [[17, 27]],
    legend: [['win', '건너뛴 덩어리 (앞선 글자)'], ['cur', '비밀번호의 글자'], ['vis', '이미 정해진 자리']],
    gen() {
      const st = { count: Array(N + 1).fill(null), ci: -1, i: -1, phase: '', result: 0 };
      const rec = recorder();
      const vars = calc => [['result', st.result], ['계산', calc || '-']];
      st.count[0] = 0;
      for (let k = 1; k <= N; k++) {
        st.count[k] = (st.count[k - 1] + 1) * 26; st.ci = k;
        rec.push(20, `count[${k}] = (count[${k - 1}] + 1) × 26 = ${st.count[k]}. 길이 1~${k}인 문자열 수입니다 (빈 문자열 1개를 더해 26갈래로 늘린 것).`, st, vars(`(${st.count[k - 1]} + 1) × 26 = ${st.count[k]}`));
      }
      st.ci = -1;
      for (let i = 0; i < PW.length; i++) {
        const c = PW.charCodeAt(i) - 97, block = st.count[N - i - 1] + 1, prefix = PW.slice(0, i);
        st.i = i; st.phase = 'skip'; st.result += block * c;
        rec.push(24, c ? `${i + 1}번째 자리: '${PW[i]}'보다 앞선 글자 ${c}개(${AB.slice(0, c).split('').join(', ')})로 시작하는 "${prefix}?" 덩어리를 건너뜁니다. 덩어리 하나 = 접두사 1개 + 뒤에 붙는 count[${N - i - 1}] = ${block}개 → ${block} × ${c} = ${block * c}` : `${i + 1}번째 자리: '${PW[i]}'는 가장 앞선 글자라 건너뛸 덩어리가 없습니다.`, st, vars(`${block} × ${c} = ${block * c}`));
        st.phase = 'self'; st.result++;
        rec.push(25, `그다음 "${PW.slice(0, i + 1)}" 자체를 시도하므로 1초를 더합니다. 지금까지 ${st.result}번째 시도입니다.`, st, vars(`+1 → ${st.result}`));
      }
      st.phase = 'done';
      rec.push(27, `"${PW}"를 ${st.result}번째 시도에서 맞힙니다. 답은 ${st.result}초로, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, LX = 92, W = 15.4;
      let o = `<text class="cap" x="6" y="22">count[k]</text>`;
      for (let k = 0; k <= N; k++) {
        const x = LX + k * 96, cls = k === s.ci ? 'cur' : s.count[k] != null ? 'vis' : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x}" y="4" width="90" height="30" rx="7"/><text x="${x + 45}" y="24" text-anchor="middle" style="font-size:14px">${s.count[k] ?? ''}</text></g><text class="cn" x="${x + 45}" y="47" text-anchor="middle">k = ${k}</text>`;
      }
      for (let i = 0; i < PW.length; i++) {
        const y = 70 + i * 62, c = PW.charCodeAt(i) - 97, active = i === s.i, past = i < s.i || s.phase === 'done';
        o += `<text class="cap${active || past ? '' : ' faded'}" x="6" y="${y + 16}">${i + 1}번째</text><text class="cn${active || past ? '' : ' faded'}" x="6" y="${y + 31}">"${PW.slice(0, i)}" 다음</text>`;
        for (let k = 0; k < 26; k++) {
          const cls = !(active || past) ? 'gone' : k < c ? 'win' : k === c ? (active && s.phase === 'self' || past ? 'cur' : 'dep') : 'gone';
          o += `<g class="ac ${cls}"><rect x="${LX + k * W}" y="${y}" width="${W - 2}" height="24" rx="3"/><text x="${LX + k * W + (W - 2) / 2}" y="${y + 16}" text-anchor="middle" style="font-size:10.5px">${AB[k]}</text></g>`;
        }
        if (active || past) {
          const block = s.count[N - i - 1] + 1;
          o += `<text class="cn" x="${LX}" y="${y + 40}">${c ? `건너뜀: ${c}덩어리 × ${block}개 = ${c * block}` : '건너뛸 덩어리 없음'}  ·  "${PW.slice(0, i + 1)}" 시도 +1</text>`;
        }
      }
      const H = 70 + PW.length * 62 + 10;
      o += `<text class="cap" x="6" y="${H + 8}">시도 횟수 result = ${s.result}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 500 ${H + 18}" role="img" aria-label="자리별 건너뛰는 덩어리">${o}</svg>`;
    },
  };
}
