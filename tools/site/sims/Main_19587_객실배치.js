// ───────── 19587 객실 배치 ─────────
{
  const NUM = 11, MOD = 1000000007n;
  const LAB = ['왼', '오', '빈'];

  SIMS['Main_19587_객실배치'] = {
    summary: `한 층에 방이 2개(왼쪽, 오른쪽)인 N층 호텔에 손님을 배치합니다. 같은 층의 두 방을 동시에 쓰면 안 되고, 위아래로 붙은 방(같은 쪽, 이웃한 층)을 동시에 써도 안 됩니다. 가능한 배치의 수를 10⁹+7로 나눈 나머지를 구합니다(N ≤ 10¹⁸).`,
    idea: `층마다 상태는 왼쪽만(0), 오른쪽만(1), 비움(2) 세 가지입니다. M(k)[i][j] = 연속한 k층에서 맨 아래층이 상태 i, 맨 위층이 상태 j인 배치 수로 두면, 두 덩어리를 이어 붙일 때 경계의 두 층이 "왼-왼", "오-오"만 아니면 되므로 M(a+b)를 M(a)와 M(b)로 계산할 수 있습니다. N을 반으로 나눠 재귀로 구하고, 이미 구한 길이는 HashMap에 저장해 O(log N)번만 곱합니다. 답은 M(N)의 모든 칸의 합입니다.`,
    input: `${NUM}`,
    output: '19601',
    inputNote: `11층입니다. 11 → 5 + 6, 5 → 2 + 3, 6 → 3 + 3처럼 나뉘며, 길이 3은 한 번만 계산하고 다시 쓰는 모습을 볼 수 있습니다.`,
    ranges: [[21, 64]],
    legend: [['cur', '방금 계산한 행렬'], ['vis', '곱한 두 행렬'], ['path', '저장해 둔 길이를 다시 씀']],
    gen() {
      const memo = new Map();
      const I = [[1n, 0n, 0n], [0n, 1n, 0n], [0n, 0n, 1n]];
      memo.set(1, I);
      const mul = (a, b) => {
        const c = [[0n, 0n, 0n], [0n, 0n, 0n], [0n, 0n, 0n]];
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
          c[i][j] = (a[i][0] * b[1][j] + a[i][0] * b[2][j] + a[i][1] * b[0][j] + a[i][1] * b[2][j] + a[i][2] * (b[0][j] + b[1][j] + b[2][j])) % MOD;
        return c;
      };
      const S = m => m.map(r => r.map(v => Number(v)));
      const rec = recorder();
      const st = { l: null, r: null, res: S(I), ln: 1, rn: 1, n: 1, hit: false, keys: [1] };
      const vars = () => [['저장된 길이', st.keys.join(', ')]];
      rec.push(26, `한 층짜리 M(1)은 맨 아래층과 맨 위층이 같은 층이라 상태가 같을 때만 1입니다. 저장해 두고 M(${NUM})을 반으로 나눠 구합니다.`, Object.assign(st, { l: null, r: null }), vars());
      const half = (n) => {
        if (memo.has(n)) {
          if (n > 1) { Object.assign(st, { l: null, r: null, res: S(memo.get(n)), n, hit: true, keys: [...memo.keys()] }); rec.push(39, `${J(`M(${n})`, "은/는")} 이미 저장되어 있어 다시 계산하지 않고 꺼내 씁니다.`, st, vars()); }
          return memo.get(n);
        }
        const left = n >> 1, right = (n >> 1) + n % 2;
        const l = half(left), r = half(right);
        const m = mul(l, r);
        memo.set(n, m);
        Object.assign(st, { l: S(l), r: S(r), res: S(m), ln: left, rn: right, n, hit: false, keys: [...memo.keys()] });
        rec.push(45, `M(${n}) = M(${left}) ⊗ M(${right}): 아래 덩어리의 맨 위층과 위 덩어리의 맨 아래층이 같은 쪽 방이 아니도록 이어 붙입니다. 예를 들어 [왼][왼] 칸은 ${m[0][0]}가지입니다.`, st, vars());
        return m;
      };
      const last = half(NUM);
      let sum = 0n;
      last.forEach(r => r.forEach(v => { sum = (sum + v) % MOD; }));
      Object.assign(st, { l: null, r: null, res: S(last), n: NUM, hit: false });
      rec.push(34, `M(${NUM})의 9칸을 모두 더하면 ${sum}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 46, GW = 3 * C, PAD = 34;
      let o = '';
      const mat = (m, x, title, cls) => {
        o += `<text class="cap" x="${x + PAD + GW / 2}" y="16" text-anchor="middle" style="font-size:13px">${title}</text>`;
        for (let k = 0; k < 3; k++) {
          o += `<text class="cn" x="${x + PAD + k * C + C / 2}" y="36" text-anchor="middle">${LAB[k]}</text>`;
          o += `<text class="cn" x="${x + PAD - 6}" y="${44 + k * C + C / 2 + 4}" text-anchor="end">${LAB[k]}</text>`;
        }
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
          const v = m ? m[i][j] : '';
          o += `<g class="ac ${m ? cls : ''}"><rect x="${x + PAD + j * C + 2}" y="${44 + i * C + 2}" width="${C - 4}" height="${C - 4}" rx="6"/><text x="${x + PAD + j * C + C / 2}" y="${44 + i * C + C / 2 + 5}" text-anchor="middle" style="font-size:${String(v).length > 3 ? 12 : 15}px">${v}</text></g>`;
        }
      };
      const W = PAD + GW + 20;
      if (s.l) {
        mat(s.l, 0, `M(${s.ln})`, 'vis');
        o += `<text x="${W - 6}" y="${44 + 1.5 * C + 6}" text-anchor="middle" style="font-size:20px">⊗</text>`;
        mat(s.r, W, `M(${s.rn})`, 'vis');
        o += `<text x="${2 * W - 6}" y="${44 + 1.5 * C + 6}" text-anchor="middle" style="font-size:20px">=</text>`;
        mat(s.res, 2 * W, `M(${s.n})`, 'cur');
      } else mat(s.res, W, `M(${s.n})`, s.hit ? 'path' : 'cur');
      o += `<text class="cn" x="4" y="${44 + 3 * C + 22}">행 = 맨 아래층 상태, 열 = 맨 위층 상태 (왼/오 = 그쪽 방만 사용, 빈 = 비움)</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${3 * W} ${44 + 3 * C + 30}" role="img" aria-label="상태 행렬">${o}</svg>`;
    },
  };
}
