// ───────── 제곱 개수 배열 ─────────
{
  const ARR = [3, 2, 4, 1], L = 2, R = 3;
  const BRR = ARR.flatMap(v => Array(v).fill(v));

  SIMS['Solution_제곱개수배열'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/468380',
    summary: `arr의 각 수 v를 v개씩 이어 붙여 brr를 만듭니다. brr의 l~r번째 원소 합 K와, 같은 길이의 부분 배열 중 합이 K인 것의 개수 C를 구합니다.`,
    idea: `brr를 실제로 만들지 않고 누적 개수(sum)에 이분 탐색해 위치가 어느 덩어리에 있는지 찾습니다. 창을 한 칸 밀 때 합은 (오른쪽 끝 값 - 왼쪽 끝 값)만큼 바뀌므로, 양 끝이 덩어리 경계를 넘기 전까지는 합이 등차수열입니다. 그래서 경계까지 한 번에 건너뛰며 그 사이에 K가 나오는지만 계산합니다.`,
    call: `new Solution_제곱개수배열().solution(new int[]{${ARR.join(', ')}}, ${L}L, ${R}L)`,
    input: `arr = [${ARR.join(', ')}]\nl = ${L}\nr = ${R}`,
    output: '[6, 3]',
    inputNote: `brr = [${BRR.join(', ')}]. 길이 2인 창의 합은 왼쪽부터 6, 6, 5, 4, 6, 8, 8, 8, 5라 합이 6인 창은 3개입니다.`,
    ranges: [[2, 77]],
    legend: [['cur', '이번에 보는 창'], ['dep', '건너뛰는 동안 창이 지나는 칸'], ['path', '합이 K인 창']],
    gen() {
      const sum = [0]; ARR.forEach(v => sum.push(sum[sum.length - 1] + v));
      const bs = p => { let lo = 0, hi = sum.length - 1, res = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (sum[m] < p) lo = m + 1; else { res = m; hi = m - 1; } } return res; };
      const val = i => sum[i] - sum[i - 1];
      const gas = (l, r, li, ri) => { if (li === ri) return val(li) * (r - l + 1); let res = 0; for (let i = li + 1; i < ri; i++) res += val(i) * val(i); return res + val(li) * (sum[li] - l + 1) + val(ri) * (r - sum[ri - 1]); };
      const st = { win: [L, R], span: 0, hits: [] };
      const rec = recorder();
      let K = '-', C = 0;
      const vars = () => [['sum', `[${sum.join(', ')}]`], ['K', K], ['count', C]];
      const li = bs(L), ri = bs(R); K = gas(L, R, li, ri);
      rec.push(6, `누적 개수 sum에서 ${J(`l = ${L}`, '은/는')} ${li}번째 덩어리, ${J(`r = ${R}`, '은/는')} ${ri}번째 덩어리에 있습니다. 덩어리별로 (값 × 겹친 칸 수)를 더하면 K = ${K}입니다.`, st, vars());
      const range = R - L;
      let idx = 1;
      while (idx + range <= sum[sum.length - 1]) {
        const l = idx, r = idx + range, a = bs(l), b = bs(r);
        const c = Math.min(sum[a] - l + 1, sum[b] - r + 1), s = gas(l, r, a, b), s2 = gas(l + c - 1, r + c - 1, a, b);
        const sub = Math.abs(val(a) - val(b)), mx = Math.max(s, s2), mn = Math.min(s, s2);
        let add = 0, hit = [];
        if (sub === 0 && K === s) { add = c; for (let k = 0; k < c; k++) hit.push(l + k); }
        else if (sub !== 0 && mx >= K && K >= mn && (mx - K) % sub === 0 && (K - mn) % sub === 0) { add = 1; for (let k = 0; k < c; k++) if (s + k * (val(b) - val(a)) === K) hit.push(l + k); }
        C += add; st.hits.push(...hit); st.win = [l, r]; st.span = c;
        const how = c === 1 ? `바로 다음 칸에서 끝이 덩어리 경계를 넘으므로 이 창 하나만 봅니다. 합은 ${s}` : `양 끝이 경계를 넘기 전까지 ${c}칸을 한 번에 봅니다. ${val(b) === val(a) ? `양 끝 값이 같아서 합은 계속 ${s}` : `합은 ${s}에서 ${val(b) - val(a) > 0 ? '+' : ''}${val(b) - val(a)}씩 바뀌어 ${s2}까지`}`;
        rec.push(add ? (sub === 0 ? 68 : 71) : 73, `시작 ${l}번째: ${how}. ${add ? `${J(`K = ${K}`, '이/가')} 나오므로 count += ${add}.` : `${J(`K = ${K}`, '은/는')} 나오지 않습니다.`}`, st, vars());
        idx += c;
      }
      st.span = 0; st.win = null;
      rec.push(8, `창을 끝까지 밀었습니다. 반환값 [${K}, ${C}]이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, [l, r] = s.win || [0, -1];
      return arraySvg(BRR, {
        base: 1,
        caption: s.win ? `창 ${l}~${r}번째${s.span > 1 ? `, 오른쪽으로 ${s.span - 1}칸 더 밀어 봄` : ''}` : `합이 K인 창의 시작: ${s.hits.join(', ')}번째`,
        
        cls: i => { const p = i + 1; if (s.win && p >= l && p <= r) return 'cur'; if (s.win && p > r && p <= r + s.span - 1) return 'dep'; if (!s.win && s.hits.some(h => p >= h && p <= h + R - L)) return 'path'; return ''; },
        marks: s.win ? null : Object.fromEntries(s.hits.map(h => [h - 1, ['시작']])),
      });
    },
  };
}
