// ───────── 1701 Cubeditor ─────────
{
  const S = 'bababcab', N = S.length;
  const failOf = t => { const a = Array(t.length).fill(0); let j = 0; for (let i = 1; i < t.length; i++) { while (t[i] !== t[j] && j > 0) j = a[j - 1]; if (t[i] === t[j]) a[i] = ++j; } return a; };

  SIMS['Main_1701_KMP_Cubeditor'] = {
    summary: `문자열에서 두 번 이상 나오는(겹쳐도 됨) 부분 문자열 중 가장 긴 것의 길이를 구합니다.`,
    idea: `두 번 나오는 부분 문자열은 어떤 시작 위치 i에서 시작하는 접미사의 "앞부분"이면서, 그 접미사 안에서 다시 한 번 나타납니다. 그래서 시작 위치마다 접미사 S[i..]의 KMP 실패 함수를 구하면, 실패 함수의 최댓값이 "이 위치에서 시작해 뒤에서 다시 나오는 가장 긴 문자열"의 길이입니다. 모든 시작 위치에서 최댓값을 고릅니다.`,
    input: S,
    output: '3',
    inputNote: `문자열 "bababcab". "bab"가 0번과 2번 위치에서 겹쳐서 두 번 나옵니다.`,
    ranges: [[15, 38]],
    legend: [['dep', '지금 보는 접미사'], ['path', '두 번 나오는 가장 긴 부분'], ['vis', '실패 함수 값'], ['gone', '접미사 밖']],
    gen() {
      const st = { start: -1, fail: [], best: 0, bestAt: -1, localMax: 0, localAt: -1 };
      const rec = recorder();
      const vars = () => [['접미사', st.start >= 0 ? S.slice(st.start) : '-'], ['이번 최댓값', st.localMax], ['전체 최댓값', st.best]];
      rec.push(18, '시작 위치 i마다 접미사 S[i..]의 실패 함수를 구합니다.', st, vars());
      for (let i = 0; i < N; i++) {
        const t = S.slice(i), a = failOf(t), mx = Math.max(0, ...a), at = a.indexOf(mx);
        st.start = i; st.fail = a; st.localMax = mx; st.localAt = mx ? at : -1;
        const better = mx > st.best; if (better) { st.best = mx; st.bestAt = i; }
        rec.push(19, `i = ${i}: "${t}"의 실패 함수 최댓값은 ${mx}${mx ? ` — 맨 앞 "${t.slice(0, mx)}"가 ${at - mx + 1}칸 뒤에서 다시 나옵니다` : ''}.${better ? ' 지금까지 최대.' : ''}`, st, vars());
      }
      st.start = st.bestAt; st.fail = failOf(S.slice(st.bestAt)); st.localMax = st.best; st.localAt = st.fail.indexOf(st.best);
      rec.push(21, `두 번 이상 나오는 가장 긴 부분 문자열의 길이는 ${st.best}입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, C = 54, X0 = 70;
      let o = `<text class="cap" x="6" y="46">S</text><text class="cap" x="6" y="122">fail</text>`;
      for (let k = 0; k < N; k++) {
        const x = X0 + k * C, rel = k - s.start, inS = rel >= 0;
        const first = inS && s.localMax && rel < s.localMax, second = inS && s.localAt >= 0 && rel > s.localAt - s.localMax && rel <= s.localAt;
        const cls = !inS ? 'gone' : first || second ? 'path' : 'dep';
        o += `<g class="ac ${cls}"><rect x="${x + 3}" y="22" width="${C - 6}" height="40" rx="7"/><text x="${x + C / 2}" y="48" text-anchor="middle">${S[k]}</text></g><text class="cn" x="${x + C / 2}" y="76" text-anchor="middle">${k}</text>`;
        const v = inS ? s.fail[rel] : null;
        o += `<g class="ac ${v == null ? 'blank' : v === s.localMax && v > 0 && rel === s.localAt ? 'cur' : 'vis'}"><rect x="${x + 3}" y="98" width="${C - 6}" height="38" rx="7"/><text x="${x + C / 2}" y="123" text-anchor="middle">${v ?? ''}</text></g>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * C + 6} 144" role="img" aria-label="문자열과 실패 함수">${o}</svg>`;
    },
  };
}
