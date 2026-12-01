// ───────── 1818 책정리 ─────────
{
  const BOOKS = [5, 2, 8, 3, 1, 6, 4, 7], N = BOOKS.length;

  SIMS['Main_1818_책정리'] = {
    summary: `1~N번 책이 뒤섞여 꽂혀 있습니다. 책 하나를 꺼내 다른 위치에 꽂는 것을 한 번으로 셀 때, 1~N 순서로 정리하는 최소 횟수를 구합니다.`,
    idea: `옮기지 않는 책들은 이미 증가하는 순서여야 하므로, 가장 긴 증가 부분 수열(LIS)을 남기고 나머지만 옮기면 됩니다. 답은 N - LIS 길이입니다. LIS 길이는 "길이 k인 증가 수열의 마지막 값 중 가장 작은 값"을 array[k-1]에 두고, 책마다 이분 탐색으로 자기보다 큰 첫 자리를 찾아 바꾸거나 뒤에 붙여 O(N log N)에 구합니다.`,
    input: `${N}\n${BOOKS.join(' ')}`,
    output: '4',
    inputNote: `책 8권입니다. 2, 3, 4, 7처럼 길이 4인 증가 수열을 그대로 두고 나머지 4권만 옮기면 됩니다. 중간에 나오는 1이 array의 맨 앞을 바꾸지만 길이는 그대로인 점도 볼 수 있습니다.`,
    ranges: [[21, 51]],
    legend: [['cur', '지금 보는 책'], ['vis', '이미 본 책'], ['fresh', '이번에 바꾸거나 붙인 자리'], ['path', 'array의 사용 중인 부분']],
    gen() {
      const arr = Array(N).fill(null);
      let size = 0;
      const rec = recorder();
      const st = { k: -1, arr: arr.slice(), size: 0, put: -1 };
      const vars = () => [['책', st.k < 0 || st.k >= N ? '-' : BOOKS[st.k]], ['size', size]];
      rec.push(24, `array[k]에는 "길이 k+1인 증가 수열이 끝나는 가장 작은 책 번호"를 둡니다. 처음엔 비어 있습니다(size = 0).`, st, vars());
      BOOKS.forEach((b, k) => {
        let left = 0, right = size, index = size;
        while (left <= right) {
          const mid = (left + right) >> 1, v = arr[mid] ?? 0;
          if (v < b) left = mid + 1;
          else if (v > b) { index = mid; right = mid - 1; }
          else { index = mid; break; }
        }
        const old = arr[index];
        arr[index] = b;
        const grow = index === size;
        if (grow) size++;
        Object.assign(st, { k, arr: arr.slice(), size, put: index });
        rec.push(grow ? 29 : 27, grow
          ? `책 ${b}: array의 모든 값보다 커서 맨 뒤(${index}번 자리)에 붙입니다. 증가 수열 길이가 ${J(size, '으로/로')} 늘어납니다.`
          : `책 ${b}: 이분 탐색으로 ${b}보다 큰 첫 값 ${old}의 자리(${index}번)를 찾아 ${J(b, '으로/로')} 바꿉니다. 길이 ${index + 1}인 수열을 더 작은 값으로 끝낼 수 있게 됩니다.`, st, vars());
      });
      Object.assign(st, { k: N, put: -1 });
      rec.push(32, `가장 긴 증가 부분 수열의 길이는 ${size}이므로, 옮겨야 하는 책은 ${N} - ${size} = ${N - size}권입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 46, X0 = 84;
      let o = '';
      const row = (label, vals, y, cls) => {
        o += `<text class="cap" x="6" y="${y + S / 2 + 2}" style="font-size:13px">${label}</text>`;
        vals.forEach((v, k) => {
          o += `<g class="ac ${cls(k)}"><rect x="${X0 + k * S + 2}" y="${y}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X0 + k * S + S / 2}" y="${y + S / 2 + 3}" text-anchor="middle">${v ?? ''}</text></g>`;
          o += `<text class="cn" x="${X0 + k * S + S / 2}" y="${y + S + 10}" text-anchor="middle">${k}</text>`;
        });
      };
      row('책 순서', BOOKS, 8, k => k === s.k ? 'cur' : k < s.k ? 'vis' : '');
      row('array', s.arr, 8 + S + 30, k => k === s.put ? 'fresh' : k < s.size ? 'path' : '');
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * S + 8} ${8 + 2 * S + 46}" role="img" aria-label="책 순서와 LIS 배열">${o}</svg>`;
    },
  };
}
