// ───────── 1099 알 수 없는 문장 ─────────
{
  const SENT = 'tacbat', WORDS = ['ta', 'cat', 'ab', 'tab', 'cb'];
  const sorted = s => s.split('').sort().join('');
  const cost = (w, seg) => w.split('').filter((c, k) => c !== seg[k]).length;

  SIMS['Main_1099_알수없는문장'] = {
    summary: `단어들을 공백 없이 이어 붙인 문장이 있습니다. 각 단어는 글자 순서를 섞어서 쓸 수 있고, 원래 자리와 다른 글자 수만큼 비용이 듭니다. 문장을 단어들로 나눠 해석할 때 드는 비용의 최솟값을 구합니다(해석할 수 없으면 -1).`,
    idea: `dp[i] = 문장의 앞 i글자를 해석하는 최소 비용입니다. 단어 w(길이 m)로 끝을 맞춰 보려면 문장의 [i−m, i) 구간이 w와 같은 글자들로 이뤄져 있어야 합니다. 이 검사는 두 문자열을 정렬해 비교하고(isPossible), 통과하면 자리가 다른 글자 수(count)를 비용으로 더해 dp[i]를 갱신합니다.`,
    input: `${SENT}\n${WORDS.length}\n${WORDS.join('\n')}`,
    output: '2',
    inputNote: `문장 "tacbat", 단어 5개. "tac|bat"(cat·tab로 비용 4)보다 "ta|cb|at"(비용 2)가 쌉니다.`,
    ranges: [[37, 48]],
    legend: [['cur', '지금 채우는 dp[i]'], ['dep', '이어 붙이는 dp[i−m]'], ['win', '맞춰 보는 구간'], ['bad', '자리가 다른 글자 (비용)'], ['path', '최소 비용 해석']],
    gen() {
      const L = SENT.length, INF = null;
      const st = { dp: Array(L + 1).fill(INF), i: -1, from: -1, word: '', ok: null, upd: false, from_: Array(L + 1).fill(null), path: [] };
      const rec = recorder();
      const dps = () => st.dp.map(v => v ?? '∞').join(' ');
      const vars = calc => [['단어', WORDS.join(', ')], ['dp', dps()], ['계산', calc || '-']];
      st.dp[0] = 0;
      rec.push(39, 'dp[0] = 0: 아무 글자도 해석하지 않은 상태의 비용입니다. 나머지는 아직 해석할 수 없음(∞).', st, vars());
      for (let i = 1; i <= L; i++) {
        for (const w of WORDS) {
          const m = w.length;
          if (i - m < 0 || st.dp[i - m] === INF) continue;
          const seg = SENT.slice(i - m, i);
          Object.assign(st, { i, from: i - m, word: w, upd: false });
          if (sorted(w) !== sorted(seg)) {
            st.ok = false;
            rec.push(44, `앞 ${i}글자의 끝 "${seg}"는 단어 "${w}"와 글자 구성이 달라 (정렬하면 ${sorted(seg)} ≠ ${sorted(w)}) 쓸 수 없습니다.`, st, vars());
            continue;
          }
          const c = cost(w, seg), cand = st.dp[i - m] + c, old = st.dp[i];
          st.ok = true; st.upd = old === INF || cand < old;
          if (st.upd) { st.dp[i] = cand; st.from_[i] = [i - m, w]; }
          rec.push(45, `"${seg}"는 "${w}"를 섞은 것이고 자리가 다른 글자가 ${c}개입니다. dp[${i - m}] ${st.dp[i - m]} + ${c} = ${cand}${st.upd ? (old === INF ? ' → dp[' + i + '] 첫 값' : ` < ${old}, 갱신`) : ` ≥ ${old}, 그대로`}.`, st, vars(`dp[${i}] = min(${old ?? '∞'}, ${st.dp[i - m]} + ${c})`));
        }
      }
      Object.assign(st, { i: -1, from: -1, word: '', ok: null });
      const path = []; let k = L;
      while (k > 0 && st.from_[k]) { path.unshift([st.from_[k][0], k, st.from_[k][1]]); k = st.from_[k][0]; }
      st.path = path;
      rec.push(48, `dp[${L}] = ${st.dp[L]}가 답입니다. 고른 단어를 거꾸로 따라가면 ${path.map(([a, b, w]) => `"${SENT.slice(a, b)}"(${w})`).join(' + ')}로 해석한 것입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, L = SENT.length, S = 62, X0 = 40, YC = 30, YD = 140;
      let o = `<text class="cap" x="4" y="${YC + 28}">문장</text><text class="cap" x="4" y="${YD + 26}">dp</text>`;
      const inPath = k => s.path.find(([a, b]) => k >= a && k < b);
      for (let k = 0; k < L; k++) {
        const x = X0 + k * S, inSeg = s.i > 0 && k >= s.from && k < s.i;
        const p = inPath(k);
        const cls = p ? 'path' : inSeg ? 'win' : '';
        o += `<g class="ac ${cls}"><rect x="${x + 4}" y="${YC}" width="${S - 8}" height="42" rx="7"/><text x="${x + S / 2}" y="${YC + 27}" text-anchor="middle">${SENT[k]}</text></g>`;
      }
      for (const [a, b, w] of s.path) o += `<text class="cn" x="${X0 + (a + b) / 2 * S}" y="${YC - 8}" text-anchor="middle">${w}</text><path class="rngp" d="M${X0 + a * S + 6},${YC - 4} H${X0 + b * S - 6}"/>`;
      if (s.i > 0 && s.word) {
        const seg = SENT.slice(s.from, s.i);
        s.word.split('').forEach((c, k) => {
          const x = X0 + (s.from + k) * S, bad = s.ok && c !== seg[k];
          o += `<g class="ac ${s.ok ? (bad ? 'trybad2' : 'vis') : 'gone'}"><rect x="${x + 10}" y="${YC + 50}" width="${S - 20}" height="30" rx="6"/><text x="${x + S / 2}" y="${YC + 70}" text-anchor="middle" style="font-size:13px">${c}</text></g>`;
        });
        o += `<text class="cn" x="${X0 + s.from * S}" y="${YC + 96}">단어 "${s.word}"${s.ok ? '' : ' (글자 구성이 달라 불가)'}</text>`;
      }
      for (let k = 0; k <= L; k++) {
        const x = X0 + k * S, v = s.dp[k];
        const cls = k === s.i ? (s.upd ? 'path' : 'cur') : (s.i > 0 && k === s.from) ? 'dep' : v != null ? 'vis' : 'blank';
        o += `<g class="ac ${cls}"><rect x="${x - 20}" y="${YD}" width="40" height="38" rx="7"/><text x="${x}" y="${YD + 25}" text-anchor="middle">${v ?? '∞'}</text></g><text class="cn" x="${x}" y="${YD + 52}" text-anchor="middle">${k}</text>`;
      }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + L * S + 30} ${YD + 60}" role="img" aria-label="문장과 dp 배열">${o}</svg>`;
    },
  };
}
