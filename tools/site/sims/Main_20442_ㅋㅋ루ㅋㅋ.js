// ───────── 20442 ㅋㅋ루ㅋㅋ ─────────
{
  const STR = 'RKKRRRKRKRKK', N = STR.length;

  SIMS['Main_20442_ㅋㅋ루ㅋㅋ'] = {
    summary: `K와 R로 된 문자열에서 글자를 골라(순서 유지) "K a개 + R 몇 개 + K a개" 꼴(ㅋㅋ루ㅋㅋ 문자열)을 만들 때, 가장 긴 길이를 구합니다. R은 하나 이상 있어야 하고 a는 0이어도 됩니다.`,
    idea: `양 끝에서 K를 한 쌍씩 쓰고, 그 안쪽에 남은 R을 모두 고르는 것이 가장 깁니다. 두 포인터 i, j를 양 끝에 두고, 둘 다 K면 K를 한 쌍 쓰며 안으로 들어가고(그때마다 "K 쌍 × 2 + 안쪽 R 수"로 답 갱신), 한쪽이 R이면 그 R을 버리고 그쪽만 안으로 옮깁니다. 안쪽 R 수는 처음 전체 R 수에서 버린 만큼 빼서 관리합니다.`,
    input: STR,
    output: '9',
    inputNote: `K 6개, R 6개입니다. K를 한 쌍만 쓰면 7, 두 쌍 쓰면 9, 세 쌍 쓰면 안쪽 R이 줄어 다시 7이 되어, 중간에서 가장 깁니다.`,
    ranges: [[15, 49]],
    legend: [['path', '양쪽에서 쓴 K'], ['dead', '버린 R'], ['vis', '안쪽 R (모두 고름)']],
    gen() {
      const used = Array(N).fill(''), st = { used: used.slice(), i: 0, j: N - 1 };
      const rec = recorder();
      let countR = [...STR].filter(c => c === 'R').length, max = countR, k = 0, i = 0, j = N - 1;
      const vars = () => [['K 개수', k], ['안쪽 R', countR], ['maxLength', max]];
      rec.push(24, `R이 ${countR}개라 K 없이 R만 골라도 길이 ${countR}입니다. i = 0, j = ${N - 1}에서 시작합니다.`, st, vars());
      while (i < j) {
        let msg, line;
        if (STR[i] === 'K' && STR[j] === 'K') {
          used[i] = used[j] = 'path'; k += 2;
          const before = max; if (countR > 0) max = Math.max(max, k + countR);
          msg = `양 끝 ${i}, ${j}번이 모두 K라 한 쌍으로 씁니다. K ${k}개 + 안쪽 R ${countR}개 = ${J(k + countR, '으로/로')}${max > before ? ' 최댓값을 갱신합니다.' : ` 최댓값 ${max}보다 크지 않습니다.`}`;
          i++; j--; line = 34;
        } else if (STR[i] === 'K') { used[j] = 'dead'; countR--; msg = `${j}번이 R이라 버리고 j를 옮깁니다(안쪽 R ${countR}개).`; j--; line = 38; }
        else if (STR[j] === 'K') { used[i] = 'dead'; countR--; msg = `${i}번이 R이라 버리고 i를 옮깁니다(안쪽 R ${countR}개).`; i++; line = 41; }
        else { used[i] = used[j] = 'dead'; countR -= 2; msg = `${i}번과 ${j}번이 모두 R이라 둘 다 버립니다(안쪽 R ${countR}개).`; i++; j--; line = 45; }
        Object.assign(st, { used: used.slice(), i, j });
        rec.push(line, msg, st, vars());
      }
      rec.push(48, `i와 j가 만났습니다. 가장 긴 ㅋㅋ루ㅋㅋ 문자열의 길이는 ${max}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 44, X0 = 8, Y = 30;
      let o = '';
      [...STR].forEach((ch, idx) => {
        const inside = idx >= s.i && idx <= s.j;
        const cls = s.used[idx] || (inside && ch === 'R' ? 'vis' : '');
        o += `<g class="ac ${cls}"><rect x="${X0 + idx * S + 2}" y="${Y}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X0 + idx * S + S / 2}" y="${Y + S / 2 + 3}" text-anchor="middle">${ch}</text></g>`;
        o += `<text class="cn" x="${X0 + idx * S + S / 2}" y="${Y + S + 14}" text-anchor="middle">${idx}</text>`;
      });
      if (s.i < s.j) [['i', s.i], ['j', s.j]].forEach(([n, p]) => { o += `<text x="${X0 + p * S + S / 2}" y="${Y - 10}" text-anchor="middle" style="font-weight:700;fill:var(--accent-ink)">${n}</text>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * S} ${Y + S + 22}" role="img" aria-label="문자열과 두 포인터">${o}</svg>`;
    },
  };
}
