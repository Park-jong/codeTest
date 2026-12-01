// ───────── 2305 자리 배치 ─────────
{
  const N = 6, K = 3;

  SIMS['Main_2305_자리배치'] = {
    summary: `한 줄로 놓인 N개의 자리 중 K번 자리만 자유석이고 나머지는 지정석 표가 팔렸습니다. i번 표를 가진 사람은 i번 자리, 바로 왼쪽·오른쪽 자리, 또는 자유석에만 앉을 수 있습니다. 가능한 자리 배치의 수를 구합니다.`,
    idea: `자유석을 기준으로 줄이 왼쪽 구간과 오른쪽 구간으로 나뉩니다. 길이 m인 구간에서 모두가 자기 자리나 이웃과 자리를 바꿔 앉는 경우의 수는 피보나치 fib[m]입니다. 자유석이 비면 fib[왼쪽] × fib[오른쪽]이고, i번 사람이 자유석에 앉으면 그 사람이 있던 구간에 빈자리가 하나 생깁니다. 이 경우는 i 왼쪽과 오른쪽 조각의 경우를 피보나치 누적합 dp로 세어 a + b - c(두 번 센 경우 빼기)로 구하고, 반대쪽 구간의 fib를 곱해 모두 더합니다.`,
    input: `${N}\n${K}`,
    output: '40',
    inputNote: `자리 6개 중 3번이 자유석입니다. 왼쪽 구간은 1~2번(길이 2), 오른쪽 구간은 4~6번(길이 3)입니다.`,
    ranges: [[12, 44]],
    legend: [['fresh', '자유석'], ['cur', '자유석에 앉는 사람의 자리'], ['vis', '그 사람과 같은 구간'], ['path', '반대쪽 구간']],
    gen() {
      const k = K - 1, fib = Array(N).fill(0), dp = Array(N).fill(0);
      fib[0] = fib[1] = 1; for (let i = 2; i < N; i++) fib[i] = fib[i - 1] + fib[i - 2];
      dp[0] = 1; for (let i = 1; i < N; i++) dp[i] = dp[i - 1] + fib[i];
      const rec = recorder();
      let result = 0;
      const st = { fib: fib.slice(), dp: dp.slice(), who: -1, same: [], other: [], hf: [], hd: [] };
      const vars = () => [['result', result]];
      const snap = (line, msg, o = {}) => { Object.assign(st, { who: -1, same: [], other: [], hf: [], hd: [] }, o); rec.push(line, msg, st, vars()); };
      snap(21, `fib[m]은 길이 m인 구간에서 모두가 제자리 또는 이웃과 바꿔 앉는 경우의 수이고, dp[m]은 fib[0] ~ fib[m]의 누적합입니다.`, { hf: [...fib.keys()], hd: [...dp.keys()] });
      result = fib[k] * fib[N - k - 1];
      const L = [...Array(k).keys()], R = Array.from({ length: N - k - 1 }, (_, i) => k + 1 + i);
      snap(26, `자유석이 비어 있는 경우: 왼쪽 길이 ${k}, 오른쪽 길이 ${N - k - 1}이 따로 앉으므로 fib[${k}] × fib[${N - k - 1}] = ${fib[k]} × ${fib[N - k - 1]} = ${result}입니다.`, { same: L, other: R, hf: [k, N - k - 1] });
      for (let i = 0; i < N; i++) {
        if (i === k) continue;
        let r;
        if (i < k) {
          const p = i, q = k - i - 1, a = dp[p] * fib[q], b = fib[p] * dp[q], c = fib[p] * fib[q];
          r = (a + b - c) * fib[N - k - 1]; result += r;
          snap(36, `${i + 1}번 사람이 자유석에 앉는 경우: 왼쪽 구간이 ${i + 1}번 앞 ${p}칸과 뒤 ${q}칸으로 나뉩니다. a = dp[${p}]·fib[${q}] = ${a}, b = fib[${p}]·dp[${q}] = ${b}, c = fib[${p}]·fib[${q}] = ${c}이고, 오른쪽 fib[${N - k - 1}] = ${J(fib[N - k - 1], "을/를")} 곱해 (${a} + ${b} - ${c}) × ${fib[N - k - 1]} = ${r}입니다.`, { who: i, same: L.filter(x => x !== i), other: R, hf: [p, q, N - k - 1], hd: [p, q] });
        } else {
          const p = i - k - 1, q = N - i - 1, a = dp[p] * fib[q], b = fib[p] * dp[q], c = fib[p] * fib[q];
          r = (a + b - c) * fib[k]; result += r;
          snap(41, `${i + 1}번 사람이 자유석에 앉는 경우: 오른쪽 구간이 ${i + 1}번 앞 ${p}칸과 뒤 ${q}칸으로 나뉩니다. a = dp[${p}]·fib[${q}] = ${a}, b = fib[${p}]·dp[${q}] = ${b}, c = fib[${p}]·fib[${q}] = ${c}이고, 왼쪽 fib[${k}] = ${J(fib[k], "을/를")} 곱해 (${a} + ${b} - ${c}) × ${fib[k]} = ${r}입니다.`, { who: i, same: R.filter(x => x !== i), other: L, hf: [p, q, k], hd: [p, q] });
        }
      }
      snap(44, `모든 경우를 더하면 ${result}가지이고, 실제 실행 결과와 같습니다.`);
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52, OX = 60;
      let o = '';
      const row = (y, name, vals, clsOf, base) => {
        o += `<text class="cap" x="6" y="${y + S / 2}">${name}</text>`;
        vals.forEach((v, i) => { o += `<g class="ac ${clsOf(i)}"><rect x="${OX + i * S + 2}" y="${y}" width="${S - 4}" height="${S - 8}" rx="7"/><text x="${OX + i * S + S / 2}" y="${y + S / 2}" text-anchor="middle">${v}</text></g><text class="cn" x="${OX + i * S + S / 2}" y="${y + S + 6}" text-anchor="middle">${i + base}</text>`; });
      };
      row(10, '자리', Array.from({ length: N }, (_, i) => i === K - 1 ? '자유' : i + 1), i => i === K - 1 ? 'fresh' : i === s.who ? 'cur' : s.same.includes(i) ? 'vis' : s.other.includes(i) ? 'path' : '', 1);
      row(90, 'fib', s.fib, i => s.hf.includes(i) ? 'vis' : '', 0);
      row(170, 'dp', s.dp, i => s.hd.includes(i) ? 'vis' : '', 0);
      return `<svg class="anim-svg" viewBox="0 0 ${OX + N * S + 10} 240" role="img" aria-label="자리와 fib, dp 배열">${o}</svg>`;
    },
  };
}
