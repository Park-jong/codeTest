// ───────── 2차원 동전 뒤집기 ─────────
{
  const BEG = [[0, 1, 0, 1], [1, 0, 0, 1], [0, 0, 1, 1]], TGT = [[1, 1, 1, 1], [1, 1, 0, 0], [1, 0, 0, 1]];
  const R = BEG.length, C = BEG[0].length, bits = b => [...Array(C).keys()].map(j => (b >> j) & 1).join('');
  const KIND = { base: '기준', same: '같음', flip: '반대 → 뒤집기', bad: '불가능' };

  SIMS['Solution_2차원동전뒤집기'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/131703',
    summary: `동전을 뒤집을 때는 한 행 전체나 한 열 전체를 한꺼번에 뒤집어야 합니다. 처음 상태를 목표 상태로 만드는 최소 뒤집기 횟수를 구하고, 불가능하면 -1을 반환합니다.`,
    idea: `처음과 목표가 다른 칸을 1로 표시하면, 어떤 행·열을 뒤집을지는 순서와 상관없이 (행을 뒤집었는지 XOR 열을 뒤집었는지)로 정해집니다. 그래서 모든 행의 "다른 칸 모양"은 첫 행과 같거나 정확히 반대여야 하고, 반대인 행만 뒤집으면 됩니다. 행과 열을 전부 반대로 고르는 경우도 같은 결과라서 둘 중 작은 쪽이 답입니다.`,
    call: `new Solution_2차원동전뒤집기().solution(new int[][]{${BEG.map(r => `{${r.join(', ')}}`).join(', ')}}, new int[][]{${TGT.map(r => `{${r.join(', ')}}`).join(', ')}})`,
    input: `beginning = [${BEG.map(r => `[${r.join(', ')}]`).join(', ')}]\ntarget = [${TGT.map(r => `[${r.join(', ')}]`).join(', ')}]`,
    output: '3',
    inputNote: `3×4 판입니다. 2행과 1·3열을 뒤집으면 목표가 됩니다.`,
    ranges: [[2, 30]],
    legend: [['cur', '처음과 목표가 다른 칸'], ['path', '첫 행과 반대라 뒤집을 행'], ['fresh', '지금 보는 행']],
    gen() {
      const st = { row: -1, kind: Array(R).fill(null) };
      const rec = recorder();
      let pattern = 0, cCount = 0, rCount = 0;
      for (let j = 0; j < C; j++) if (BEG[0][j] !== TGT[0][j]) { pattern |= 1 << j; cCount++; }
      const vars = () => [['pattern', bits(pattern)], ['cCount', cCount], ['rCount', rCount]];
      st.row = 0; st.kind[0] = 'base';
      rec.push(12, `첫 행에서 다른 칸은 ${[...Array(C).keys()].filter(j => pattern >> j & 1).map(j => j + 1).join(', ')}열입니다. 첫 행은 그대로 두고 이 열들을 뒤집는다고 정하면 열 ${cCount}번이 필요합니다.`, st, vars());
      for (let i = 1; i < R; i++) {
        let bit = 0; for (let j = 0; j < C; j++) if (BEG[i][j] !== TGT[i][j]) bit |= 1 << j;
        st.row = i;
        const xor = (1 << C) - 1;
        if (bit !== pattern && (bit ^ pattern) !== xor) { st.kind[i] = 'bad'; rec.push(23, `${i + 1}행은 첫 행과 같지도, 반대도 아니라 만들 수 없습니다.`, st, vars()); return rec.frames; }
        if ((bit ^ pattern) === xor) { rCount++; st.kind[i] = 'flip'; rec.push(26, `${i + 1}행의 다른 칸 모양 ${bits(bit)}은 첫 행 ${bits(pattern)}과 정반대라 이 행을 뒤집습니다.`, st, vars()); }
        else { st.kind[i] = 'same'; rec.push(22, `${i + 1}행의 다른 칸 모양 ${bits(bit)}은 첫 행과 같아서 열 뒤집기만으로 맞춰집니다.`, st, vars()); }
      }
      st.row = -1;
      const a = rCount + cCount, b = R - rCount + C - cCount;
      rec.push(29, `행 ${rCount} + 열 ${cCount} = ${a}번, 또는 모두 반대로 골라 행 ${R - rCount} + 열 ${C - cCount} = ${b}번. 작은 값 ${Math.min(a, b)}이 반환값이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 34;
      let o = '';
      const grid = (X0, title, val, cls) => {
        o += `<text class="cap" x="${X0}" y="16">${title}</text>`;
        for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) o += `<g class="ac ${cls(i, j)}"><rect x="${X0 + j * S + 1.5}" y="${26 + i * S + 1.5}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${X0 + j * S + S / 2}" y="${26 + i * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${val(i, j)}</text></g>`;
      };
      const diff = (i, j) => BEG[i][j] !== TGT[i][j];
      grid(6, '처음', (i, j) => BEG[i][j], () => '');
      grid(6 + C * S + 24, '목표', (i, j) => TGT[i][j], () => '');
      const DX = 6 + 2 * (C * S + 24);
      grid(DX, '다른 칸', (i, j) => diff(i, j) ? '1' : '', (i, j) => i === s.row ? (diff(i, j) ? 'cur' : 'fresh') : s.kind[i] === 'flip' ? (diff(i, j) ? 'path' : 'pathsoft') : diff(i, j) ? 'cur' : '');
      for (let i = 0; i < R; i++) if (s.kind[i]) o += `<text class="cn" x="${DX + C * S + 8}" y="${26 + i * S + S / 2 + 5}">${KIND[s.kind[i]]}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${DX + C * S + 110} ${30 + R * S}" role="img" aria-label="동전 판">${o}</svg>`;
    },
  };
}
