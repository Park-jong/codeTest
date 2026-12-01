// ───────── 19539 사과나무 ─────────
{
  const TREE = [4, 1, 5, 2, 0, 3], N = TREE.length;

  SIMS['Main_19539_사과나무'] = {
    summary: `높이 0인 나무 N그루를 키웁니다. 하루에 1만큼 키우는 물뿌리개와 2만큼 키우는 물뿌리개를 반드시 함께 써야 합니다(한 나무에 둘 다 써도 됨). 원하는 높이 배치를 정확히 만들 수 있는지 판단합니다.`,
    idea: `하루에 늘어나는 높이는 항상 3이므로 높이 합이 3의 배수여야 하고, 걸리는 날은 합 / 3일입니다. 각 나무 높이를 "2짜리 몇 번 + (홀수면) 1짜리 한 번"으로 나누면, 2짜리 한 번은 1짜리 두 번으로 바꿀 수 있지만 1짜리 한 번을 2짜리로 바꿀 수는 없습니다. 그래서 꼭 필요한 1짜리 횟수(oneCount)가 쓸 수 있는 2짜리 횟수(twoCount) 이하이면 둘의 횟수를 똑같이 맞출 수 있습니다.`,
    input: `${N}\n${TREE.join(' ')}`,
    output: 'YES',
    inputNote: `나무 6그루, 높이 합 15입니다. 홀수인 나무가 1, 5, 3 세 그루라 1짜리가 최소 3번 필요하지만, 2짜리로 나눈 횟수가 6번이라 충분합니다.`,
    ranges: [[21, 35]],
    legend: [['cur', '지금 보는 나무'], ['path', '2짜리 물뿌리개 몫'], ['fresh', '꼭 필요한 1짜리 몫']],
    gen() {
      const rec = recorder();
      let one = 0, two = 0, sum = 0;
      const st = { k: -1, done: -1 };
      const vars = () => [['sum', sum], ['oneCount', one], ['twoCount', two]];
      rec.push(24, `나무마다 높이를 2짜리 몫과 1짜리 몫으로 나눠 셉니다.`, st, vars());
      TREE.forEach((h, k) => {
        sum += h; one += h % 2; two += Math.floor(h / 2);
        Object.assign(st, { k, done: k });
        rec.push(28, `${k + 1}번 나무(높이 ${h}): ${h === 0 ? '키울 필요가 없습니다' : `2짜리 ${Math.floor(h / 2)}번${h % 2 ? ' + 1짜리 1번' : ''}으로 나눕니다`}.`, st, vars());
      });
      const ok = sum % 3 === 0 && one <= two;
      Object.assign(st, { k: -1 });
      rec.push(34, `합 ${J(sum, '은/는')} ${sum % 3 === 0 ? `3의 배수(${sum / 3}일)이고` : '3의 배수가 아니라 불가능하고'}, 꼭 필요한 1짜리 ${one}번 ${one <= two ? '≤' : '>'} 2짜리 ${two}번이라 ${one <= two ? '2짜리 몇 번을 1짜리 두 번으로 바꿔 횟수를 맞출 수 있습니다' : '1짜리가 모자랍니다'}. 답은 ${ok ? 'YES' : 'NO'}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, CW = 64, U = 22, base = 8 + 6 * U, X0 = 10;
      let o = '';
      TREE.forEach((h, k) => {
        const x = X0 + k * CW, on = k <= s.done;
        for (let u = 0; u < h; u += 2) {
          const hh = u === h - 1 ? 1 : 2, y = base - (u + hh) * U;
          const cls = !on ? '' : hh === 1 ? 'fresh' : 'path';
          o += `<g class="ac ${cls}"><rect x="${x + 10}" y="${y}" width="${CW - 20}" height="${hh * U - 3}" rx="4"/>${on ? `<text x="${x + CW / 2}" y="${y + hh * U / 2 + 3}" text-anchor="middle" style="font-size:13px">${hh}</text>` : ''}</g>`;
        }
        o += `<g class="ac ${k === s.k ? 'cur' : ''}"><rect x="${x + 6}" y="${base + 6}" width="${CW - 12}" height="28" rx="6"/><text x="${x + CW / 2}" y="${base + 25}" text-anchor="middle">${h}</text></g>`;
        o += `<text class="cn" x="${x + CW / 2}" y="${base + 50}" text-anchor="middle">${k + 1}번</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * CW} ${base + 58}" role="img" aria-label="나무 높이">${o}</svg>`;
    },
  };
}
