// ───────── 25608 장난감 섞기 ─────────
{
  const SEQ = [[3, -1, 2, -5], [2, 2, -1, 1], [-2, 4, -1, 3]], N = SEQ.length, M = SEQ[0].length;

  SIMS['Main_25608_장난감섞기'] = {
    summary: `길이가 같은 수열 N개의 순서만 바꿔 이어 붙여 긴 수열 하나를 만들 때, 그 수열의 최대 연속합(아무것도 안 고르면 0)의 최댓값을 구합니다.`,
    idea: `최대 연속합 구간은 "한 수열 안에서 끝나거나", "어떤 수열의 뒷부분 + 가운데 수열 몇 개 전체 + 어떤 수열의 앞부분"입니다. 그래서 수열마다 전체 합, 가장 큰 앞부분 합(front), 가장 큰 뒷부분 합(back), 내부 최대 연속합을 미리 구하고, N ≤ 10이므로 시작 수열(뒷부분)과 이어 붙일 수열들을 DFS로 모두 시도합니다. 합이 양수인 수열만 통째로 이어 붙일 가치가 있습니다.`,
    input: `${N} ${M}\n${SEQ.map(r => r.join(' ')).join('\n')}`,
    output: '14',
    inputNote: `수열 3개. 3번의 뒷부분(4 −1 3) + 2번 전체 + 1번의 앞부분(3 −1 2)이 최대입니다.`,
    ranges: [[39, 82]],
    legend: [['dep', '뒷부분 (시작 수열)'], ['cur', '통째로 이어 붙인 수열'], ['path', '앞부분 (마지막 수열)'], ['vis', '아직 안 쓴 수열']],
    gen() {
      const stats = SEQ.map(a => {
        let sum = 0, front = 0, fLen = 0, back = 0, bLen = 0, inA = 0, inMax = 0, bs = 0;
        a.forEach((v, j) => { sum += v; inA = Math.max(0, inA + v); inMax = Math.max(inMax, inA); bs += a[M - j - 1]; if (sum > front) { front = sum; fLen = j + 1; } if (bs > back) { back = bs; bLen = j + 1; } });
        return { sum, front, fLen, back, bLen, inMax };
      });
      const st = { stats, chain: [], max: 0, cand: null };
      const rec = recorder();
      const vars = calc => [['지금 이은 순서', st.chain.map(c => `${c.i + 1}${c.part === 'back' ? '(뒤)' : c.part === 'all' ? '(전체)' : '(앞)'}`).join(' + ') || '-'], ['계산', calc || '-'], ['max', st.max]];
      rec.push(39, `수열마다 전체 합 / 가장 큰 앞부분 합 / 가장 큰 뒷부분 합 / 내부 최대 연속합을 구합니다: ${stats.map((s, i) => `${i + 1}번 ${s.sum}/${s.front}/${s.back}/${s.inMax}`).join(', ')}.`, st, vars());
      const used = Array(N).fill(false);
      const dfs = (depth, value) => {
        if (depth === N) return;
        if (depth === 0) {
          for (let i = 0; i < N; i++) {
            if (stats[i].back <= 0 || used[i]) continue;
            used[i] = true; st.max = Math.max(st.max, stats[i].inMax);
            st.chain = [{ i, part: 'back' }];
            rec.push(69, `${i + 1}번 수열의 뒷부분(합 ${stats[i].back})으로 시작합니다. 이 수열 안의 최대 연속합 ${stats[i].inMax}도 후보입니다.`, st, vars(`max = ${st.max}`));
            dfs(1, stats[i].back); used[i] = false;
          }
        } else {
          for (let i = 0; i < N; i++) {
            if (stats[i].front <= 0 || used[i]) continue;
            const before = st.max; st.max = Math.max(st.max, value + stats[i].front);
            const base = st.chain.slice(0, depth);
            st.chain = [...base, { i, part: 'front' }];
            rec.push(75, `지금까지 ${value}에 ${i + 1}번의 앞부분(${stats[i].front})을 붙여 끝내면 ${value + stats[i].front}${value + stats[i].front > before ? ', 최댓값 갱신' : ''}.`, st, vars(`${value} + ${stats[i].front} = ${value + stats[i].front}`));
            if (stats[i].sum <= 0) continue;
            used[i] = true; st.chain = [...base, { i, part: 'all' }];
            rec.push(78, `${i + 1}번은 전체 합이 ${stats[i].sum} > 0이라 통째로 이어 붙이고 다음 수열을 더 봅니다 (${value} + ${stats[i].sum} = ${value + stats[i].sum}).`, st, vars());
            dfs(depth + 1, value + stats[i].sum); used[i] = false; st.chain = base;
          }
        }
      };
      dfs(0, 0);
      st.chain = [{ i: 2, part: 'back' }, { i: 1, part: 'all' }, { i: 0, part: 'front' }];
      rec.push(59, `모든 경우를 확인했습니다. 최대 연속합은 ${st.max}입니다 (3번 뒷부분 + 2번 전체 + 1번 앞부분). 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 46, X0 = 66, RH = 64;
      let o = '';
      SEQ.forEach((a, i) => {
        const y = 10 + i * RH, ch = s.chain.find(c => c.i === i), st = s.stats[i];
        o += `<text class="cap" x="6" y="${y + 26}">${i + 1}번</text>`;
        a.forEach((v, j) => {
          let cls = 'vis';
          if (ch) cls = ch.part === 'all' ? 'cur' : ch.part === 'back' ? (j >= M - st.bLen ? 'dep' : 'gone') : (j < st.fLen ? 'path' : 'gone');
          o += `<g class="ac ${cls}"><rect x="${X0 + j * C + 2}" y="${y}" width="${C - 4}" height="40" rx="7"/><text x="${X0 + j * C + C / 2}" y="${y + 26}" text-anchor="middle" style="font-size:14px">${v}</text></g>`;
        });
        o += `<text class="cn" x="${X0 + M * C + 10}" y="${y + 16}">합 ${st.sum} · 앞 ${st.front}</text><text class="cn" x="${X0 + M * C + 10}" y="${y + 32}">뒤 ${st.back} · 안 ${st.inMax}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + M * C + 120} ${10 + N * RH}" role="img" aria-label="수열들">${o}</svg>`;
    },
  };
}
