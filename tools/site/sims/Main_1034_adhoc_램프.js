// ───────── 1034 램프 ─────────
{
  const ROWS = ['1010', '1110', '1010', '0000', '1110', '1010'], N = ROWS.length, M = ROWS[0].length, K = 3;

  SIMS['Main_1034_adhoc_램프'] = {
    summary: `N×M 탁자의 칸마다 켜진(1) 또는 꺼진(0) 램프가 있고, 열마다 그 열의 램프를 모두 반대로 바꾸는 스위치가 있습니다. 스위치를 정확히 K번(같은 스위치를 여러 번 눌러도 됨) 눌러, 모든 램프가 켜진 행의 수를 최대로 만들 때 그 값을 구합니다.`,
    idea: `어떤 행을 모두 켜려면 그 행의 0인 열을 정확히 홀수 번, 나머지 열은 짝수 번 눌러야 합니다. 그래서 행에 있는 0의 개수 z가 K 이하이고 K - z가 짝수(남는 횟수는 같은 스위치를 두 번씩 눌러 상쇄)일 때만 가능합니다. 이때 함께 켜지는 행은 그 행과 모양이 완전히 같은 행들뿐이므로, 같은 모양끼리 개수를 세어 가능한 모양 중 가장 많은 개수가 답입니다.`,
    input: `${N} ${M}\n${ROWS.join('\n')}\n${K}`,
    output: '2',
    inputNote: `K = 3입니다. 1010 모양이 3행으로 가장 많지만 0이 2개라 3 - 2 = 1이 홀수여서 모두 켤 수 없습니다.`,
    ranges: [[13, 33]],
    legend: [['path', '켜진 램프'], ['cur', '이 모양을 켜려면 누를 열의 꺼진 램프'], ['pathsoft', '다른 모양 행의 켜진 램프']],
    gen() {
      const map = new Map();
      ROWS.forEach(r => { if (!map.has(r)) map.set(r, { z: [...r].filter(c => c === '0').length, c: 0 }); map.get(r).c++; });
      let result = 0;
      const rec = recorder();
      const st = { pat: null };
      const vars = () => [['result', result]];
      rec.push(24, `행을 모양별로 묶어 개수를 셉니다: ${[...map].map(([p, o]) => `${p} ${o.c}행(0이 ${o.z}개)`).join(', ')}.`, st, vars());
      for (const [p, o] of map) {
        st.pat = p;
        const ok = o.z <= K && (K - o.z) % 2 === 0, upd = ok && result < o.c;
        if (upd) result = o.c;
        rec.push(29, `${p} 모양: 0이 ${o.z}개입니다. ${o.z > K ? `K = ${K}보다 많아 모두 켤 수 없습니다.` : (K - o.z) % 2 ? `남는 ${K - o.z}번이 홀수라 어떤 열이 꺼지므로 모두 켤 수 없습니다.` : `0인 열을 한 번씩 누르고 남는 ${K - o.z}번은 한 스위치를 두 번씩 눌러 상쇄하면 ${o.c}행이 켜집니다.${upd ? ` result = ${o.c}.` : ''}`}`, st, vars());
      }
      st.pat = null;
      rec.push(33, `켤 수 있는 행의 최댓값은 ${result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(N, M, k => {
        const r = Math.floor(k / M), c = k % M, on = ROWS[r][c] === '1', mine = s.pat == null || ROWS[r] === s.pat;
        return { cls: on ? (mine ? 'path' : 'pathsoft') : mine && s.pat ? 'cur' : '', t: ROWS[r][c] };
      });
    },
  };
}
