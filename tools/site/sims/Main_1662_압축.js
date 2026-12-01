// ───────── 1662 압축 ─────────
{
  const STR = '12(34)5(2(78)9)', N = STR.length;

  SIMS['Main_1662_압축'] = {
    summary: `압축된 문자열에서 K(Q)는 문자열 Q를 K번 반복한 것을 뜻합니다(K는 한 자리 수, 괄호는 중첩 가능). 압축을 풀었을 때의 문자열 길이를 구합니다.`,
    idea: `실제로 풀면 너무 길어질 수 있으니 길이만 셉니다. 글자를 하나씩 보며 길이를 1씩 더하고, 여는 괄호를 만나면 바로 앞 글자가 반복 횟수 K이므로 방금 센 1을 빼고 K를 꺼낸 뒤, 괄호 안의 길이를 재귀로 구해 K배 해서 더합니다. 닫는 괄호를 만나면 지금까지 센 길이 × K를 돌려줍니다.`,
    input: STR,
    output: '30',
    inputNote: `"12(34)5(2(78)9)"는 1 + (34를 2번) + ("2(78)9"를 5번)입니다. 괄호 안에 괄호가 있어 재귀가 두 번 깊어집니다.`,
    ranges: [[20, 21], [26, 45]],
    legend: [['cur', '지금 보는 글자'], ['vis', '이미 센 글자'], ['pathsoft', '지금 재귀가 처리하는 괄호 구간']],
    gen() {
      const rec = recorder();
      const st = { idx: -1, depth: 0, lens: [], range: null };
      const vars = () => [['재귀 깊이', st.depth], ['길이(깊이별)', st.lens.join(' / ') || '-']];
      rec.push(20, `길이를 세는 재귀를 반복 횟수 1로 시작합니다.`, Object.assign(st, { lens: [0] }), vars());
      let index = 0;
      const stack = [];
      const lens = [];
      const go = (repeat, from) => {
        lens.push(0);
        const lv = lens.length - 1;
        for (; index < N; index++) {
          const c = STR[index];
          if (c === ')') {
            const ret = lens[lv] * repeat;
            Object.assign(st, { idx: index, depth: lv, lens: lens.slice(), range: [from, index] });
            rec.push(31, `')'를 만나 이 괄호 안의 길이 ${lens[lv]}에 반복 횟수 ${repeat}을 곱한 ${ret}을 돌려줍니다.`.replace(`${repeat}을`, J(repeat, '을/를')).replace(`${ret}을`, J(ret, '을/를')), st, vars());
            lens.pop();
            return ret;
          }
          if (c === '(') {
            lens[lv]--;
            const top = +stack.pop();
            Object.assign(st, { idx: index, depth: lv, lens: lens.slice(), range: [index, index] });
            rec.push(35, `'('를 만났습니다. 바로 앞 글자 ${top}은 반복 횟수이므로 세었던 1을 빼고, 괄호 안을 ${top}번 반복하는 재귀를 시작합니다.`.replace(`${top}은`, J(top, '은/는')), st, vars());
            const start = index;
            index++;
            const sub = go(top, start);
            lens[lv] += sub;
            Object.assign(st, { idx: index, depth: lv, lens: lens.slice(), range: null });
            rec.push(37, `돌아와서 길이에 ${J(sub, '을/를')} 더합니다. 이 깊이의 길이는 ${lens[lv]}입니다.`, st, vars());
          } else {
            stack.push(c); lens[lv]++;
            Object.assign(st, { idx: index, depth: lv, lens: lens.slice() });
            rec.push(41, `'${c}'${J(c, '을/를').slice(-1)} 스택에 넣고 길이를 1 늘립니다(${lens[lv]}).`, st, vars());
          }
        }
        return lens[lv];
      };
      const total = go(1, -1);
      Object.assign(st, { idx: -1, range: null, depth: 0, lens: [total] });
      rec.push(21, `압축을 푼 문자열의 길이는 ${total}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 34, X0 = 8;
      let o = '';
      [...STR].forEach((ch, i) => {
        const inR = s.range && i >= s.range[0] && i <= s.range[1];
        const cls = i === s.idx ? 'cur' : inR ? 'pathsoft' : i < s.idx || s.idx < 0 && s.lens.length === 1 && s.lens[0] > 0 ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${X0 + i * S + 2}" y="16" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X0 + i * S + S / 2}" y="${16 + S / 2 + 3}" text-anchor="middle">${ch}</text></g>`;
        o += `<text class="cn" x="${X0 + i * S + S / 2}" y="${16 + S + 12}" text-anchor="middle">${i}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * S} ${16 + S + 20}" role="img" aria-label="압축 문자열">${o}</svg>`;
    },
  };
}
