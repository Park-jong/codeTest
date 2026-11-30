// ───────── 1423 원숭이 키우기 ─────────
{
  const N = 4, D = 5;
  const CNT = [2, 1, 0, 0], POW = [1, 4, 5, 9];
  const inc = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => CNT[i] && j > i && POW[j] > POW[i] ? POW[j] - POW[i] : 0));

  SIMS['Main_1423_원숭이키우기'] = {
    summary: `레벨 1~N의 캐릭터가 레벨별로 몇 마리씩 있고, 레벨마다 힘이 정해져 있습니다. 하루에 한 마리를 골라 레벨을 1 올릴 수 있을 때(쉬어도 됨), D일 뒤 모든 캐릭터 힘의 합의 최댓값을 구합니다.`,
    idea: `한 마리를 레벨 i에서 i+k로 올리면 k일이 들고 힘이 power[i+k] − power[i]만큼 늘어납니다. 마리마다 "몇 레벨 올릴지" 하나를 고르는 배낭 문제로 보고, dp[r] = r일을 써서 늘릴 수 있는 힘의 최댓값을 채웁니다. 같은 마리를 두 번 쓰지 않도록 r을 큰 쪽부터 줄여 가며 갱신합니다. D일보다 많은 마리는 다 훈련시킬 수 없으므로 레벨마다 최대 D마리만 봅니다.`,
    input: `${N}\n${CNT.join(' ')}\n${POW.join(' ')}\n${D}`,
    output: '19',
    inputNote: `레벨 4까지, 레벨 1이 2마리·레벨 2가 1마리, 레벨별 힘 1·4·5·9, 훈련 기간 5일.`,
    ranges: [[36, 48], [50, 58]],
    legend: [['curn', '지금 고르는 마리'], ['done', '처리한 마리'], ['try', '비교 중인 훈련 (레벨 i → i+k)'], ['cur', '지금 보는 dp[range]'], ['dep', '참고하는 dp[range−k]'], ['path', '방금 갱신된 값']],
    gen() {
      const st = { dp: Array(D + 1).fill(0), lv: -1, copy: -1, range: -1, k: 0, upd: false, done: [], phase: '', base: null, best: null };
      const rec = recorder();
      const vars = cmp => [['처리 중', st.lv >= 0 ? `레벨 ${st.lv + 1}의 ${st.copy + 1}번째 마리` : '-'], ['dp', st.dp.join(' ')], ['비교', cmp || '-']];
      rec.push(36, `dp[r] = r일을 써서 늘릴 수 있는 힘의 최댓값. 처음에는 아무것도 안 했으니 모두 0입니다.`, st, vars());
      for (let i = 0; i < N; i++) {
        const l = Math.min(CNT[i], D);
        if (l === 0) { st.lv = -1; st.k = 0; st.range = -1; rec.push(39, `레벨 ${i + 1} 캐릭터는 ${CNT[i] ? '더 올라갈 레벨이 없어' : '한 마리도 없어'} 건너뜁니다.`, st, vars()); continue; }
        for (let j = 0; j < l; j++) {
          Object.assign(st, { lv: i, copy: j, range: -1, k: 0, upd: false });
          rec.push(40, `레벨 ${i + 1}의 ${j + 1}번째 마리를 몇 레벨 올릴지(또는 그대로 둘지) 정합니다. 이 마리로 고를 수 있는 훈련은 위 화살표들입니다.`, st, vars());
          let firstCmp = true;
          for (let range = D; range >= 0; range--) {
            for (let k = 1; i + k < N; k++) {
              if (inc[i][i + k] <= 0) continue;
              if (range < k) break;
              const old = st.dp[range], cand = st.dp[range - k] + inc[i][i + k];
              st.range = range; st.k = k; st.upd = cand > old;
              if (st.upd) st.dp[range] = cand;
              const note = firstCmp ? ' range를 큰 쪽부터 내려가므로 dp[range−k]는 아직 이 마리를 쓰기 전 값입니다.' : '';
              firstCmp = false;
              rec.push(45, `${range}일: 레벨 ${i + 1}→${i + 1 + k}(${k}일, +${inc[i][i + k]})를 쓰면 dp[${range - k}] ${cand - inc[i][i + k]} + ${inc[i][i + k]} = ${cand}${st.upd ? ` > ${old}, 갱신합니다.` : ` ≤ ${old}, 그대로 둡니다.`}${note}`,
                st, vars(`dp[${range}] = max(${old}, ${cand - inc[i][i + k]} + ${inc[i][i + k]}) = ${st.dp[range]}`));
            }
          }
          st.done.push(`${i}-${j}`);
        }
      }
      Object.assign(st, { lv: -1, copy: -1, range: -1, k: 0, upd: false });
      st.base = CNT.reduce((a, c, i) => a + c * POW[i], 0);
      rec.push(52, `처음 힘의 합 = ${CNT.map((c, i) => `${c}×${POW[i]}`).join(' + ')} = ${st.base}`, st, vars());
      st.best = Math.max(...st.dp);
      rec.push(58, `훈련으로 늘릴 수 있는 힘의 최댓값은 dp 중 가장 큰 ${st.best}입니다. 답은 ${st.base} + ${st.best} = ${st.base + st.best}로, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X = i => 70 + i * 120, YL = 150;
      let o = '';
      // 훈련 화살표 (레벨 i → i+k)
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        if (inc[i][j] <= 0) continue;
        const k = j - i, x1 = X(i), x2 = X(j), top = YL - 34 - k * 26;
        const on = s.lv === i && s.k === k && s.range >= 0, mine = s.lv === i;
        o += `<g class="ae arc${on ? ' try' : mine ? '' : ' faded'}"><path d="M${x1},${YL - 26} C${x1},${top} ${x2},${top} ${x2},${YL - 30}" fill="none" marker-end="url(#marr)"/>`;
        o += `<rect class="wbg" x="${(x1 + x2) / 2 - 34}" y="${top + 6 - 10}" width="68" height="19" rx="6"/><text class="w" x="${(x1 + x2) / 2}" y="${top + 9.5}" text-anchor="middle">+${inc[i][j]} · ${k}일</text></g>`;
      }
      for (let i = 0; i < N; i++) {
        o += `<text class="cap" x="${X(i)}" y="${YL - 6}" text-anchor="middle">레벨 ${i + 1}</text><text class="cn" x="${X(i)}" y="${YL + 8}" text-anchor="middle">힘 ${POW[i]} · ${CNT[i]}마리</text>`;
        for (let j = 0; j < CNT[i]; j++) {
          const cls = s.lv === i && s.copy === j ? 'curn' : s.done.includes(`${i}-${j}`) ? 'done' : '';
          o += `<g class="an ${cls}"><circle cx="${X(i) - (CNT[i] - 1) * 17 + j * 34}" cy="${YL + 34}" r="14"/><text x="${X(i) - (CNT[i] - 1) * 17 + j * 34}" y="${YL + 39}" text-anchor="middle" style="font-size:12px">${j + 1}</text></g>`;
        }
      }
      // dp 배열
      const S = 54, X0 = (500 - (D + 1) * S) / 2 + 20, Y = YL + 86;
      o += `<text class="cap" x="${X0 - 12}" y="${Y + S / 2}" text-anchor="end">dp</text>`;
      for (let r = 0; r <= D; r++) {
        const cls = r === s.range ? (s.upd ? 'path' : 'cur') : (s.range >= 0 && r === s.range - s.k) ? 'dep' : s.dp[r] ? 'vis' : '';
        o += `<g class="ac ${cls}"><rect x="${X0 + r * S + 2}" y="${Y}" width="${S - 4}" height="${S - 8}" rx="7"/><text x="${X0 + r * S + S / 2}" y="${Y + S / 2}" text-anchor="middle">${s.dp[r]}</text></g><text class="cn" x="${X0 + r * S + S / 2}" y="${Y + S + 6}" text-anchor="middle">${r}일</text>`;
      }
      if (s.base != null) o += `<text class="cap" x="250" y="${Y + S + 30}" text-anchor="middle">처음 힘 ${s.base}${s.best != null ? ` + 늘어난 힘 ${s.best} = ${s.base + s.best}` : ''}</text>`;
      const defs = `<defs><marker id="marr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="arrowhead"/></marker></defs>`;
      return `<svg class="anim-svg" viewBox="0 0 500 ${Y + S + 40}" role="img" aria-label="레벨별 캐릭터와 dp 배열">${defs}${o}</svg>`;
    },
  };
}
