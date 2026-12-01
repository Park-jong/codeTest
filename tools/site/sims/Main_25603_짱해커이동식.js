// ───────── 25603 짱해커 이동식 ─────────
{
  const N = 8, K = 3, WORKS = [5, 8, 6, 9, 7, 4, 10, 3];

  SIMS['Main_25603_짱해커이동식'] = {
    summary: `의뢰 N개가 순서대로 들어오고, 연속한 K개 중에는 적어도 하나를 받아야 합니다. 받은 의뢰들의 비용 중 가장 큰 값을 최소로 만들 때, 그 값을 구합니다.`,
    idea: `"받는 의뢰의 최대 비용을 mid 이하로 할 수 있는가"는 비용이 mid 이하인 의뢰를 모두 받아도 된다는 뜻이므로, 연속한 K개가 모두 mid보다 비싼 구간이 없는지만 보면 됩니다. 길이 K 창문을 밀며 mid보다 비싼 개수를 세고, 가능하면 mid를 줄이고 불가능하면 늘리는 이분 탐색입니다.`,
    input: `${N} ${K}\n${WORKS.join(' ')}`,
    output: '6',
    inputNote: `연속한 3개마다 하나는 받아야 합니다. 8, 6, 9나 6, 9, 7 구간 때문에 6보다 싸게는 안 됩니다.`,
    ranges: [[23, 62]],
    legend: [['vis', 'mid 이하 (받을 수 있음)'], ['trybad2', 'mid 초과 (거절)']],
    gen() {
      const st = { mid: null, bad: null, ok: null, lo: 0, hi: 2147483647, res: 0 };
      const rec = recorder();
      const vars = () => [['left', st.lo], ['right', st.hi], ['mid', st.mid ?? '-'], ['result', st.res]];
      const mx = Math.max(...WORKS);
      let left = 0, right = 2147483647, result = 0, skipped = 0;
      rec.push(27, `left = 0, right = int 최댓값으로 이분 탐색을 시작합니다.`, st, vars());
      while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        let bad = null;
        for (let i = 0; i + K <= N; i++) if (WORKS.slice(i, i + K).every(v => v > mid)) { bad = i; break; }
        const ok = bad == null;
        if (ok) { result = mid; right = mid - 1; } else left = mid + 1;
        if (ok && mid >= mx) { skipped++; Object.assign(st, { mid, bad, ok, lo: left, hi: right, res: result }); continue; }
        if (skipped) { rec.push(56, `처음 ${skipped}번은 mid가 모든 비용(최대 ${mx}) 이상이라 바로 가능합니다. 그때마다 right = mid - 1로 줄여 mid = ${st.mid}까지 내려왔고 right = ${st.hi}입니다.`, st, vars()); skipped = 0; }
        Object.assign(st, { mid, bad, ok, lo: left, hi: right, res: result });
        rec.push(ok ? 56 : 49, ok ? `mid = ${mid}: 연속한 ${K}개가 모두 ${mid}보다 비싼 곳이 없으니 가능합니다. result = ${mid}, right = ${right}.` : `mid = ${mid}: ${bad + 1}~${bad + K}번째 의뢰(${WORKS.slice(bad, bad + K).join(', ')})가 모두 ${mid}보다 비싸 하나도 받을 수 없습니다. left = ${left}.`, st, vars());
      }
      Object.assign(st, { mid: null, bad: null, ok: null });
      rec.push(61, `left > right가 되어 끝납니다. 마지막으로 가능했던 ${J(result, '이/가')} 답이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(WORKS, {
        base: 1,
        caption: s.bad != null ? null : s.mid == null ? '의뢰 비용' : `mid = ${s.mid}`,
        cls: i => s.mid == null ? '' : WORKS[i] <= s.mid ? 'vis' : 'trybad2',
        range: s.bad != null ? [s.bad, s.bad + K - 1, `${K}개 모두 ${s.mid}보다 비쌈`] : null,
      });
    },
  };
}
