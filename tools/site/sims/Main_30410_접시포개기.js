// ───────── 30410 접시 포개기 ─────────
{
  const A = [2, 1, 1, 2, 2, 1, 2, 2, 2, 1, 1], N = A.length;

  SIMS['Main_30410_접시포개기'] = {
    summary: `두께가 1 또는 2인 접시 N개가 한 줄로 놓여 있습니다. 두께가 같은 이웃한 두 접시를 포개면 두께가 2배인 접시 하나가 됩니다. 마지막에 남는 가장 두꺼운 접시의 두께의 최댓값을 구합니다.`,
    idea: `포개면 항상 2의 거듭제곱 두께만 나오고, 한 덩어리로 포갤 수 있는 접시들의 두께 합을 넘지 않는 가장 큰 2의 거듭제곱이 그 덩어리에서 만들 수 있는 최대 두께입니다. 같은 두께끼리 붙은 구간의 합을 구하고, 합이 짝수인 구간끼리는 이어서 한 덩어리로 칩니다. 합이 홀수인 구간은 1짜리 하나가 남아 짝을 이루지 못하므로, 짝수 덩어리는 양옆 홀수 구간에서 1씩 뺀 만큼만 함께 쓸 수 있습니다. 이 후보들 중 최댓값 이하의 가장 큰 2의 거듭제곱이 답입니다.`,
    input: `${N}\n${A.join(' ')}`,
    output: '8',
    inputNote: `접시 11개입니다. 같은 두께끼리 묶은 구간 합을 만든 뒤, 짝수 합 구간을 이어 붙이고 양옆의 홀수 구간을 얼마나 끌어올 수 있는지 봅니다.`,
    ranges: [[13, 55]],
    legend: [['path', '짝수 합 덩어리'], ['vis', '홀수 합 덩어리'], ['cur', '지금 보는 덩어리']],
    gen() {
      const nums = [0];
      let idx = 0, sum = 0, chk = -1;
      const runs = [];
      for (let i = 0; i < N; i++) {
        const v = A[i];
        if (v !== chk) { if (nums[idx] % 2 === 0 && sum % 2 === 0) nums[idx] += sum; else nums[++idx] = sum; if (sum) runs.push(sum); sum = v; chk = v; }
        else sum += v;
      }
      runs.push(sum);
      if (nums[idx] % 2 === 0 && sum % 2 === 0) nums[idx] += sum; else nums[++idx] = sum;
      const rec = recorder();
      const st = { segs: nums.slice(0, idx + 1), cur: -1, cand: [] };
      const vars = () => [['maxSum', st.max ?? 0]];
      rec.push(17, `같은 두께끼리 붙은 구간의 합: ${runs.join(', ')}. 짝수 합이 이어지면 하나로 합쳐 덩어리를 만들면 ${nums.slice(0, idx + 1).join(', ')}입니다.`, st, vars());
      let max = 0;
      for (let i = 0; i <= idx; i++) {
        let v, msg;
        if (nums[i] % 2 === 1) { v = nums[i]; msg = `덩어리 ${nums[i]}은 홀수라 그대로 후보입니다.`; }
        else { v = nums[i]; const parts = [`${nums[i]}`]; if (i > 0) { v += nums[i - 1] - 1; parts.push(`왼쪽 ${nums[i - 1]} - 1`); } if (i < idx) { v += nums[i + 1] - 1; parts.push(`오른쪽 ${nums[i + 1]} - 1`); } msg = `짝수 덩어리 ${nums[i]}: ${parts.join(' + ')} = ${v}.`; }
        max = Math.max(max, v);
        Object.assign(st, { cur: i, max });
        rec.push(nums[i] % 2 ? 39 : 48, msg.replace(/덩어리 (\d+)은/, (m, d) => `덩어리 ${J(d, '은/는')}`), st, vars());
      }
      let r = 1; while (r <= max) r *= 2; r /= 2;
      Object.assign(st, { cur: -1 });
      rec.push(55, `후보 중 최댓값 ${max} 이하의 가장 큰 2의 거듭제곱은 ${r}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 40, X0 = 8;
      let o = `<text class="cap" x="${X0}" y="16" style="font-size:12px">접시</text>`;
      A.forEach((v, i) => { o += `<g class="ac ${v === 2 ? 'pathsoft' : ''}"><rect x="${X0 + i * S + 2}" y="24" width="${S - 4}" height="${16 * v}" rx="4"/></g><text class="cn" x="${X0 + i * S + S / 2}" y="${24 + 16 * v + 14}" text-anchor="middle">${v}</text>`; });
      o += `<text class="cap" x="${X0}" y="104" style="font-size:12px">덩어리 합</text>`;
      s.segs.forEach((v, i) => { const cls = i === s.cur ? 'cur' : v % 2 ? 'vis' : 'path'; o += `<g class="ac ${cls}"><rect x="${X0 + i * 64 + 2}" y="112" width="58" height="36" rx="6"/><text x="${X0 + i * 64 + 31}" y="${135}" text-anchor="middle">${v}</text></g>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(X0 * 2 + N * S, X0 + s.segs.length * 64 + 10)} 158" role="img" aria-label="접시와 덩어리">${o}</svg>`;
    },
  };
}
